// A small, simplified model of Microsoft Entra Conditional Access.
// Like the real engine, every policy is checked, requirements add up,
// and a single block beats everything else.

export const questions = [
  {
    id: 'who',
    label: 'Who is asking?',
    options: [
      { id: 'employee', label: 'Employee' },
      { id: 'admin', label: 'Global admin' },
      { id: 'guest', label: 'Guest' },
      { id: 'agent', label: 'AI agent' },
    ],
  },
  {
    id: 'device',
    label: 'On what?',
    options: [
      { id: 'managed', label: 'Managed laptop' },
      { id: 'phone', label: 'Personal phone' },
      { id: 'unknown', label: 'Unknown computer' },
    ],
  },
  {
    id: 'place',
    label: 'From where?',
    options: [
      { id: 'office', label: 'Office' },
      { id: 'home', label: 'Home' },
      { id: 'abroad', label: 'Unexpected country' },
    ],
  },
  {
    id: 'risk',
    label: 'How risky does it look?',
    options: [
      { id: 'low', label: 'Normal' },
      { id: 'medium', label: 'A bit odd' },
      { id: 'high', label: 'Alarming' },
    ],
  },
  {
    id: 'app',
    label: 'To open what?',
    options: [
      { id: 'mail', label: 'Email' },
      { id: 'files', label: 'Files' },
      { id: 'azure', label: 'Azure portal' },
    ],
  },
];

const GLOBAL_ADMIN = '62e90394-69f5-4237-9190-012177145e10';
const AZURE_MANAGEMENT = '797f4846-ba00-4fd7-ba43-dac1f8f63013';
const PHISHING_RESISTANT = '00000000-0000-0000-0000-000000000004';

const everyone = {
  includeUsers: ['All'],
  excludeGroups: ['<break-glass-accounts>'],
};
const allApps = { includeApplications: ['All'] };
const block = { operator: 'OR', builtInControls: ['block'] };
const isAgent = (s) => s.who === 'agent';
const isPerson = (s) => !isAgent(s);

// signal: which question this policy hangs off.
// effect: 'block', 'require' or 'limit'.
export const policies = [
  {
    id: 'block-high-risk',
    name: 'Block high-risk sign-ins',
    signal: 'risk',
    effect: 'block',
    applies: (s) => isPerson(s) && s.risk === 'high',
    says: 'This looks like someone else using the account, so it stops here until it’s investigated.',
    conditions: { users: everyone, applications: allApps, clientAppTypes: ['all'], signInRiskLevels: ['high'] },
    grantControls: block,
  },
  {
    id: 'block-risky-agents',
    name: 'Block high-risk agents',
    signal: 'risk',
    effect: 'block',
    beta: true,
    applies: (s) => isAgent(s) && s.risk === 'high',
    says: 'An agent can’t answer an MFA prompt, so when it misbehaves the only safe answer is no.',
    conditions: {
      applications: allApps,
      clientApplications: { includeAgentIdServicePrincipals: ['All'] },
      agentIdRiskLevels: 'high',
    },
    grantControls: block,
  },
  {
    id: 'agents-off-azure',
    name: 'Keep agents out of Azure management',
    signal: 'app',
    effect: 'block',
    beta: true,
    applies: (s) => isAgent(s) && s.app === 'azure',
    says: 'No agent has been approved to change infrastructure, so this one can’t either.',
    conditions: {
      applications: { includeApplications: [AZURE_MANAGEMENT] },
      clientApplications: { includeAgentIdServicePrincipals: ['All'] },
    },
    grantControls: block,
  },
  {
    id: 'block-countries',
    name: 'Block countries where nobody works',
    signal: 'place',
    effect: 'block',
    applies: (s) => isPerson(s) && s.place === 'abroad',
    says: 'Nobody is expected to work from there. Real trips get a temporary exception.',
    conditions: {
      users: everyone,
      applications: allApps,
      clientAppTypes: ['all'],
      locations: { includeLocations: ['All'], excludeLocations: ['<countries-we-work-in>'] },
    },
    grantControls: block,
  },
  {
    id: 'azure-managed-only',
    name: 'Azure management needs a compliant device',
    signal: 'device',
    effect: 'block',
    applies: (s) => isPerson(s) && s.app === 'azure' && s.device !== 'managed',
    says: 'Infrastructure can only be changed from a managed, compliant computer. This isn’t one.',
    conditions: {
      users: everyone,
      applications: { includeApplications: [AZURE_MANAGEMENT] },
      clientAppTypes: ['all'],
    },
    grantControls: { operator: 'OR', builtInControls: ['compliantDevice'] },
  },
  {
    id: 'admin-strong-auth',
    name: 'Admins use phishing-resistant sign-in',
    signal: 'who',
    effect: 'require',
    applies: (s) => s.who === 'admin',
    asks: 'A passkey or security key',
    says: 'Admin accounts are the ones worth stealing, so a code or a tap on a phone isn’t enough.',
    conditions: {
      users: { includeRoles: [GLOBAL_ADMIN], excludeGroups: ['<break-glass-accounts>'] },
      applications: allApps,
      clientAppTypes: ['all'],
    },
    grantControls: { operator: 'OR', builtInControls: [], authenticationStrength: { id: PHISHING_RESISTANT } },
  },
  {
    id: 'reauth-medium-risk',
    name: 'Fresh sign-in when something looks off',
    signal: 'risk',
    effect: 'require',
    applies: (s) => isPerson(s) && s.risk === 'medium',
    asks: 'A brand new sign-in, with MFA',
    says: 'Something is slightly off, so an old session doesn’t count. Prove it’s you again.',
    conditions: { users: everyone, applications: allApps, clientAppTypes: ['all'], signInRiskLevels: ['medium'] },
    grantControls: { operator: 'OR', builtInControls: ['mfa'] },
    sessionControls: { signInFrequency: { isEnabled: true, frequencyInterval: 'everyTime', authenticationType: 'primaryAndSecondaryAuthentication' } },
  },
  {
    id: 'phone-app-protection',
    name: 'Personal phones use protected apps',
    signal: 'device',
    effect: 'require',
    applies: (s) => isPerson(s) && s.device === 'phone' && s.app !== 'azure',
    asks: 'A protected app, such as Outlook',
    says: 'The phone stays private. Only the work data inside the app is managed.',
    conditions: {
      users: everyone,
      applications: { includeApplications: ['Office365'] },
      clientAppTypes: ['all'],
      platforms: { includePlatforms: ['android', 'iOS'] },
    },
    grantControls: { operator: 'OR', builtInControls: ['compliantApplication'] },
  },
  {
    id: 'limit-unknown-devices',
    name: 'Limited web access on unknown computers',
    signal: 'device',
    effect: 'limit',
    applies: (s) => isPerson(s) && s.device === 'unknown' && s.app !== 'azure',
    asks: 'Browser only, with no downloads',
    says: 'You can read and edit in the browser, but nothing gets saved to a computer nobody manages.',
    conditions: {
      users: everyone,
      applications: { includeApplications: ['Office365'] },
      clientAppTypes: ['browser'],
      devices: { deviceFilter: { mode: 'exclude', rule: 'device.isCompliant -eq True' } },
    },
    grantControls: null,
    sessionControls: { applicationEnforcedRestrictions: { isEnabled: true } },
  },
  {
    id: 'mfa-everyone',
    name: 'MFA for everyone',
    signal: 'who',
    effect: 'require',
    applies: isPerson,
    asks: 'Multifactor authentication',
    says: 'Everyone does this, every time it’s needed, including from the office.',
    conditions: { users: everyone, applications: allApps, clientAppTypes: ['all'] },
    grantControls: { operator: 'OR', builtInControls: ['mfa'] },
  },
];

// Requirements that already cover plain MFA, so we don't ask for both.
const COVERS_MFA = ['admin-strong-auth', 'reauth-medium-risk'];

export function evaluate(signin) {
  let matched = policies.filter((p) => p.applies(signin));
  if (matched.some((p) => COVERS_MFA.includes(p.id))) {
    matched = matched.filter((p) => p.id !== 'mfa-everyone');
  }
  const blocks = matched.filter((p) => p.effect === 'block');
  const asks = matched.filter((p) => p.effect !== 'block');

  const signals = Object.fromEntries(
    questions.map((q) => {
      const mine = matched.filter((p) => p.signal === q.id);
      if (isAgent(signin) && (q.id === 'device' || q.id === 'place')) return [q.id, 'unused'];
      if (mine.some((p) => p.effect === 'block')) return [q.id, 'block'];
      return [q.id, mine.length ? 'ask' : 'clear'];
    })
  );

  if (blocks.length) {
    return { outcome: 'blocked', title: 'Blocked', reasons: blocks, signals, deciding: blocks[0] };
  }
  if (!asks.length) {
    return {
      outcome: 'granted',
      title: 'Access granted',
      reasons: [],
      note: 'It gets a token for this one resource and nothing else. If its risk goes up, the next request is refused.',
      signals,
      deciding: null,
    };
  }
  const limited = asks.some((p) => p.effect === 'limit');
  return {
    outcome: limited ? 'limited' : 'conditional',
    title: limited ? 'Granted, with limits' : 'Granted, with conditions',
    reasons: asks,
    signals,
    deciding: asks[0],
  };
}

export function toGraph(policy) {
  const { name, conditions, grantControls, sessionControls } = policy;
  return {
    displayName: name,
    state: 'enabledForReportingButNotEnforced',
    conditions,
    ...(grantControls && { grantControls }),
    ...(sessionControls && { sessionControls }),
  };
}

// Reads what the browser already shares. Nothing leaves the page.
export function describeVisitor(nav, timeZone) {
  const ua = nav.userAgent || '';
  const touchMac = /Macintosh/.test(ua) && nav.maxTouchPoints > 1;
  const os = /iPhone/.test(ua) ? 'iPhone'
    : /iPad/.test(ua) || touchMac ? 'iPad'
    : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows'
    : /CrOS/.test(ua) ? 'ChromeOS'
    : /Macintosh/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux'
    : null;
  const browser = /Edg(e|A|iOS)?\//.test(ua) ? 'Edge'
    : /Firefox|FxiOS/.test(ua) ? 'Firefox'
    : /Chrome|CriOS/.test(ua) ? 'Chrome'
    : /Safari/.test(ua) ? 'Safari'
    : null;
  const mobile = ['iPhone', 'iPad', 'Android'].includes(os);
  const city = timeZone && timeZone.includes('/') ? timeZone.split('/').pop().replace(/_/g, ' ') : null;
  return {
    text: `${browser || 'A browser'} on ${os || 'an unknown system'}${city ? `, ${city} time` : ''}`,
    signin: { who: 'guest', device: mobile ? 'phone' : 'unknown', place: 'home', risk: 'low', app: 'files' },
  };
}
