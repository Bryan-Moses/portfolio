// All of the site's copy lives here. Edit this file to update the site.
import associateBadge from './assets/badge-associate.svg?no-inline';
import aiLeaderBadge from './assets/badge-ai-transformation-leader.svg?no-inline';

export const profile = {
  name: 'Bryan Moses',
  role: 'Endpoint & IAM Engineer',
  company: 'Benesch Law',
  email: 'bryanmoses@comcast.net',
  linkedin: 'https://www.linkedin.com/in/bryan-moses-093607250',
  github: 'https://github.com/Bryan-Moses',
  resume: './bryan-moses-resume.pdf', // in public/
  lead: 'I build secure Microsoft cloud workplaces, from the laptop on the desk to the identity that signs in to it.',
  now: 'Endpoint & IAM Engineer at Benesch Law, based in the Chicago area.',
};

export const navItems = [
  { id: 'stack', label: 'Stack' },
  { id: 'lab', label: 'Lab' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
];

// From the top of the glass stack to the bottom, then the thread that runs through it. `name` is the label
// beside the stack and `title` heads the tooltip. src/lib/stack.js draws a layer for each id.
export const layers = [
  {
    id: 'cloud',
    name: 'Azure and AI',
    title: 'Azure and AI, the layer I’m building now',
    body: 'I’m widening from devices and identity to the whole Microsoft cloud: how it is architected, and how AI agents get identities, limits and oversight of their own.',
    tools: ['Cloud architecture', 'AI security', 'AI governance controls', 'Agentic workflows', 'OpenClaw'],
  },
  {
    id: 'security',
    name: 'Security',
    title: 'Security',
    body: 'Baselines keep most trouble out. For the rest, I hunt with KQL and chase down compromised accounts, unmanaged devices and configuration drift.',
    tools: ['Defender for Endpoint', 'KQL threat hunting', 'Attack surface reduction', 'BitLocker and FileVault', 'Windows Hello for Business', 'Security baselines'],
  },
  {
    id: 'm365',
    name: 'Microsoft 365',
    title: 'Microsoft 365',
    body: 'The part people actually work in. I run cloud-native and hybrid tenants so that mail, apps and files stay reachable and stay protected.',
    tools: ['Microsoft 365', 'Exchange Online, including hybrid', 'App protection (MAM)', 'App packaging and deployment'],
  },
  {
    id: 'identity',
    name: 'Identity',
    title: 'Identity',
    body: 'Every request starts with who is asking. I design the Conditional Access, role and app permission controls that decide what happens next.',
    tools: ['Entra ID', 'Conditional Access', 'Privileged Identity Management', 'App registrations', 'Authentication policies', 'Identity governance'],
  },
  {
    id: 'endpoints',
    name: 'Endpoints',
    title: 'Endpoints',
    body: 'Where I started. Windows, macOS, iPhone and iPad, enrolled without anyone touching them and kept in line by policy instead of by hand.',
    tools: ['Intune', 'Windows Autopilot', 'Apple Automated Device Enrollment', 'Platform SSO', 'Update rings', 'Remediations'],
  },
  {
    id: 'automation',
    name: 'Automation',
    title: 'Automation runs through all of it',
    body: 'If I have to do it twice, I script it. Provisioning, reporting, investigations and bulk changes all go through code.',
    tools: ['PowerShell', 'Microsoft Graph', 'Bash', 'Proactive Remediations'],
  },
];

// `start` and `end` are [year, month]. A null end means the current role.
export const roles = [
  {
    id: 'benesch',
    title: 'Endpoint & IAM Engineer',
    company: 'Benesch Law',
    place: 'Chicago, Illinois',
    start: [2026, 8],
    end: null,
    summary: 'Engineering endpoint and identity security for a law firm across Microsoft cloud and hybrid environments.',
    points: [
      'Develop Conditional Access, device compliance, authentication and identity governance controls for a Zero Trust model.',
      'Administer Entra ID roles, PIM, enterprise applications, app registrations and API permissions.',
      'Help move hybrid endpoint infrastructure to cloud-native Intune and Entra ID management.',
      'Investigate security events involving authentication, unmanaged devices, app access and account compromise.',
      'Automate administration, reporting and investigations with PowerShell and Microsoft Graph.',
    ],
  },
  {
    id: 'dober-endpoint',
    title: 'Endpoint/MDM Specialist',
    company: 'Dober',
    place: 'Woodridge, Illinois',
    start: [2026, 5],
    end: [2026, 8],
    summary: 'Owned the design, security and daily operation of a cloud-native Microsoft 365 environment across multiple sites.',
    points: [
      'Ran Intune for Windows, macOS and iOS: configuration, compliance, app packaging, update rings and remediations.',
      'Operated Autopilot and Apple Automated Device Enrollment for zero-touch provisioning.',
      'Maintained Defender for Endpoint, from onboarding and attack surface reduction to alert triage and KQL hunting.',
      'Administered hybrid Exchange Online, and evaluated Endpoint Privilege Management and AI governance controls.',
    ],
  },
  {
    id: 'dober-support',
    title: 'IT Support Engineer',
    company: 'Dober',
    place: 'Woodridge, Illinois',
    start: [2024, 9],
    end: [2026, 5],
    summary: 'Primary escalation point for incidents across a multi-site business, working with chemists, software engineers and executives.',
    points: [
      'Supported enterprise systems, laboratory information management software and endpoints under ITIL change management.',
      'Deployed automated remediation and root cause analysis to cut downtime.',
    ],
  },
  {
    id: 'gs-ara',
    title: 'Advanced Repair Agent',
    company: 'Geek Squad',
    place: 'Joliet, Illinois',
    start: [2024, 2],
    end: [2024, 9],
    summary: 'Diagnosed and repaired computers, mobile devices and peripherals, in store and remotely.',
    points: [],
  },
  {
    id: 'gs-senior',
    title: 'Counter Intelligence Agent Senior',
    company: 'Geek Squad',
    place: 'Joliet, Illinois',
    start: [2023, 9],
    end: [2024, 2],
    summary: 'Led a team of technicians and customer service agents, and oversaw in-store operations.',
    points: [],
  },
  {
    id: 'gs-consult',
    title: 'Consultation Agent',
    company: 'Geek Squad',
    place: 'Joliet, Illinois',
    start: [2022, 12],
    end: [2023, 9],
    summary: 'Where it began: helping people at the counter work out what was wrong and what to do about it.',
    points: [],
  },
];

export const work = [
  {
    title: 'Zero-touch provisioning',
    body: 'Deployed Windows Autopilot across the organization, so a new laptop sets itself up with the same security baseline as every other one and new hires get working sooner.',
    tools: 'Autopilot, Intune, Windows 11',
  },
  {
    title: 'Conditional Access built on Zero Trust',
    body: 'Architected the Entra ID policies behind every sign-in: device compliance gates, MFA requirements and access rules that differ by platform.',
    tools: 'Entra ID, Conditional Access, MFA',
  },
  {
    title: 'Defender on every platform',
    body: 'Led Defender for Endpoint onboarding for Windows and macOS, including the macOS privacy profiles it depends on, BitLocker key escrow and Secure Boot remediation across the fleet.',
    tools: 'Defender for Endpoint, PPPC, BitLocker',
  },
  {
    title: 'One fleet, three operating systems',
    body: 'Brought Windows, macOS and iOS devices at multiple sites under one set of compliance policies, configuration profiles and app deployments.',
    tools: 'Intune, MDM and MAM, Apple Business Manager',
  },
  {
    title: 'Fixes that ship themselves',
    body: 'Wrote PowerShell and Bash remediations that strip bloatware, find unauthorized software and correct configuration drift before anyone opens a ticket.',
    tools: 'PowerShell, Bash, Proactive Remediations',
  },
  {
    title: 'iPad time clocks',
    body: 'Designed locked-down iPad kiosks for clocking in at multiple sites, with Wi-Fi and the app delivered over the air.',
    tools: 'iPadOS, Single App Mode, Intune',
  },
];

export const certs = [
  {
    code: 'SC-300',
    name: 'Identity and Access Administrator Associate',
    badge: associateBadge,
    href: 'https://learn.microsoft.com/en-us/users/BryanMoses-9961/credentials/2E40C039A15AF03A',
  },
  {
    code: 'MD-102',
    name: 'Endpoint Administrator Associate',
    badge: associateBadge,
    href: 'https://learn.microsoft.com/en-us/users/BryanMoses-9961/credentials/5A8C25F6145B9F27',
  },
  {
    code: 'AB-731',
    name: 'AI Transformation Leader',
    badge: aiLeaderBadge,
    href: 'https://learn.microsoft.com/en-us/users/BryanMoses-9961/credentials/663BB213DD26802A',
  },
];

export const education = {
  school: 'Lewis University',
  degree: 'Bachelor of Science in Computer Science',
};
