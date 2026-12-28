// @concept:concept-inline-edit @concept:settled-status @concept:pending-diff @concept:human-owns-contract @concept:plugin-version-sync
// tests/viewer/serve.test.ts
// 뷰어 서버의 파일 서빙과 편집 통로(/api)를 검증한다.
// 검증 대상 규칙 ↔ 시나리오 (개념 문장):
//  - concept-inline-edit 정의 "그 통로를 쓸 수 있는 사람은 그 컴퓨터 앞에 앉은 사람뿐이라, 브라우저를 켜 둔 것만으로
//    프로젝트의 약속이 바뀌지는 않는다" → 아래 불변 [1]~[5]가 이 약속의 검증이다:
//  - concept-inline-edit 불변[1] "뷰어를 거쳐서는 이 컴퓨터 앞에 앉은 사람이 이 뷰어 화면에서 고칠 때만 개념이 바뀐다 —
//    다른 기기, 다른 사이트, 보낸 곳을 확인할 수 없는 요청으로는 바뀌지 않는다"
//    → 비로컬 Host·다른 출처·출처 없음·교차 사이트 표시·JSON 아닌 형식의 변경 요청은 403이고 개념은 바뀌지 않는다(실서버 포함)
//  - concept-inline-edit 불변[2] "다른 기기나 다른 사이트에서는 뷰어가 보여주는 개념 내용도 읽을 수 없다"
//    → 비로컬·주소 바꿔치기 Host의 읽기·health도 403
//  - concept-inline-edit 불변[3] "뷰어는 보여주기로 정한 폴더 밖의 파일과 참고자료 폴더의 파일을 내주지 않고, 정한 폴더
//    안이라도 숨김 폴더 … 의 파일은 내주지 않는다"
//    → 디렉터리 탈출·잘못된 인코딩·널바이트·닷파일은 null(throw 금지) / 참고자료 폴더 경로는 null, 실서버에서 403 /
//      폴더 밖을 가리키는 바로가기는 403
//  - concept-inline-edit 불변[4] "어떤 요청도 뷰어를 멈추게 하거나 다른 요청에 응답하지 못할 만큼 느려지게 하지 못한다 —
//    아주 큰 본문을 보내거나 본문을 끝없이 보내는 요청도 마찬가지다"
//    → 상한을 넘는 본문·끝없는 본문도 거절 응답을 받고 연결이 닫힌다
//  - concept-inline-edit 불변[5] "프로젝트 위치를 모른 채 띄운 뷰어에는 고치는 통로가 없다"
//    → projectRoot 없이는 /api/* 가 비활성(404)이다
//  - concept-inline-edit 불변[0] "분류·정의·존재 이유 중 하나라도 비어 있으면 저장하지 않고 어디가 비었는지 알려준다"
//    → PUT 내용 편집: 정의를 비운 편집은 400
//  - concept-inline-edit 불변[6]의 형식 보존과 검증 → 잘못된 칸과 위치를 알리고 다른 형식 선언을 보존한다
//  - concept-inline-edit 허용[2] "이 컴퓨터에서 연 뷰어 화면이 개념을 읽을 때는 따로 묻지 않고 보여주는 것"
//    → 이 컴퓨터 주소로 온 읽기는 파일을 http로 서빙한다
//  - concept-inline-edit 허용[1] `검토중알림(대상) if 초록에서노랑으로바뀜(대상)`
//    → PUT 내용 편집: green이면 응답에 downgradedToPending=true
//  - settled-status 불변[3] "확정된 초록 개념의 내용을 고치면 어느 통로로 고치든 예외 없이 검토 중으로 내려간다"
//    → PUT 내용 편집: green이면 pending으로 내려간다
//  - settled-status 불변[1]의 명시 승인 요청과 불변[2]의 상태 전이
//    → POST status: red→green 승인 + 디스크 반영 / 가드 위반(green→red)은 400
//    → 뷰어가 쓰는 전이표는 서버(/api/health)가 엔진의 전이표를 그대로 실어 보낸다(손 복사 없음)
//  - human-owns-contract 불변[18] "화면에서 사람이 직접 고칠 때는 고치는 사람이 곧 사유의 주인이므로 따로 요구하지 않는다"
//    → PUT 내용 편집: 사유 없이 보낸 편집도 받아들인다
//  - pending-diff 제한 "비교하면서 개념 내용이나 상태를 바꾸는 것" /
//    불변[2] "비교할 수 없으면 이유를 알리고, 달라진 것이 없다고 말하지 않는다"
//    → GET /api/concept/:slug/approved는 읽기만 한다 / 승인본이 없으면 { approved: null } / 승인본이 깨지면 500 { error }
//  - plugin-version-sync 허용 "생성물에 찍힌 버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만드는 것"
//    → 뷰어 쓰기(상태·내용)는 manifest의 기존 버전 도장을 지우거나 바꾸지 않는다
// 상위 기준 문서 세부 (개념이 말하지 않는 확인 방법 — 개념의 규칙이 아니라 infra.md가 정한 방법):
//  - 상위 기준 문서(infra.md 뷰어 서버가 요청을 받는 방법) "주소 확인(모든 요청): 요청 머리의 호스트가 `localhost`·
//    `127.0.0.1`·`[::1]` 가운데 하나이고, 실제 연결 주소도 이 컴퓨터(`127.x.x.x`·`::1`)일 때만 받는다 — 읽기 요청도
//    예외가 아니다. 호스트가 비었거나 없으면 거절한다. 어긋나면 403" → isLocalRequest·isLoopbackAddress·비로컬 Host 403
//  - 상위 기준 문서(뷰어 서버가 요청을 받는 방법) "출처 확인(읽기가 아닌 요청): 본문을 읽기 전에 확인한다. 형식이
//    `application/json`이어야 하고, 같은 출처 표시(`sec-fetch-site`)가 있으면 `same-origin`이어야 하며 … 보낸 화면
//    (`Origin`)이 있으면 … 없으면 같은 출처 표시가 `same-origin`일 때만 받는다. 어긋나면 403"
//    → isSameOriginWrite · 본문을 읽기 전에 거절 · 거절 응답은 본문까지 온전히 보낸다
//  - 상위 기준 문서(뷰어 서버가 요청을 받는 방법) "본문 크기 상한: 256KB. 넘는 순간 더 쌓지 않고 멈춰 거절(400)하고, …
//    상한의 4배(1MB) 또는 2초까지만 기다렸다 연결을 닫는다"
//  - 상위 기준 문서(뷰어 서버가 요청을 받는 방법) "파일 내주기(정적 요청): … 경로 조각 가운데 `.`으로 시작하는 것(숨김 폴더·파일과
//    상위로 거슬러 오르는 경로)이 하나라도 있으면 거절한다 … 어느 깊이에서든 참고자료 폴더(`reference`, 대소문자와 끝의 점·공백은 무시)를 지나면
//    거절한다" / "`/`는 첫 화면 파일로 잇는다" / "바로가기: 파일의 실제 경로를 풀어 같은 확인(폴더 밖·숨김·참고자료)을 한 번 더 한다"
//  - 상위 기준 문서(뷰어 서버가 요청을 받는 방법) "응답 머리: 내주는 파일에는 형식 추측 금지(`nosniff`)와, 이 서버의
//    스크립트만 쓰게 하는 콘텐츠 보안 정책 …을 싣는다"
//  - 상위 기준 문서(뷰어 서버가 요청을 받는 방법) "형식 오류: 잘못된 JSON 본문은 400, 없는 경로는 404, 허용하지 않는
//    방법은 405로 알린다"
// ※ 테스트 이름의 [규칙: …]은 위 개념 문장이, [기준 문서: …]는 개념이 말하지 않고 infra.md가 정한 세부를 지키는 회귀
//   검사라는 뜻이다 — 개념의 규칙으로 못박은 것이 아니다. 표시가 없는 테스트(MIME 판정·플랫폼별 브라우저 명령·쿼리/해시
//   제거·health의 editable·settle-check 통로)는 개념도 기준 문서도 말하지 않는 서버 동작 계약의 회귀 검사다.
// 뷰어 서버(src/viewer/serve.ts)의 순수 헬퍼·부팅 동작과 쓰기 API 라우터를 검증한다.
// 배포본 assets/serve.mjs는 이 소스를 esbuild로 번들한 산출물이다.
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { resolve, sep, join } from 'node:path';
import {
  contentType,
  safeResolve,
  browserCommand,
  startServer,
  isLocalRequest,
  isSameOriginWrite,
  isLoopbackAddress,
  handleApi,
  type ApiRequest,
} from '../../src/viewer/serve.js';
import {
  writeConcept,
  readConcept,
  ALLOWED_STATUS_TRANSITIONS,
} from '../../src/store/conceptStore.js';
import { recordAttest } from '../../src/concept/attest.js';
import { parseConcept } from '../../src/schema/concept.js';
import { saveApprovedSnapshot } from '../../src/store/approvedSnapshot.js';
import { cpPaths } from '../../src/paths.js';
import { readFeature, writeFeature } from '../../src/store/featureStore.js';
import { postKo } from '../concept/v2Samples.js';

describe('contentType', () => {
  it('확장자별 MIME을 반환한다', () => {
    expect(contentType('a.html')).toContain('text/html');
    expect(contentType('a.json')).toContain('application/json');
    expect(contentType('a.css')).toContain('text/css');
    expect(contentType('a.js')).toContain('text/javascript');
  });
  it('알 수 없는 확장자는 octet-stream', () => {
    expect(contentType('a.bin')).toBe('application/octet-stream');
  });
});

describe('safeResolve', () => {
  const root = resolve('/tmp/viewer');
  it("'/'는 index.html로 매핑한다 [기준 문서: 뷰어 서버가 요청을 받는 방법 — 파일 내주기]", () => {
    expect(safeResolve(root, '/')).toBe(root + sep + 'index.html');
  });
  it('쿼리/해시를 제거한다', () => {
    expect(safeResolve(root, '/manifest.json?x=1#a')).toBe(root + sep + 'manifest.json');
  });
  it('참고자료 폴더 경로는 null [규칙: 참고자료 폴더의 파일은 내주지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 파일 내주기]', () => {
    expect(safeResolve(root, '/reference/secret.md')).toBeNull();
    expect(safeResolve(root, '/reference')).toBeNull();
    expect(safeResolve(root, '/%72eference/secret.md')).toBeNull();
    expect(safeResolve(root, '/features/x/reference/a.md')).toBeNull();
    expect(safeResolve(root, '/REFERENCE./secret.md')).toBeNull();
    expect(safeResolve(root, '/reference /secret.md')).toBeNull();
  });
  it('디렉터리 탈출은 null [규칙: 정한 폴더 밖의 파일은 내주지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 파일 내주기]', () => {
    expect(safeResolve(root, '/../../etc/passwd')).toBeNull();
    expect(safeResolve(root, '/..%2f..%2fsecret')).toBeNull();
  });
  it('잘못된 인코딩/널바이트/닷파일은 null (throw 금지) [규칙: 숨김 폴더의 파일은 내주지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 파일 내주기]', () => {
    expect(safeResolve(root, '/%')).toBeNull();
    expect(safeResolve(root, '/a%00b')).toBeNull();
    expect(safeResolve(root, '/.cache/mapping.json')).toBeNull();
    expect(safeResolve(root, '/.alignment/history.json')).toBeNull();
  });
});

describe('browserCommand', () => {
  it('플랫폼별 명령을 만든다', () => {
    expect(browserCommand('darwin', 'http://x').cmd).toBe('open');
    expect(browserCommand('win32', 'http://x').cmd).toBe('cmd');
    expect(browserCommand('linux', 'http://x').cmd).toBe('xdg-open');
  });
});

describe('isLocalRequest', () => {
  it('localhost/127.0.0.1만 허용한다 [규칙: 다른 기기·다른 사이트의 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 주소 확인]', () => {
    expect(isLocalRequest({ host: 'localhost:4173' })).toBe(true);
    expect(isLocalRequest({ host: '127.0.0.1:4173' })).toBe(true);
    expect(isLocalRequest({ host: '[::1]:4173' })).toBe(true);
    expect(isLocalRequest({ host: 'evil.com' })).toBe(false);
  });
  it('빈/누락 Host는 거부한다 [규칙: 보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 주소 확인]', () => {
    expect(isLocalRequest({ host: '' })).toBe(false);
    expect(isLocalRequest({})).toBe(false);
  });
});

const SAME_ORIGIN = {
  host: 'localhost:4173',
  origin: 'http://localhost:4173',
  'content-type': 'application/json',
  'sec-fetch-site': 'same-origin',
};

describe('isLoopbackAddress', () => {
  it('요청이 실제로 내 컴퓨터 소켓에서 왔는지 본다 — 헤더만 믿지 않는다 [규칙: 다른 기기에서는 뷰어가 보여주는 개념 내용도 읽을 수 없다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 주소 확인]', () => {
    expect(isLoopbackAddress('127.0.0.1')).toBe(true);
    expect(isLoopbackAddress('::1')).toBe(true);
    expect(isLoopbackAddress('::ffff:127.0.0.1')).toBe(true);
    expect(isLoopbackAddress('192.168.0.5')).toBe(false);
    expect(isLoopbackAddress(undefined)).toBe(false);
  });
});

describe('isSameOriginWrite', () => {
  it('이 뷰어 화면이 보낸 JSON 요청만 받아들인다 [규칙: 다른 사이트·보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 출처 확인]', () => {
    expect(isSameOriginWrite(SAME_ORIGIN)).toBe(true);
    expect(
      isSameOriginWrite({ ...SAME_ORIGIN, 'content-type': 'application/json; charset=utf-8' })
    ).toBe(true);
  });
  it('Origin을 보내지 않는 브라우저라도 같은 출처 표시(sec-fetch-site)가 있으면 이 뷰어 화면으로 본다 [규칙: 다른 사이트·보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 출처 확인]', () => {
    const { origin: _omit, ...noOrigin } = SAME_ORIGIN;
    expect(isSameOriginWrite(noOrigin)).toBe(true);
    expect(isSameOriginWrite({ ...noOrigin, 'sec-fetch-site': 'same-site' })).toBe(false);
  });
  it('다른 사이트 화면·출처 없음·교차 사이트·JSON 아닌 형식은 거절한다 [규칙: 다른 사이트·보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 출처 확인]', () => {
    expect(isSameOriginWrite({ ...SAME_ORIGIN, origin: 'https://evil.example' })).toBe(false);
    const { origin: _omit, 'sec-fetch-site': _omit2, ...bare } = SAME_ORIGIN;
    expect(isSameOriginWrite(bare)).toBe(false); // 출처를 밝히는 신호가 하나도 없다
    expect(isSameOriginWrite({ ...SAME_ORIGIN, origin: 'null' })).toBe(false);
    expect(isSameOriginWrite({ ...SAME_ORIGIN, origin: 'http://127.0.0.1:4173' })).toBe(false);
    expect(
      isSameOriginWrite({ ...SAME_ORIGIN, 'sec-fetch-site': ['same-origin', 'cross-site'] })
    ).toBe(false);
    expect(isSameOriginWrite({ ...SAME_ORIGIN, 'sec-fetch-site': 'cross-site' })).toBe(false);
    expect(isSameOriginWrite({ ...SAME_ORIGIN, 'content-type': 'text/plain' })).toBe(false);
    expect(
      isSameOriginWrite({
        ...SAME_ORIGIN,
        host: 'evil.example:4173',
        origin: 'http://evil.example:4173',
      })
    ).toBe(false);
  });
});

function rawRequest(
  port: number,
  opts: { method?: string; path: string; headers?: Record<string, string>; body?: string }
): Promise<number> {
  return new Promise((resolveStatus, reject) => {
    const r = request(
      {
        host: '127.0.0.1',
        port,
        method: opts.method ?? 'GET',
        path: opts.path,
        headers: opts.headers,
      },
      (resp) => {
        resp.resume();
        resp.on('end', () => resolveStatus(resp.statusCode ?? 0));
      }
    );
    r.on('error', reject);
    if (opts.body) r.write(opts.body);
    r.end();
  });
}

describe('startServer — 주소·출처·폴더 경계', () => {
  let site: string;
  beforeEach(() => {
    site = mkdtempSync(join(tmpdir(), 'cp-site-'));
    writeFileSync(join(site, 'index.html'), '<p>ok</p>');
    mkdirSync(join(site, 'reference'), { recursive: true });
    writeFileSync(join(site, 'reference', 'secret.md'), '대외비');
    const outside = join(mkdtempSync(join(tmpdir(), 'cp-outside-')), 'leak.txt');
    writeFileSync(outside, 'leak');
    symlinkSync(outside, join(site, 'leak.txt'));
  });

  it('내 컴퓨터 주소로 온 읽기는 서빙한다 [규칙: 이 컴퓨터에서 연 뷰어 화면이 개념을 읽을 때는 따로 묻지 않고 보여준다]', async () => {
    const { server, port } = await startServer({ root: site, ports: [0], open: false });
    try {
      expect(await rawRequest(port, { path: '/index.html' })).toBe(200);
    } finally {
      server.close();
    }
  });

  it('다른 사이트 이름으로 가리킨 읽기는 403 [규칙: 다른 사이트에서는 뷰어가 보여주는 개념 내용도 읽을 수 없다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 주소 확인(읽기 요청도 예외가 아니다)]', async () => {
    const { server, port } = await startServer({ root: site, ports: [0], open: false });
    try {
      const status = await rawRequest(port, {
        path: '/index.html',
        headers: { host: `attacker.example:${port}` },
      });
      expect(status).toBe(403);
    } finally {
      server.close();
    }
  });

  it('정적 응답은 형식 추측과 외부 스크립트를 막는 헤더를 싣는다 [기준 문서: 뷰어 서버가 요청을 받는 방법 — 응답 머리]', async () => {
    const { server, port } = await startServer({ root: site, ports: [0], open: false });
    try {
      const res = await fetch(`http://127.0.0.1:${port}/index.html`);
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('content-security-policy')).toContain("default-src 'self'");
    } finally {
      server.close();
    }
  });

  it('다른 사이트 화면의 변경 요청은 본문을 읽기 전에 거절한다 [규칙: 다른 사이트·보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 출처 확인]', async () => {
    const project = mkdtempSync(join(tmpdir(), 'cp-proj-'));
    const { server, port } = await startServer({
      root: site,
      projectRoot: project,
      ports: [0],
      open: false,
    });
    try {
      // 본문 제한(256KB)을 넘는 길이를 알리고 일부만 보낸다. 본문을 다 받으려 했다면 응답이 없거나
      // 400(body too large)이고, 출처를 먼저 확인했다면 403이 즉시 온다. http 클라이언트는 이 순서에서
      // 응답보다 끊김을 먼저 알릴 수 있어 원시 소켓으로 실제 응답 첫 줄을 읽는다.
      const head = await new Promise<string>((resolveHead, reject) => {
        const sock = connect(port, '127.0.0.1');
        let got = '';
        sock.on('data', (d) => (got += d));
        sock.on('error', () => resolveHead(got)); // 서버가 먼저 끊으면 reset — 받은 것으로 판정
        sock.on('close', () => resolveHead(got));
        sock.setTimeout(3000, () => reject(new Error('no response')));
        sock.write(
          'POST /api/concept/admin-role/status HTTP/1.1\r\nHost: localhost\r\nOrigin: https://evil.example\r\n' +
            'Content-Type: text/plain\r\nContent-Length: 1048576\r\n\r\n'
        );
        sock.write('x'.repeat(65536));
      });
      expect(head.startsWith('HTTP/1.1 403')).toBe(true);
    } finally {
      server.close();
    }
  });

  // 원시 소켓으로 요청 머리와 본문 일부를 보내고, 서버가 끊을 때까지 받은 응답 전체를 돌려준다.
  const rawExchange = (port: number, head: string, bodyBytes: number): Promise<string> =>
    new Promise<string>((resolveAll, reject) => {
      const sock = connect(port, '127.0.0.1');
      let got = '';
      sock.on('data', (d) => (got += d));
      sock.on('error', () => resolveAll(got));
      sock.on('close', () => resolveAll(got));
      sock.setTimeout(3000, () => reject(new Error('no response')));
      sock.write(head);
      sock.write('x'.repeat(bodyBytes));
    });

  it('출처 거절 응답은 본문까지 온전히 보낸다 [규칙: 다른 사이트·보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 출처 확인]', async () => {
    const project = mkdtempSync(join(tmpdir(), 'cp-proj-'));
    const { server, port } = await startServer({
      root: site,
      projectRoot: project,
      ports: [0],
      open: false,
    });
    try {
      const all = await rawExchange(
        port,
        'POST /api/concept/admin-role/status HTTP/1.1\r\nHost: localhost\r\nOrigin: https://evil.example\r\n' +
          'Content-Type: text/plain\r\nContent-Length: 1048576\r\n\r\n',
        65536
      );
      expect(all.startsWith('HTTP/1.1 403')).toBe(true);
      expect(all).toContain('{"error":"forbidden: write must come from this viewer as JSON"}');
    } finally {
      server.close();
    }
  });

  it('본문 제한을 넘는 요청에는 거절 응답을 보낸다 [규칙: 아주 큰 본문을 보내는 요청도 뷰어를 멈추거나 느려지게 하지 못한다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 본문 크기 상한]', async () => {
    const project = mkdtempSync(join(tmpdir(), 'cp-proj-'));
    const { server, port } = await startServer({
      root: site,
      projectRoot: project,
      ports: [0],
      open: false,
    });
    try {
      const all = await rawExchange(
        port,
        'PUT /api/concept/admin-role HTTP/1.1\r\nHost: localhost\r\nOrigin: http://localhost\r\n' +
          'Content-Type: application/json\r\nSec-Fetch-Site: same-origin\r\nContent-Length: 1048576\r\n\r\n',
        300 * 1024
      );
      expect(all.startsWith('HTTP/1.1 400')).toBe(true);
      expect(all).toContain('body too large');
    } finally {
      server.close();
    }
  });

  it('본문을 끝까지 계속 보내는 요청도 거절 응답을 받는다 [규칙: 본문을 끝없이 보내는 요청도 뷰어를 멈추거나 느려지게 하지 못한다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 본문 크기 상한]', async () => {
    const project = mkdtempSync(join(tmpdir(), 'cp-proj-'));
    const { server, port } = await startServer({
      root: site,
      projectRoot: project,
      ports: [0],
      open: false,
    });
    try {
      for (let i = 0; i < 5; i++) {
        const all = await rawExchange(
          port,
          'PUT /api/concept/admin-role HTTP/1.1\r\nHost: localhost\r\nOrigin: http://localhost\r\n' +
            'Content-Type: application/json\r\nSec-Fetch-Site: same-origin\r\nContent-Length: 1048576\r\n\r\n',
          1024 * 1024
        );
        expect(all).toContain('body too large');
      }
    } finally {
      server.close();
    }
  });

  it('참고자료 폴더의 파일은 내주지 않는다 [규칙: 참고자료 폴더의 파일은 내주지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 파일 내주기]', async () => {
    const { server, port } = await startServer({ root: site, ports: [0], open: false });
    try {
      expect(await rawRequest(port, { path: '/reference/secret.md' })).toBe(403);
    } finally {
      server.close();
    }
  });

  it('폴더 밖을 가리키는 바로가기는 내주지 않는다 [규칙: 정한 폴더 밖의 파일은 내주지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 바로가기]', async () => {
    const { server, port } = await startServer({ root: site, ports: [0], open: false });
    try {
      expect(await rawRequest(port, { path: '/leak.txt' })).toBe(403);
    } finally {
      server.close();
    }
  });

  it('실서버에서도 다른 사이트 화면이 보낸 변경 요청은 403 [규칙: 다른 사이트·보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 출처 확인]', async () => {
    const project = mkdtempSync(join(tmpdir(), 'cp-proj-'));
    const { server, port } = await startServer({
      root: site,
      projectRoot: project,
      ports: [0],
      open: false,
    });
    try {
      const status = await rawRequest(port, {
        method: 'POST',
        path: '/api/concept/admin-role/status',
        headers: { origin: 'https://evil.example', 'content-type': 'text/plain' },
        body: JSON.stringify({ status: 'red' }),
      });
      expect(status).toBe(403);
    } finally {
      server.close();
    }
  });
});

describe('startServer', () => {
  it('파일을 http로 서빙한다(브라우저 미오픈) [규칙: 이 컴퓨터에서 연 뷰어 화면이 개념을 읽을 때는 따로 묻지 않고 보여준다]', async () => {
    const root = resolve('assets'); // 이 레포의 assets/ 자체를 서빙해 본다
    const { server, url } = await startServer({ root, ports: [0], open: false });
    try {
      const res = await fetch(url + 'concept.css');
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toContain('text/css');
    } finally {
      server.close();
    }
  });
  it('projectRoot 없이는 /api/* 가 비활성(404)이다 [규칙: 프로젝트 위치를 모른 채 띄운 뷰어에는 고치는 통로가 없다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 고치는 통로]', async () => {
    const root = resolve('assets');
    const { server, url } = await startServer({ root, ports: [0], open: false });
    try {
      const res = await fetch(url + 'api/health');
      expect(res.status).toBe(404);
    } finally {
      server.close();
    }
  });
});

describe('handleApi', () => {
  let root: string;
  const base = {
    slug: 'admin-role',
    group: 'auth',
    category: ['role'],
    title: 'Admin Role',
    description: { definition: 'd' },
    purpose: { reason: 'r' },
    actions: {},
    principle: {},
  };
  const req = (over: Partial<ApiRequest>): ApiRequest => ({
    method: 'GET',
    url: '/',
    headers: SAME_ORIGIN,
    body: '',
    ...over,
  });

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'cp-'));
  });

  it('GET /api/health → editable', async () => {
    const r = await handleApi(root, req({ method: 'GET', url: '/api/health' }));
    expect(r.status).toBe(200);
    expect((r.json as { editable: boolean }).editable).toBe(true);
  });

  it('GET settle-check: 확정 가능 여부와 이유를 돌려준다(통로가 이어져 있다)', async () => {
    await writeConcept(root, { ...base, status: 'pending' } as never);
    const r = await handleApi(root, req({ url: '/api/concept/admin-role/settle-check' }));
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ slug: 'admin-role', canSettle: false });
  });

  it('POST status: red→green 승인 + 디스크 반영 [규칙: 빨강의 승인 요청은 사람이 명시적으로 했을 때만 인정한다]', async () => {
    const qualified = {
      ...base,
      state: { managed: ['이 개념이 관리하는 대상'] },
      principle: {
        immutableRules: ['이 개념의 규칙은 열 글자 이상이다'],
        operationalPrinciple: '조건이 갖춰지면 그대로 판정된다',
      },
      sources: [{ kind: 'decision', locator: '2026-09-12', supports: '검사용 결정' }],
    };
    await writeConcept(root, qualified as never);
    await recordAttest(root, parseConcept(qualified as never), 'pass');
    const r = await handleApi(
      root,
      req({
        method: 'POST',
        url: '/api/concept/admin-role/status',
        body: JSON.stringify({ status: 'green' }),
      })
    );
    expect(r.status).toBe(200);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('green');
  });

  it('POST status: 가드 위반(green→red)은 400 [규칙: 상태만 바꿀 때 초록은 내릴 수 없다]', async () => {
    await writeConcept(root, { ...base, status: 'green' } as never);
    const r = await handleApi(
      root,
      req({
        method: 'POST',
        url: '/api/concept/admin-role/status',
        body: JSON.stringify({ status: 'red' }),
      })
    );
    expect(r.status).toBe(400);
  });

  it('POST status: 없는 개념은 404', async () => {
    const r = await handleApi(
      root,
      req({
        method: 'POST',
        url: '/api/concept/ghost/status',
        body: JSON.stringify({ status: 'green' }),
      })
    );
    expect(r.status).toBe(404);
  });

  it('POST status: 잘못된 status 값은 400', async () => {
    await writeConcept(root, base as never);
    const r = await handleApi(
      root,
      req({
        method: 'POST',
        url: '/api/concept/admin-role/status',
        body: JSON.stringify({ status: 'blue' }),
      })
    );
    expect(r.status).toBe(400);
  });

  it('PUT 내용 편집: 사유 없이도 받아들이고, green이면 pending으로 내려가고 downgradedToPending=true [규칙: 화면에서 사람이 직접 고칠 때는 사유를 따로 요구하지 않는다 · 확정된 초록 개념의 내용을 고치면 어느 통로로 고치든 검토 중으로 내려간다 · 내려간 사실을 저장 직후 알린다]', async () => {
    await writeConcept(root, { ...base, status: 'green' } as never);
    const r = await handleApi(
      root,
      req({
        method: 'PUT',
        url: '/api/concept/admin-role',
        body: JSON.stringify({ patch: { title: 'New' } }),
      })
    );
    expect(r.status).toBe(200);
    expect((r.json as { downgradedToPending: boolean }).downgradedToPending).toBe(true);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('pending');
    expect((await readConcept(root, 'admin-role'))?.title).toBe('New');
  });

  it('2판 개념을 고쳐도 문서 언어와 동작 선언·장면 목록은 유지된다', async () => {
    const before = await writeConcept(root, postKo);
    const save = (patch: unknown) =>
      handleApi(
        root,
        req({ method: 'PUT', url: '/api/concept/post', body: JSON.stringify({ patch }) })
      );
    expect((await save({ title: '새 글' })).status).toBe(200);
    expect((await save({ sync: [] })).status).toBe(400);
    expect(await readConcept(root, 'post')).toMatchObject({
      title: '새 글',
      notationLanguage: 'ko',
      actions: before.actions,
      principle: before.principle,
    });
  });

  describe('GET /api/feature/:slug/approved', () => {
    const get = (over: Partial<ApiRequest> = {}) =>
      handleApi(root, req({ url: '/api/feature/admin-role/approved', ...over }));
    const store = (data: string) => {
      const dir = join(cpPaths(root).approvedDir, 'features');
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'admin-role.json'), data);
    };
    const create = () =>
      writeFeature(root, {
        slug: 'admin-role',
        title: '관리자',
        notationVersion: 2,
        notationLanguage: 'ko',
        purpose: '관리자를 정한다',
        concepts: [],
        codePaths: [],
      });
    it('같은 이름의 개념과 기능을 구분하고 현재 기능을 바꾸지 않는다', async () => {
      await writeConcept(root, base);
      expect((await get()).status).toBe(404);
      const current = await create();
      expect(await get()).toEqual({ status: 200, json: { approved: null } });
      const feature = { ...current, status: 'green', title: '승인된 관리자' };
      store(JSON.stringify(feature));
      expect(await get()).toEqual({ status: 200, json: { approved: { feature } } });
      expect(await readFeature(root, 'admin-role')).toEqual(current);
      expect(await get({ url: '/api/concept/admin-role/approved' })).toEqual({
        status: 200,
        json: { approved: null },
      });
    });
    it('읽기 이외의 요청과 잘못된 이름표를 거부하고 승인본 오류를 가린다', async () => {
      expect((await get({ method: 'POST' })).status).toBe(405);
      expect((await get({ url: '/api/feature/a%2Fb/approved' })).status).toBe(400);
      await create();
      store('{');
      expect(await get()).toEqual({
        status: 500,
        json: { error: 'approved snapshot is unreadable' },
      });
    });
  });

  describe('GET /api/concept/:slug/approved [규칙: 비교하면서 개념 내용이나 상태를 바꾸지 않는다]', () => {
    const get = (url: string, over: Partial<ApiRequest> = {}) =>
      handleApi(root, req({ method: 'GET', url, ...over }));
    const dirOf = () => cpPaths(root).approvedDir;

    it('승인본이 없으면 200 { approved: null } [규칙: 비교할 수 없으면 이유를 알린다]', async () => {
      await writeConcept(root, { ...base, status: 'pending' } as never);
      const r = await get('/api/concept/admin-role/approved');
      expect(r).toEqual({ status: 200, json: { approved: null } });
    });

    it('승인본이 있으면 200 { approved: { savedAt, concept } }', async () => {
      const green = await writeConcept(root, { ...base, status: 'green' } as never);
      await saveApprovedSnapshot(root, green);
      await writeConcept(root, { ...base, title: 'New', status: 'pending' } as never);
      const r = await get('/api/concept/admin-role/approved');
      expect(r.status).toBe(200);
      const a = (r.json as { approved: { savedAt: string; concept: { title: string } } }).approved;
      expect(Number.isNaN(Date.parse(a.savedAt))).toBe(false);
      expect(a.concept.title).toBe('Admin Role');
    });

    it('잘못된 slug는 400', async () => {
      expect((await get('/api/concept/Bad_Slug/approved')).status).toBe(400);
      expect((await get('/api/concept/%E0%A4%A/approved')).status).toBe(400);
      expect((await get('/api/concept/..%2Fx/approved')).status).toBe(400);
    });

    it('GET이 아니면 405', async () => {
      for (const method of ['POST', 'PUT', 'DELETE']) {
        const r = await get('/api/concept/admin-role/approved', { method });
        expect(r.status).toBe(405);
      }
    });

    it('비로컬 Host는 403', async () => {
      const r = await get('/api/concept/admin-role/approved', {
        headers: { ...SAME_ORIGIN, host: 'evil.example:4173' },
      });
      expect(r.status).toBe(403);
    });

    it('개념이 없으면 404 { error }', async () => {
      const r = await get('/api/concept/ghost/approved');
      expect(r.status).toBe(404);
      expect(typeof (r.json as { error: string }).error).toBe('string');
    });

    it('승인본 파일이 깨졌으면 500 { error }이고 경로·내부 정보는 담지 않는다 [규칙: 비교할 수 없으면 이유를 알린다]', async () => {
      await writeConcept(root, { ...base, status: 'pending' } as never);
      mkdirSync(dirOf(), { recursive: true });
      writeFileSync(join(dirOf(), 'admin-role.json'), '{ not json');
      const r = await get('/api/concept/admin-role/approved');
      expect(r.status).toBe(500);
      const body = JSON.stringify(r.json);
      expect(body).not.toContain(root);
      expect(body).not.toContain('approved/');
      expect(body).not.toContain('Malformed');
    });

    it('읽기만 한다: 개념 상태·승인본 파일·manifest를 바꾸지 않는다 [규칙: 비교하면서 개념 내용이나 상태를 바꾸지 않는다]', async () => {
      const green = await writeConcept(root, { ...base, status: 'green' } as never);
      await saveApprovedSnapshot(root, green);
      await writeConcept(root, { ...base, title: 'New', status: 'pending' } as never);
      const file = join(dirOf(), 'admin-role.json');
      const before = readFileSync(file, 'utf8');
      const conceptBefore = JSON.stringify(await readConcept(root, 'admin-role'));
      await get('/api/concept/admin-role/approved');
      await get('/api/concept/ghost/approved');
      expect(readFileSync(file, 'utf8')).toBe(before);
      expect(JSON.stringify(await readConcept(root, 'admin-role'))).toBe(conceptBefore);
    });

    it('PUT/status 라우트와 충돌하지 않는다', async () => {
      await writeConcept(root, { ...base, status: 'pending' } as never);
      const put = await handleApi(
        root,
        req({
          method: 'PUT',
          url: '/api/concept/admin-role',
          body: JSON.stringify({ patch: { title: 'T2' } }),
        })
      );
      expect(put.status).toBe(200);
      const st = await handleApi(
        root,
        req({ method: 'POST', url: '/api/concept/admin-role/status', body: '{"status":"red"}' })
      );
      expect(st.status).toBe(200);
    });
  });

  it('GET /api/health는 엔진의 상태 전이표를 함께 싣는다 [규칙: 상태만 바꿀 때 초록은 내릴 수 없고 빨강은 승인으로만 초록이 된다]', async () => {
    const r = await handleApi(root, req({ method: 'GET', url: '/api/health' }));
    expect((r.json as { transitions: unknown }).transitions).toEqual(ALLOWED_STATUS_TRANSITIONS);
  });

  it('뷰어 쓰기는 manifest의 기존 버전 도장을 보존한다 [규칙: 생성물에 찍힌 버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만든다]', async () => {
    await writeConcept(root, { ...base, status: 'pending' } as never);
    const manifestPath = join(root, 'docs/conceptpowers/concepts/viewer/manifest.json');
    mkdirSync(join(root, 'docs/conceptpowers/concepts/viewer'), { recursive: true });
    writeFileSync(manifestPath, JSON.stringify({ generatorVersion: '0.0.1-stamp' }));
    await handleApi(
      root,
      req({
        method: 'PUT',
        url: '/api/concept/admin-role',
        body: JSON.stringify({ patch: { title: 'New' } }),
      })
    );
    expect(JSON.parse(readFileSync(manifestPath, 'utf8')).generatorVersion).toBe('0.0.1-stamp');
    await handleApi(
      root,
      req({
        method: 'POST',
        url: '/api/concept/admin-role/status',
        body: JSON.stringify({ status: 'red' }),
      })
    );
    const after = JSON.parse(readFileSync(manifestPath, 'utf8'));
    expect(after.generatorVersion).toBe('0.0.1-stamp');
    expect(after.concepts[0].status).toBe('red');
  });

  it('PUT 내용 편집: 스키마 위반은 400 [규칙: 분류·정의·존재 이유 중 하나라도 비어 있으면 저장하지 않는다]', async () => {
    await writeConcept(root, base as never);
    const r = await handleApi(
      root,
      req({
        method: 'PUT',
        url: '/api/concept/admin-role',
        body: JSON.stringify({ patch: { description: { definition: '' } } }),
      })
    );
    expect(r.status).toBe(400);
  });

  it('PUT 내용 편집: 형식 표기의 오류 위치를 알리고 정상 편집에서 다른 선언을 보존한다 [규칙: 편집하지 않은 항목의 형식 표기를 보존하고 오류의 칸과 위치를 알린다]', async () => {
    const sync = [{ name: 'notify', when: 'save() -> success', then: ['log()'] }];
    const signatures = ['save(item: Item) -> success'];
    await writeConcept(root, {
      ...base,
      notationVersion: 1,
      typeParameters: ['Item'],
      actions: { signatures },
      sync,
    });
    const put = (patch: object) =>
      handleApi(
        root,
        req({
          method: 'PUT',
          url: '/api/concept/admin-role',
          body: JSON.stringify({ patch }),
        })
      );
    const invalid = await put({ actions: { allow: ['formal: invalid'], signatures } });
    expect(invalid.status).toBe(400);
    expect(invalid.json).toEqual({ error: expect.stringMatching(/^actions\.allow\[0\]:\d+ — /) });
    expect(await readConcept(root, base.slug)).toMatchObject({
      actions: { allow: [], signatures },
      sync,
    });

    const edited = await put({ actions: { allow: ['formal: save(item)'], signatures } });
    expect(edited.status).toBe(200);
    expect(await readConcept(root, base.slug)).toMatchObject({
      typeParameters: ['Item'],
      actions: { allow: ['formal: save(item)'], signatures },
      sync,
    });
  });

  it('비로컬 Host의 변경 요청은 403 [규칙: 다른 기기의 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 주소 확인]', async () => {
    await writeConcept(root, base as never);
    const r = await handleApi(
      root,
      req({
        method: 'POST',
        url: '/api/concept/admin-role/status',
        headers: { host: 'evil.com' },
        body: JSON.stringify({ status: 'green' }),
      })
    );
    expect(r.status).toBe(403);
  });

  it('같은 주소라도 다른 사이트 화면·출처 없음·JSON 아닌 형식의 변경 요청은 403 [규칙: 다른 사이트·보낸 곳을 확인할 수 없는 요청으로는 개념이 바뀌지 않는다] [기준 문서: 뷰어 서버가 요청을 받는 방법 — 출처 확인]', async () => {
    await writeConcept(root, base as never);
    const post = (headers: Record<string, string>) =>
      handleApi(
        root,
        req({
          method: 'POST',
          url: '/api/concept/admin-role/status',
          headers,
          body: JSON.stringify({ status: 'green' }),
        })
      );
    const { origin: _omit, 'sec-fetch-site': _omit2, ...noSignal } = SAME_ORIGIN;
    expect((await post({ ...SAME_ORIGIN, origin: 'https://evil.example' })).status).toBe(403);
    expect((await post(noSignal)).status).toBe(403);
    expect((await post({ ...SAME_ORIGIN, 'content-type': 'text/plain' })).status).toBe(403);
    expect((await post({ ...SAME_ORIGIN, 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    expect((await readConcept(root, 'admin-role'))?.status).not.toBe('green');
  });

  it('주소 바꿔치기 Host의 health 읽기도 403 [기준 문서: 뷰어 서버가 요청을 받는 방법 — 주소 확인]', async () => {
    const r = await handleApi(
      root,
      req({ method: 'GET', url: '/api/health', headers: { host: 'attacker.example:4173' } })
    );
    expect(r.status).toBe(403);
  });

  it('잘못된 메서드는 405 [기준 문서: 뷰어 서버가 요청을 받는 방법 — 형식 오류]', async () => {
    const r = await handleApi(root, req({ method: 'DELETE', url: '/api/concept/admin-role' }));
    expect(r.status).toBe(405);
  });

  it('알 수 없는 경로는 404 [기준 문서: 뷰어 서버가 요청을 받는 방법 — 형식 오류]', async () => {
    const r = await handleApi(root, req({ method: 'GET', url: '/api/unknown' }));
    expect(r.status).toBe(404);
  });

  it('잘못된 JSON 본문은 400 [기준 문서: 뷰어 서버가 요청을 받는 방법 — 형식 오류]', async () => {
    await writeConcept(root, base as never);
    const r = await handleApi(
      root,
      req({
        method: 'POST',
        url: '/api/concept/admin-role/status',
        body: '{nope',
      })
    );
    expect(r.status).toBe(400);
  });
});
