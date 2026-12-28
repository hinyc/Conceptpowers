// @concept:feature-spec-bridge @concept:globally-unique-slug
// tests/schema/feature.test.ts
// 기능 기록의 스키마를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - feature-spec-bridge 구성요소[0] "기능 기록: 이름표, 묶음, 제목, 설명" / 구성요소[1] "따르는 개념: 이
//    기능이 실현하는 개념 이름표 목록" / 구성요소[2] "구현 코드: 이 기능을 구현한 코드 경로 목록"
//    → 최소 필드로 파싱하고 기본값을 채운다 / 관련 개념과 구현 경로를 보존한다 / title이 비면 거부한다
//  - globally-unique-slug 불변 "이름표는 소문자·숫자·붙임표만으로 이루어진다"
//    → slug가 kebab-case가 아니면 거부한다 / concepts 항목이 kebab-case slug가 아니면 거부한다
//    → 이름표 규칙은 개념 스키마의 것 하나를 함께 쓴다(예약어 거부·모양 정규식이 같다)
//  - globally-unique-slug 허용 "묶음 구조와 무관하게 이름표만으로 개념이나 기능을 찾아가는 것"
//    → group은 중첩 경로를 허용한다 (묶음이 깊어져도 이름표가 열쇠다)
import { describe, it, expect } from 'vitest';
import { parseFeature } from '../../src/schema/feature.js';
import { SLUG_RE, SlugSchema } from '../../src/schema/concept.js';

const valid = { slug: 'user-login', title: 'User Login' };

describe('FeatureSchema', () => {
  it('기존 기록에는 2판 칸을 만들지 않고, 2판은 문서 언어와 맞물림이 없는 기능도 보존한다', () => {
    expect(parseFeature(valid)).not.toHaveProperty('status');
    const v2 = {
      ...valid,
      notationVersion: 2,
      notationLanguage: 'en',
      purpose: 'Log in',
      conceptNames: {},
      syncs: [],
      operationalPrinciple: [],
      status: 'red',
      sources: [],
    };
    expect(parseFeature(v2)).toMatchObject(v2);
    expect(() => parseFeature({ ...valid, syncs: [] })).toThrow(/notationVersion/);
    expect(() => parseFeature({ ...v2, notationLanguage: undefined })).toThrow(/E_LANGUAGE/);
    expect(() => parseFeature({ ...v2, notationLanguage: 'fr' })).toThrow(/notationLanguage/);
  });
  it('최소 필드(slug, title)로 파싱하고 기본값을 채운다', () => {
    const f = parseFeature(valid);
    expect(f.slug).toBe('user-login');
    expect(f.title).toBe('User Login');
    expect(f.group).toBe('');
    expect(f.description).toBe('');
    expect(f.concepts).toEqual([]);
    expect(f.codePaths).toEqual([]);
  });
  it('관련 개념(concepts)과 구현 경로(codePaths)를 보존한다', () => {
    const f = parseFeature({
      ...valid,
      concepts: ['auth', 'session'],
      codePaths: ['src/auth/login.ts'],
    });
    expect(f.concepts).toEqual(['auth', 'session']);
    expect(f.codePaths).toEqual(['src/auth/login.ts']);
  });
  it('slug가 kebab-case가 아니면 거부한다', () => {
    expect(() => parseFeature({ ...valid, slug: 'User_Login' })).toThrow();
  });
  it('concepts 항목이 kebab-case slug가 아니면 거부한다', () => {
    expect(() => parseFeature({ ...valid, concepts: ['Not Slug'] })).toThrow();
  });
  it('이름표 규칙은 개념과 같은 하나를 쓴다 — 예약어도 거부한다', () => {
    expect(() => parseFeature({ ...valid, slug: 'none' })).toThrow();
    expect(() => parseFeature({ ...valid, concepts: ['__proto__'] })).toThrow();
    expect(SLUG_RE.test('user-login')).toBe(true);
    expect(SLUG_RE.test('User_Login')).toBe(false);
    expect(SlugSchema.safeParse('none').success).toBe(false);
  });
  it('title이 비면 거부한다', () => {
    expect(() => parseFeature({ slug: 'x', title: '' })).toThrow();
  });
  it('group은 중첩 경로를 허용한다', () => {
    expect(parseFeature({ ...valid, group: 'auth/web' }).group).toBe('auth/web');
  });
});
