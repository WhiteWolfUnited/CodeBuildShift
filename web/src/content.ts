// All site copy lives here. Edit this file to update the site; components hold no copy.
// Anything marked TODO is a placeholder waiting for real content.

export type Link = { label: string; url: string }

export type Project = {
  title: string
  problem: string
  role: string
  stack: string[]
  outcome: string
  links?: Link[]
  year: string
  status: 'Live' | 'In progress' | 'Archived'
}

export type Role = {
  company: string
  title: string
  dates: string
  impact: string[]
  stack: string[]
}

export type SkillGroup = { group: string; items: string[] }

export type Content = {
  name: string
  headline: string
  tagline: string
  resumeUrl: string
  projects: Project[]
  experience: Role[]
  skills: SkillGroup[]
  about: string[]
  contact: { email: string; github: string; linkedin: string }
}

export const content: Content = {
  name: 'CodeBuildShift',
  // TODO: confirm the positioning line.
  headline: 'Python & AWS engineer building data pipelines and cloud automation',
  tagline: 'Cloud · Full-Stack · DevOps',
  resumeUrl: '/resume.pdf', // TODO: add web/public/resume.pdf
  projects: [
    {
      title: 'Jira-to-Slack alerts',
      problem: 'Jira tickets reach the right Slack channel without manual triage',
      role: 'Sole developer, design to deploy',
      stack: ['Python', 'AWS Lambda', 'Slack API', 'Jira API'],
      outcome: 'TODO: one result you can share',
      year: '2026',
      status: 'Live',
    },
    {
      title: 'Big board DynamoDB sync',
      problem: 'TODO: one-line problem this sync solves',
      role: 'Sole developer',
      stack: ['Python', 'AWS', 'DynamoDB'],
      outcome: 'TODO: one result you can share',
      year: '2026',
      status: 'Live',
    },
    {
      title: 'AWS environment cleanup',
      problem: 'Bring an ad-hoc AWS account up to AWS standards with a clear structure',
      role: 'Sole AWS DevOps engineer',
      stack: ['AWS', 'IAM', 'Infrastructure as code'],
      outcome: 'TODO: a result you can share without company figures',
      year: '2026',
      status: 'In progress',
    },
    {
      title: 'Root Remedy Reset',
      problem: 'TODO: one-line purpose',
      role: 'TODO: your role',
      stack: ['TODO'],
      outcome: 'TODO',
      links: [{ label: 'Live site', url: 'https://example.com' }], // TODO: real link
      year: '2026',
      status: 'In progress',
    },
  ],
  experience: [
    {
      company: 'Maylane Inc',
      title: 'Data Operator',
      dates: 'Aug 2026 – now',
      impact: [
        'Solo owner of the company AWS setup: standardizing, cleaning up and structuring it to AWS standards',
        'Builds Lambdas and integrations in Python and .NET',
      ],
      stack: ['AWS', 'Python', '.NET'],
    },
    {
      company: 'Loyalist College, Toronto',
      title: 'Graduate Certificate, Cloud Computing',
      dates: 'May 2023 – Dec 2024',
      impact: ['Ontario College Graduate Certificate in Cloud Computing'],
      stack: ['AWS', 'Azure'],
    },
    {
      company: 'First American India · IgniteRE',
      title: 'Full Stack Developer & DevOps',
      dates: 'Dec 2021 – Mar 2023',
      impact: [
        'Single sign-on hub for customer apps serving 1+ million active real estate agents',
        'Multi-region AWS with ALB and CloudFront, plus an EventBridge analytics service',
      ],
      stack: ['AWS', 'CloudFront', 'EventBridge', 'C#', 'Angular'],
    },
    {
      company: 'First American India · TFS to Azure DevOps',
      title: 'Full Stack Developer & DevOps',
      dates: 'Sep 2021 – Nov 2021',
      impact: ['Built a tool that moved 5+ years of on-premises work tracking history to the cloud with no data loss'],
      stack: ['C#', 'Azure DevOps'],
    },
    {
      company: 'First American India · EOS and Policy Maker',
      title: 'Full Stack Developer & DevOps',
      dates: 'Feb 2021 – Aug 2021',
      impact: [
        'Cloud-native document and policy creation in C# on AWS, with a rules engine',
        'CI/CD to AWS; Lambda, DynamoDB, SQS, SNS, SES and Step Functions',
      ],
      stack: ['C#', 'AWS Lambda', 'DynamoDB', 'Step Functions'],
    },
    {
      company: 'First American India · TitleVest',
      title: 'Full Stack Developer & DevOps',
      dates: 'Jul 2018 – Jan 2021',
      impact: [
        'Title insurance web apps in Angular, C# and Node.js, with REST APIs in .NET Core',
        'CI/CD, microservices and SEO with Google Analytics',
      ],
      stack: ['Angular', 'C#', '.NET Core', 'Node.js', 'DynamoDB'],
    },
  ],
  skills: [
    { group: 'Cloud & DevOps', items: ['AWS (Lambda, DynamoDB, SQS, SNS, SES, Step Functions, EventBridge, CloudFront, ALB)', 'Azure DevOps', 'CI/CD'] },
    { group: 'Backend', items: ['Python', 'C# / .NET Core', 'Node.js', 'REST APIs', 'Microservices'] },
    { group: 'Frontend', items: ['Angular', 'TypeScript'] },
    { group: 'Data', items: ['DynamoDB', 'Data migration', 'Data pipelines'] },
    { group: 'AI', items: [] }, // TODO: add AI work; empty groups are hidden
  ],
  about: [
    // TODO: rewrite in your own words, 2–3 sentences.
    'Engineer with 5+ years building cloud-native apps and pipelines on AWS, from multi-region systems at scale to solo AWS DevOps work today.',
    'Currently focused on Python, AWS and data engineering.',
  ],
  contact: {
    email: 'hello@example.com', // TODO
    github: 'https://github.com/', // TODO
    linkedin: 'https://www.linkedin.com/', // TODO
  },
}
