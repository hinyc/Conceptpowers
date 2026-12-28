// @concept:concept-inline-edit @concept:human-owns-contract @concept:pending-diff
// src/viewer/serve.ts — Conceptpowers 뷰어 로컬 서버.
// 빌드 시 esbuild가 엔진(zod 포함)을 인라인 번들해 assets/serve.mjs로 출력한다.
// 따라서 배포본은 런타임 의존성 0이면서 실제 엔진 가드 로직을 그대로 사용한다(드리프트 없음).
// `node serve.mjs`로 실행하면 docs/conceptpowers를 http로 서빙하고 기본 브라우저를 연다.
// projectRoot가 주어지면 /api/* 쓰기 엔드포인트가 활성화되어 뷰어에서 상태/내용을 편집할 수 있다.
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ZodError } from 'zod';
import { ALLOWED_STATUS_TRANSITIONS, editConceptContent } from '../store/conceptStore.js';
import { refreshManifestData } from './render.js';
import { SLUG_RE } from '../schema/concept.js';
import { handleStatusApi, engineErrorStatus } from './statusApi.js';
import { handleSettleCheckApi } from './settleCheckApi.js';
import { handleApprovedApi } from './approvedApi.js';
import { readProjectLocale } from '../init/readConfig.js';
import { SERVER_MESSAGES } from './i18n.js';
import { readProjectIdentity, VIEWER_PORTS } from './projectIdentity.js';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

// 서버가 내주지 않는 폴더(대소문자 무시) — 참고자료는 개념 작업용 기밀 자료다(reference-privacy).
const PRIVATE_DIRS = new Set(['reference']);
const MAX_BODY = 256 * 1024; // 256KB
// 거절한 요청의 남은 본문을 버리며 기다려 줄 한도 — 넘거나 늦으면 응답을 못 받더라도 끊는다.
const DRAIN_LIMIT = 4 * MAX_BODY;
const DRAIN_TIMEOUT_MS = 2000;

// 확장자 → Content-Type. 알 수 없으면 octet-stream.
export function contentType(pathname: string): string {
  return MIME[extname(pathname).toLowerCase()] ?? 'application/octet-stream';
}

// URL 경로를 root 안의 절대 경로로 안전하게 변환한다.
// 다음은 모두 null을 반환해 차단한다: 잘못된 인코딩, 널 바이트,
// '.'으로 시작하는 세그먼트(.cache/.alignment 등 + ../ 순회), root 밖 경로.
export function safeResolve(root: string, urlPath: string): string | null {
  const base = resolve(root);
  let p: string;
  try {
    p = decodeURIComponent((urlPath || '/').split('?')[0].split('#')[0]);
  } catch {
    return null; // malformed URI (예: "/%")
  }
  if (p.includes('\0')) return null;
  if (p === '/' || p === '') p = '/index.html';
  if (p.split('/').some((seg) => seg.startsWith('.'))) return null;
  const resolved = normalize(resolve(base, '.' + p));
  return isServable(base, resolved) ? resolved : null;
}

// base 안이고, 숨김 폴더·비공개 폴더(참고자료)를 어느 깊이에서도 거치지 않는 경로인가. 실제 경로(바로가기
// 해소 뒤)에도 쓴다. 끝의 점·공백은 Windows가 지우고 읽으므로 어휘 단계에서도 지우고 비교한다 — 아래 realpath
// (네이티브 구현: 대소문자·8.3 이름 정규화)와 함께 이중 방어다. 둘 중 하나만 남기지 않는다.
function isServable(base: string, target: string): boolean {
  if (target !== base && !target.startsWith(base + sep)) return false;
  const segs = target
    .slice(base.length + 1)
    .split(sep)
    .filter(Boolean);
  if (segs.some((seg) => seg.startsWith('.'))) return false;
  return !segs.some((seg) => PRIVATE_DIRS.has(seg.replace(/[. ]+$/, '').toLowerCase()));
}

// 요청이 실제로 내 컴퓨터(루프백) 소켓에서 왔는가 — Host 헤더는 손으로 넣을 수 있으므로 소켓 주소도 본다.
export function isLoopbackAddress(address: string | undefined): boolean {
  if (!address) return false;
  const a = address.toLowerCase().replace(/^::ffff:/, '');
  return a === '::1' || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(a);
}

// 플랫폼별 "기본 브라우저로 URL 열기" 명령. http URL은 IDE가 아닌 브라우저로 열린다.
export function browserCommand(platform: string, url: string): { cmd: string; args: string[] } {
  if (platform === 'win32') return { cmd: 'cmd', args: ['/c', 'start', '""', url] };
  if (platform === 'darwin') return { cmd: 'open', args: [url] };
  return { cmd: 'xdg-open', args: [url] };
}

function openBrowser(url: string, platform: string = process.platform): void {
  try {
    const { cmd, args } = browserCommand(platform, url);
    const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
    child.on('error', () => {}); // 브라우저 자동 열기는 베스트에포트
    child.unref();
  } catch {
    // 무시: 서버는 계속 동작하고 사용자가 URL을 직접 열 수 있다.
  }
}

// 드라이브바이/DNS-rebinding 방어: 변경 요청은 Host가 localhost/127.0.0.1/[::1]일 때만 허용한다.
// HTTP/1.1은 Host를 필수로 보내므로 빈 Host는 거부한다(원시 소켓·구버전 요청 차단).
export function isLocalRequest(headers: Record<string, string | string[] | undefined>): boolean {
  const raw = String(headers.host ?? '').toLowerCase();
  // IPv6는 [::1]:port 형식 → 대괄호 안을 호스트로, 그 외는 host:port에서 앞부분을 취한다.
  const host = raw.startsWith('[') ? raw.slice(0, raw.indexOf(']') + 1) : raw.split(':')[0];
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function header(headers: Record<string, string | string[] | undefined>, name: string): string {
  const value = headers[name];
  return Array.isArray(value) ? (value[0] ?? '') : String(value ?? '');
}

// CSRF 방어: 고치는 요청은 이 뷰어 화면(같은 출처)이 보낸 JSON 요청만 받는다. 브라우저는 쓰기 요청에 항상
// Origin을 싣고, 다른 사이트 화면이 JSON 형식으로 보내려면 사전 확인(preflight)을 통과해야 하는데 이 서버는
// 허락하지 않는다. Host 확인만으로는 부족하다 — 다른 사이트 화면이 보낸 요청도 Host는 localhost다.
// Origin을 보내지 않는 브라우저 설정도 있다 — 그때는 같은 출처 표시(sec-fetch-site)가 대신 증명한다.
// 둘 다 없으면 출처를 알 수 없으므로 거절한다.
export function isSameOriginWrite(headers: Record<string, string | string[] | undefined>): boolean {
  if (!isLocalRequest(headers)) return false;
  if (header(headers, 'content-type').split(';')[0].trim().toLowerCase() !== 'application/json') {
    return false;
  }
  const siteValue = headers['sec-fetch-site'];
  if (Array.isArray(siteValue) && siteValue.length > 1) return false; // 중복 표시는 신뢰하지 않는다
  const site = header(headers, 'sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  const rawOrigin = header(headers, 'origin');
  if (!rawOrigin) return site === 'same-origin';
  let origin: URL;
  try {
    origin = new URL(rawOrigin);
  } catch {
    return false;
  }
  if (origin.protocol !== 'http:') return false;
  return origin.host.toLowerCase() === header(headers, 'host').toLowerCase();
}

export interface ApiRequest {
  method: string;
  url: string;
  headers: Record<string, string | string[] | undefined>;
  body: string;
}
export interface ApiResult {
  status: number;
  json: unknown;
  shutdown?: boolean; // true면 응답을 끝까지 보낸 뒤 서버를 닫는다
}

// 쓰기 API 라우터(순수 로직: req 유사 객체 → {status, json}). 소켓과 무관해 테스트 가능.
// projectRoot는 엔진 함수의 root 인자(프로젝트 루트, docs/conceptpowers의 상위).
export async function handleApi(projectRoot: string, req: ApiRequest): Promise<ApiResult> {
  const path = (req.url || '').split('?')[0];

  // 읽기 요청도 내 컴퓨터 주소로 온 것만 — 다른 사이트 이름으로 이 서버를 가리키게 한 요청(DNS 리바인딩) 거절.
  if (!isLocalRequest(req.headers)) {
    return { status: 403, json: { error: 'forbidden: non-local request' } };
  }

  if (req.method === 'GET' && path === '/api/health') {
    // 상태 전이표는 엔진의 것을 그대로 싣는다 — 뷰어가 손으로 베껴 두면 어긋난다.
    // project: 같은 프로젝트의 뷰어를 찾고 화면 최상단에 이름을 보이기 위한 식별 정보(전체 경로는 싣지 않는다).
    const { id, name } = readProjectIdentity(projectRoot);
    return {
      status: 200,
      json: {
        editable: true,
        transitions: ALLOWED_STATUS_TRANSITIONS,
        project: { id, name },
      },
    };
  }

  if (req.method !== 'GET' && !isSameOriginWrite(req.headers)) {
    return { status: 403, json: { error: 'forbidden: write must come from this viewer as JSON' } };
  }

  // 이 프로젝트의 뷰어 끄기(viewer-stop). 응답에서 받은 pid로 신호를 보내지 않고 서버 스스로 닫게 한다.
  // 본문의 projectId가 자기 id와 같을 때만 — 다른 프로젝트의 끄기 요청은 거절한다.
  if (req.method === 'POST' && path === '/api/shutdown') {
    let requested: unknown;
    try {
      requested = (JSON.parse(req.body || '{}') as { projectId?: unknown } | null)?.projectId;
    } catch {
      return { status: 400, json: { error: 'invalid JSON body' } };
    }
    if (requested !== readProjectIdentity(projectRoot).id) {
      return { status: 403, json: { error: 'forbidden: project mismatch' } };
    }
    return { status: 200, json: { ok: true }, shutdown: true };
  }

  // POST /api/concept/:slug/status  { status }
  const statusMatch = path.match(/^\/api\/concept\/([^/]+)\/status$/);
  if (statusMatch) return handleStatusApi(projectRoot, req.method, statusMatch[1], req.body);

  // GET /api/concept/:slug/settle-check — 확정(green) 가능 여부와 막는 이유(읽기 전용)
  const settleMatch = path.match(/^\/api\/concept\/([^/]+)\/settle-check$/);
  if (settleMatch) return handleSettleCheckApi(projectRoot, req.method, settleMatch[1]);

  // 같은 이름표를 쓰더라도 개념과 기능은 각자의 승인본만 읽는다.
  const approvedMatch = path.match(/^\/api\/(concept|feature)\/([^/]+)\/approved$/);
  if (approvedMatch)
    return handleApprovedApi(
      projectRoot,
      req.method,
      approvedMatch[2],
      approvedMatch[1] === 'feature' ? 'feature' : 'concept'
    );

  // PUT /api/concept/:slug  { patch }
  const editMatch = path.match(/^\/api\/concept\/([^/]+)$/);
  if (editMatch) {
    if (req.method !== 'PUT') return { status: 405, json: { error: 'method not allowed' } };
    const slug = decodeURIComponent(editMatch[1]);
    if (!SLUG_RE.test(slug)) return { status: 400, json: { error: 'invalid slug' } };
    let parsed: unknown;
    try {
      parsed = JSON.parse(req.body || '{}');
    } catch {
      return { status: 400, json: { error: 'invalid JSON body' } };
    }
    const patch = (parsed as { patch?: unknown }).patch;
    if (!patch || typeof patch !== 'object')
      return { status: 400, json: { error: 'patch object required' } };
    try {
      // 화면에서 사람이 직접 고칠 때는 사유를 따로 요구하지 않는다(human-owns-contract) — 사유 이력도 쌓지 않는다.
      const { concept, downgradedToPending } = await editConceptContent(projectRoot, slug, patch);
      await refreshManifestData(projectRoot);
      return { status: 200, json: { ok: true, concept, downgradedToPending } };
    } catch (error) {
      const message =
        error instanceof ZodError
          ? error.issues.map((issue) => issue.message).join('\n')
          : (error as Error).message;
      return { status: engineErrorStatus(error), json: { error: message } };
    }
  }

  return { status: 404, json: { error: 'not found' } };
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolvePromise, reject) => {
    let size = 0;
    let aborted = false;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      if (aborted) return;
      size += c.length;
      if (size > MAX_BODY) {
        // 더 쌓지 않고 멈춘다 — 남은 본문과 연결은 거절 응답을 보낸 뒤 sendJsonAndClose가 정리한다.
        aborted = true;
        req.pause();
        reject(new BodyTooLargeError());
      } else chunks.push(c);
    });
    req.on('end', () => resolvePromise(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// 같은 출처 신뢰가 유일한 방어선이므로, 내주는 파일이 뜻밖의 문서로 해석되거나 바깥 스크립트를 끌어오지 못하게 한다.
// 뷰어는 외부 스크립트(assets/*.js)만 쓰고 인라인 스타일 조작은 하므로 style만 inline을 허용한다.
const STATIC_SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
} as const;

class BodyTooLargeError extends Error {
  constructor() {
    super('body too large');
  }
}

// 거절 응답을 보낸 뒤 연결을 정리한다. 읽지 않은 본문이 남은 채 닫으면 연결이 강제로 끊겨 받는 쪽이 이미 온
// 응답까지 잃으므로, 남은 본문은 쌓지 않고 버리며 한도(DRAIN_LIMIT·DRAIN_TIMEOUT_MS)까지만 기다렸다 닫는다.
function sendJsonAndClose(
  req: IncomingMessage,
  res: ServerResponse,
  status: number,
  json: unknown
): void {
  res.on('finish', () => {
    let drained = 0;
    const timer = setTimeout(() => req.socket.destroy(), DRAIN_TIMEOUT_MS);
    timer.unref();
    req.on('data', (c: Buffer) => {
      drained += c.length;
      if (drained > DRAIN_LIMIT) {
        clearTimeout(timer);
        req.socket.destroy();
      }
    });
    req.on('end', () => {
      clearTimeout(timer);
      req.socket.end();
    });
    req.resume();
  });
  sendJson(res, status, json);
}

function sendJson(res: ServerResponse, status: number, json: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(json));
}

async function handle(
  root: string,
  projectRoot: string | undefined,
  req: IncomingMessage,
  res: ServerResponse,
  onShutdown: () => void
): Promise<void> {
  const url = req.url || '/';
  // 모든 요청은 내 컴퓨터 주소로 온 것만 — 주소 바꿔치기(DNS 리바인딩)로 파일을 읽어 가는 것을 막는다.
  // 헤더와 소켓 주소를 함께 본다: 바인드 주소가 바뀌어도 손으로 넣은 Host: localhost가 통하지 않게.
  if (!isLocalRequest(req.headers) || !isLoopbackAddress(req.socket?.remoteAddress)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  // /api/* : projectRoot가 있을 때만 활성(정적 배포는 읽기 전용).
  if (url.split('?')[0].startsWith('/api/')) {
    if (!projectRoot) {
      sendJson(res, 404, { error: 'editing not available' });
      return;
    }
    // 고치는 요청은 본문을 받기 전에 출처를 확인한다 — 다른 사이트 화면이 큰 본문을 흘려 넣지 못하게.
    if (req.method !== 'GET' && !isSameOriginWrite(req.headers)) {
      sendJsonAndClose(req, res, 403, {
        error: 'forbidden: write must come from this viewer as JSON',
      });
      return;
    }
    try {
      const body = req.method === 'GET' ? '' : await readBody(req);
      const result = await handleApi(projectRoot, {
        method: req.method || 'GET',
        url,
        headers: req.headers,
        body,
      });
      if (result.shutdown) res.once('finish', onShutdown);
      sendJson(res, result.status, result.json);
    } catch (error) {
      if (error instanceof BodyTooLargeError)
        sendJsonAndClose(req, res, 400, { error: error.message });
      else sendJson(res, 400, { error: (error as Error).message });
    }
    return;
  }

  if (req.method !== 'GET') {
    res.writeHead(405);
    res.end('Method Not Allowed');
    return;
  }

  const target = safeResolve(root, url);
  if (!target) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  let real: string;
  try {
    real = await realpath(target);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  // 바로가기(심링크)로 폴더 밖·숨김 폴더·참고자료를 가리키는 파일은 내주지 않는다.
  if (!isServable(await realpath(root), real)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  // 확인과 읽기 사이에 경로를 바로가기로 바꿔치기하려면 이 컴퓨터의 쓰기 권한이 있어야 하고, 그 권한이면
  // 파일을 직접 읽을 수 있다 — 막아서 얻는 것이 없어 받아들인 틈이다.
  try {
    const file = await readFile(real);
    res.writeHead(200, { 'Content-Type': contentType(real), ...STATIC_SECURITY_HEADERS });
    res.end(file);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
}

// 이 포트를 못 쓰는 사정(이미 사용 중·권한 없음)이면 다음 포트로 넘어간다.
export function isSkippablePortError(code: string | undefined): boolean {
  return code === 'EADDRINUSE' || code === 'EACCES';
}

// 명령행에 --no-open이 있으면 브라우저를 열지 않는다.
export function shouldOpenBrowser(args: readonly string[]): boolean {
  return !args.includes('--no-open');
}

export interface StartServerOptions {
  root: string;
  projectRoot?: string;
  entry?: string;
  ports?: number[];
  open?: boolean;
  onShutdown?: () => void; // /api/shutdown으로 서버가 닫힌 뒤(프로세스 종료는 직접 실행 쪽이 맡는다)
}

// 사용 가능한 포트를 찾을 때까지 순차 시도하며 서버를 띄운다.
// entry: 브라우저로 열 진입 경로(서버 root 기준). 개념 데이터(../data)가 뷰어 디렉터리
// 밖에 있으므로 root는 그 상위(docs/conceptpowers)를 가리켜야 한다.
export function startServer({
  root,
  projectRoot,
  entry = '',
  ports = [...VIEWER_PORTS],
  open = false,
  onShutdown,
}: StartServerOptions): Promise<{
  server: ReturnType<typeof createServer>;
  port: number;
  url: string;
}> {
  return new Promise((resolvePromise, reject) => {
    const server = createServer((req, res) => {
      const closeServer = () => {
        server.close(() => onShutdown?.());
        server.closeAllConnections();
      };
      handle(root, projectRoot, req, res, closeServer).catch(() => {
        try {
          res.writeHead(500);
          res.end('Internal Server Error');
        } catch {
          /* 이미 응답됨 */
        }
      });
    });
    let i = 0;
    const tryListen = () => server.listen(ports[i], '127.0.0.1');
    server.on('error', (err: NodeJS.ErrnoException) => {
      if (isSkippablePortError(err.code) && i < ports.length - 1) {
        i += 1;
        tryListen();
      } else reject(err);
    });
    server.on('listening', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const url = `http://localhost:${port}/${entry.replace(/^\//, '')}`;
      if (open) openBrowser(url);
      resolvePromise({ server, port, url });
    });
    tryListen();
  });
}

// 직접 실행(node serve.mjs) 여부. macOS의 /var→/private/var 등 심링크 경로에서도
// 일치하도록 양쪽을 realpath로 정규화해 비교한다.
function runAsMain(): boolean {
  const argv = process.argv[1];
  if (!argv) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(argv);
  } catch {
    return import.meta.url === pathToFileURL(argv).href;
  }
}
const isMain = runAsMain();

if (isMain) {
  // serve.mjs는 .../concepts/viewer/ 에 있다. 정적 서빙 root는 데이터를 포함하도록 두 단계 위
  // (docs/conceptpowers), 엔진용 projectRoot는 네 단계 위(프로젝트 루트)다.
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const projectRoot = fileURLToPath(new URL('../../../../', import.meta.url));
  const messages = readProjectLocale(projectRoot).then((locale) => SERVER_MESSAGES[locale]);
  startServer({
    root,
    projectRoot,
    entry: 'concepts/viewer/index.html',
    open: shouldOpenBrowser(process.argv.slice(2)),
    onShutdown: () => process.exit(0),
  })
    .then(async ({ url }) => {
      // eslint-disable-next-line no-console
      console.log((await messages).started(url));
    })
    .catch(async (err) => {
      console.error((await messages).startFailed, err.message);
      process.exit(1);
    });
}
