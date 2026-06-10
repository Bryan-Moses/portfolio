import React from 'react';
import { FaWindows, FaApple, FaShieldAlt, FaGraduationCap } from 'react-icons/fa';
import { VscAzure, VscTerminalPowershell } from 'react-icons/vsc';
import {
  MdSecurity,
  MdComputer,
  MdCloud,
  MdSupportAgent,
  MdManageAccounts,
  MdPhoneIphone,
} from 'react-icons/md';

export const terminalLines = [
  { type: 'cmd', text: 'Get-Engineer -Name "Bryan Moses" -Verbose' },
  { type: 'out', text: 'Role       : Endpoint Engineer' },
  { type: 'out', text: 'Focus      : Intune / Entra ID / Zero Trust' },
  { type: 'out', text: 'Platforms  : Windows / macOS / iOS' },
  { type: 'out', text: 'Cert       : MD-102 Endpoint Administrator' },
  { type: 'ok', text: 'Status     : Compliant - ready to deploy' },
];

export const navSections = [
  { id: 'about', label: 'about' },
  { id: 'skills', label: 'skills' },
  { id: 'experience', label: 'experience' },
  { id: 'projects', label: 'projects' },
  { id: 'certifications', label: 'certs' },
  { id: 'contact', label: 'contact' },
];

export const skills = [
  { name: 'Microsoft Intune', icon: <MdComputer /> },
  { name: 'Entra ID', icon: <VscAzure /> },
  { name: 'PowerShell', icon: <VscTerminalPowershell /> },
  { name: 'Windows 10/11', icon: <FaWindows /> },
  { name: 'Defender for Endpoint', icon: <MdSecurity /> },
  { name: 'Microsoft 365', icon: <MdCloud /> },
  { name: 'End User Support', icon: <MdSupportAgent /> },
  { name: 'Identity Governance', icon: <MdManageAccounts /> },
  { name: 'macOS Management', icon: <FaApple /> },
  { name: 'iOS / iPadOS', icon: <MdPhoneIphone /> },
];

export const experience = [
  {
    role: 'IT Engineer',
    company: 'Dober',
    location: 'Woodridge, IL',
    period: '2024.09 - present',
    highlights: [
      'Administer Microsoft Intune across a multi-site enterprise fleet (Windows, macOS, iOS)',
      'Architect Conditional Access policies enforcing Zero Trust principles in Entra ID',
      'Deploy Windows Autopilot for zero-touch provisioning with consistent security baselines',
      'Lead cross-platform endpoint security with Defender for Endpoint, BitLocker, and Secure Boot',
      'Manage M365 Defender incident response and Automated Investigation & Response workflows',
    ],
  },
  {
    role: 'Advanced Repair Agent',
    company: 'Geek Squad - Best Buy',
    location: 'Joliet, IL',
    period: '2024.02 - 2024.09',
    highlights: [
      'Diagnosed and repaired hardware/software issues across PCs, mobile devices, and peripherals',
      'Performed OS reinstallation, data migration, malware remediation, and network troubleshooting',
    ],
  },
];

export const projects = [
  {
    title: 'Cross-Platform Intune Fleet Management',
    status: 'deployed',
    description:
      'Administer Microsoft Intune across a multi-site enterprise fleet encompassing Windows, macOS, and iOS devices - managing compliance policies, configuration profiles, app deployments, and Proactive Remediations.',
    tags: ['Intune', 'MDM/MAM', 'Cross-Platform', 'Compliance'],
  },
  {
    title: 'Zero-Touch Autopilot Provisioning',
    status: 'deployed',
    description:
      'Deployed Windows Autopilot for zero-touch provisioning across the organization, reducing onboarding time and ensuring consistent security baselines on every new endpoint.',
    tags: ['Autopilot', 'Windows 11', 'Intune', 'Zero Touch'],
  },
  {
    title: 'Conditional Access & Zero Trust Architecture',
    status: 'deployed',
    description:
      'Architected and maintain Conditional Access policies in Microsoft Entra ID, enforcing Zero Trust principles including device compliance gates, MFA requirements, and platform-specific access controls.',
    tags: ['Entra ID', 'Conditional Access', 'Zero Trust', 'MFA'],
  },
  {
    title: 'Endpoint Security & Defender Onboarding',
    status: 'deployed',
    description:
      'Led cross-platform endpoint security initiatives including Microsoft Defender for Endpoint onboarding, Full Disk Access PPPC profiles for macOS, BitLocker key escrow, and Secure Boot remediation fleet-wide.',
    tags: ['Defender for Endpoint', 'BitLocker', 'macOS', 'Security'],
  },
  {
    title: 'iPad Kiosk Deployment for Multi-Site ADP',
    status: 'deployed',
    description:
      'Designed and deployed iPad kiosk configurations via Intune for ADP time clock use across multiple sites, including Wi-Fi profile management, managed app deployment, and Guided Access policies.',
    tags: ['iOS', 'Kiosk Mode', 'Intune', 'ADP'],
  },
  {
    title: 'PowerShell Fleet Remediation Automation',
    status: 'deployed',
    description:
      'Developed and deployed PowerShell and Bash-based Proactive Remediations for fleet-wide debloat operations, unauthorized software detection, and configuration drift remediation.',
    tags: ['PowerShell', 'Bash', 'Proactive Remediations', 'Automation'],
  },
];

export const certifications = [
  {
    code: 'MD-102',
    name: 'Endpoint Administrator',
    issuer: 'Microsoft Certified',
    status: 'active',
    icon: <FaShieldAlt />,
    link: 'https://learn.microsoft.com/en-us/users/BryanMoses-9961/credentials/5A8C25F6145B9F27',
  },
  {
    code: 'SC-300',
    name: 'Identity & Access Administrator',
    issuer: 'Microsoft',
    status: 'in progress',
    icon: <MdManageAccounts />,
  },
  {
    code: 'B.S.',
    name: 'Computer Science & Artificial Intelligence',
    issuer: 'Lewis University - 2024',
    status: 'completed',
    icon: <FaGraduationCap />,
  },
];

export const socials = {
  github: 'https://github.com/Bryan-Moses',
  linkedin: 'https://www.linkedin.com/in/bryan-moses-093607250',
  email: 'mailto:bryanmoses@comcast.net',
};
