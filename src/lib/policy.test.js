import { describe, expect, test } from 'vitest';
import { describeVisitor, evaluate, policies, questions, toGraph } from './policy';

const base = { who: 'employee', device: 'managed', place: 'office', risk: 'low', app: 'mail' };
const run = (change) => evaluate({ ...base, ...change });
const ids = (r) => r.reasons.map((p) => p.id);

describe('evaluate', () => {
  test('a managed employee only needs MFA', () => {
    const r = run({});
    expect(r.outcome).toBe('conditional');
    expect(ids(r)).toEqual(['mfa-everyone']);
  });

  test('a block beats every requirement', () => {
    const r = run({ who: 'admin', device: 'phone', risk: 'high' });
    expect(r.outcome).toBe('blocked');
    expect(r.reasons.every((p) => p.effect === 'block')).toBe(true);
    expect(r.signals.risk).toBe('block');
  });

  test('requirements add up, and stronger auth replaces plain MFA', () => {
    expect(ids(run({ who: 'admin', device: 'phone', risk: 'medium' }))).toEqual([
      'admin-strong-auth', 'reauth-medium-risk', 'phone-app-protection',
    ]);
  });

  test('Azure needs a managed device', () => {
    expect(run({ who: 'admin', app: 'azure' }).outcome).toBe('conditional');
    expect(run({ who: 'admin', app: 'azure', device: 'unknown' }).outcome).toBe('blocked');
  });

  test('agents are only ever granted or blocked', () => {
    expect(run({ who: 'agent' }).outcome).toBe('granted');
    expect(run({ who: 'agent', place: 'abroad' }).outcome).toBe('granted');
    expect(run({ who: 'agent', risk: 'high' }).outcome).toBe('blocked');
    expect(run({ who: 'agent', app: 'azure' }).outcome).toBe('blocked');
  });

  test('every combination has an outcome and a state for each signal', () => {
    const combos = questions.reduce(
      (acc, q) => acc.flatMap((c) => q.options.map((o) => ({ ...c, [q.id]: o.id }))), [{}]);
    expect(combos).toHaveLength(324);
    for (const c of combos) {
      const r = evaluate(c);
      expect(r.title).toBeTruthy();
      expect(Object.keys(r.signals)).toHaveLength(5);
      if (r.outcome !== 'granted') expect(r.reasons.length).toBeGreaterThan(0);
    }
  });
});

test('exported policies start in report-only mode and spare break-glass accounts', () => {
  for (const p of policies) {
    const json = toGraph(p);
    expect(json.state).toBe('enabledForReportingButNotEnforced');
    expect(json.grantControls || json.sessionControls).toBeTruthy();
    if (json.conditions.users) expect(json.conditions.users.excludeGroups).toContain('<break-glass-accounts>');
  }
});

test('describes the visitor from the browser', () => {
  const edge = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36 Edg/140.0', maxTouchPoints: 0 };
  expect(describeVisitor(edge, 'America/Chicago').text).toBe('Edge on Windows, Chicago time');
  const iphone = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Version/19.0 Mobile Safari/604.1', maxTouchPoints: 5 };
  expect(describeVisitor(iphone, 'UTC')).toMatchObject({ text: 'Safari on iPhone', signin: { device: 'phone' } });
});
