import {
  JobApplication,
  RecruiterContact,
  InterviewSchedule,
  ParsedEmailResult,
  JobCriteria,
  ResumeFile,
  FollowUpRule,
} from '../types';

export const INITIAL_CRITERIA: JobCriteria = {
  targetRoles: ['Senior Frontend Engineer', 'Full-Stack Developer', 'AI Solutions Architect', 'Senior TypeScript Engineer'],
  keywords: ['React', 'TypeScript', 'Node.js', 'Vite', 'AI', 'Gemini', 'Tailwind', 'Cloud Run'],
  minSalary: '$165,000 / year',
  locations: ['San Francisco, CA', 'New York, NY', 'Seattle, WA', 'Remote'],
  remoteOnly: false,
  excludeKeywords: ['Unpaid', 'Contract to hire', 'PHP'],
};

export const INITIAL_RESUMES: ResumeFile[] = [
  {
    id: 'res-1',
    name: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
    size: '142 KB',
    uploadDate: '2026-07-28T10:00:00Z',
    isDefault: true,
    summary: 'Senior Full-Stack & AI Engineer with 8+ years expertise in TypeScript, React, Vite, Express, Google Cloud, and AI LLM integrations.',
    textContent: `MARCUS PIPPINS
Senior Full-Stack & AI Systems Engineer | San Francisco, CA | mpippins@gmail.com | (415) 890-4321

SUMMARY:
Senior Engineer specializing in high-performance web applications, serverless cloud infrastructure, and AI/LLM automation. Experienced in building responsive React SPAs, Express Node backends, and Google Workspace integrations.

EXPERIENCE:
- Staff Software Engineer | TechScale Systems (2023 - Present)
  * Architected automated email parsing and workflow systems using Google Cloud and Gemini AI.
  * Led frontend architecture across 14 engineers using TypeScript, React 19, and Tailwind CSS.
- Senior Frontend Developer | Nexus AI (2020 - 2023)
  * Built real-time analytics dashboards with D3 and Recharts for 50,000+ daily enterprise users.
  * Reduced bundle sizes by 42% and improved LCP by 1.4 seconds.

SKILLS:
React, TypeScript, Node.js, Vite, Express, Tailwind CSS, Google Cloud Run, Gemini AI, OAuth, GraphQL, PostgreSQL.`,
  },
  {
    id: 'res-2',
    name: 'Marcus_Pippins_AI_Architect_Resume.pdf',
    size: '118 KB',
    uploadDate: '2026-07-30T14:20:00Z',
    isDefault: false,
    summary: 'AI Solutions & Cloud Architecture resume highlighting Gemini AI integrations, Google Cloud, and serverless workflows.',
    textContent: `MARCUS PIPPINS
AI Solutions Architect & Tech Lead

HIGHLIGHTS:
- Specialized in Gemini LLM function calling, semantic parsing, and automation pipelines.
- Deep expertise in Google Workspace API integrations (Gmail, Google Calendar, People/Contacts).
- 8+ years shipping enterprise web apps in React & Node.`,
  },
];

export const INITIAL_RECRUITERS: RecruiterContact[] = [
  {
    id: 'rec-101',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@google.com',
    phone: '+1 (650) 253-0001',
    company: 'Google',
    role: 'Senior Technical Recruiter - AI & Cloud',
    lastContactDate: '2026-08-01T15:30:00Z',
    linkedIn: 'https://linkedin.com/in/sarahjenkins-recruiter',
    notes: 'Recruiting for Senior Full-Stack roles on the Google AI Studio / Cloud teams. Very responsive.',
  },
  {
    id: 'rec-102',
    name: 'David Alvarez',
    email: 'dalvarez@stripe.com',
    phone: '+1 (415) 555-0198',
    company: 'Stripe',
    role: 'Lead Engineering Talent Partner',
    lastContactDate: '2026-07-25T11:00:00Z',
    linkedIn: 'https://linkedin.com/in/davidalvarez-stripe',
    notes: 'Met at SF FinTech Meetup. Hiring for Developer Experience team.',
  },
  {
    id: 'rec-103',
    name: 'Elena Rostova',
    email: 'elena.rostova@anthropic.com',
    phone: '+1 (415) 555-8822',
    company: 'Anthropic',
    role: 'Technical Sourcing Lead',
    lastContactDate: '2026-07-29T18:15:00Z',
    linkedIn: 'https://linkedin.com/in/elenarostova-talent',
    notes: 'Reached out about UI systems engineer role for developer tooling.',
  },
  {
    id: 'rec-104',
    name: 'Michael Chang',
    email: 'mchang@vercel.com',
    phone: '+1 (408) 555-4309',
    company: 'Vercel',
    role: 'Principal Recruiter - Frontend & Frameworks',
    lastContactDate: '2026-07-18T09:45:00Z',
    linkedIn: 'https://linkedin.com/in/michaelchang-vercel',
    notes: 'Had introductory chat; waiting on new Headcount approval in August.',
  },
];

export const INITIAL_APPLICATIONS: JobApplication[] = [
  {
    id: 'app-1',
    title: 'Senior Full-Stack AI Engineer',
    company: 'Google',
    status: 'interviewing',
    matchScore: 98,
    location: 'San Francisco, CA / Hybrid',
    salary: '$180,000 - $220,000 + Equity',
    dateApplied: '2026-07-22T10:00:00Z',
    lastContactDate: '2026-08-01T15:30:00Z',
    recruiterName: 'Sarah Jenkins',
    recruiterEmail: 'sarah.jenkins@google.com',
    recruiterPhone: '+1 (650) 253-0001',
    resumeAttached: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
    notes: 'Passed initial recruiter call. System design & coding interview scheduled for Aug 5th.',
    needsFollowUp: false,
    timeline: [
      {
        id: 'ev-1',
        date: '2026-07-22T10:00:00Z',
        type: 'email_sent',
        title: 'Application Submitted',
        description: 'Applied via referral with Senior Full-Stack resume.',
      },
      {
        id: 'ev-2',
        date: '2026-07-26T14:10:00Z',
        type: 'email_received',
        title: 'Recruiter Outreach from Sarah Jenkins',
        description: 'Sarah invited for a 30-min phone screen.',
      },
      {
        id: 'ev-3',
        date: '2026-08-01T15:30:00Z',
        type: 'interview_scheduled',
        title: 'Technical Interview Scheduled',
        description: '60-min technical architecture & React interview scheduled for Aug 5th.',
      },
    ],
  },
  {
    id: 'app-2',
    title: 'Staff Frontend Engineer - Developer Experience',
    company: 'Stripe',
    status: 'applied',
    matchScore: 94,
    location: 'San Francisco, CA / Hybrid',
    salary: '$195,000 - $235,000',
    dateApplied: '2026-07-24T16:00:00Z',
    lastContactDate: '2026-07-25T11:00:00Z',
    recruiterName: 'David Alvarez',
    recruiterEmail: 'dalvarez@stripe.com',
    recruiterPhone: '+1 (415) 555-0198',
    resumeAttached: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
    notes: 'Sent follow-up note after application. Awaiting recruiter screening.',
    needsFollowUp: true,
    timeline: [
      {
        id: 'ev-10',
        date: '2026-07-24T16:00:00Z',
        type: 'email_sent',
        title: 'Application Sent with Resume',
        description: 'Submitted application to Developer Experience team.',
      },
      {
        id: 'ev-11',
        date: '2026-07-25T11:00:00Z',
        type: 'email_received',
        title: 'Application Acknowledged',
        description: 'Automated email confirmation from Stripe hiring team.',
      },
    ],
  },
  {
    id: 'app-3',
    title: 'Senior Frontend Engineer - Interactive Systems',
    company: 'Anthropic',
    status: 'interviewing',
    matchScore: 92,
    location: 'San Francisco, CA',
    salary: '$185,000 - $210,000',
    dateApplied: '2026-07-28T09:30:00Z',
    lastContactDate: '2026-07-29T18:15:00Z',
    recruiterName: 'Elena Rostova',
    recruiterEmail: 'elena.rostova@anthropic.com',
    recruiterPhone: '+1 (415) 555-8822',
    resumeAttached: 'Marcus_Pippins_AI_Architect_Resume.pdf',
    notes: 'Recruiter call completed. Scheduling technical deep dive.',
    needsFollowUp: false,
    timeline: [
      {
        id: 'ev-20',
        date: '2026-07-28T09:30:00Z',
        type: 'email_sent',
        title: 'Direct Application',
        description: 'Applied via career portal.',
      },
      {
        id: 'ev-21',
        date: '2026-07-29T18:15:00Z',
        type: 'email_received',
        title: 'Recruiter Invitation',
        description: 'Elena Rostova requested intro phone screen.',
      },
    ],
  },
  {
    id: 'app-4',
    title: 'Lead Frontend Infrastructure Engineer',
    company: 'Vercel',
    status: 'saved',
    matchScore: 89,
    location: 'Remote (US)',
    salary: '$175,000 - $205,000',
    dateApplied: '2026-07-30T12:00:00Z',
    lastContactDate: '2026-07-18T09:45:00Z',
    recruiterName: 'Michael Chang',
    recruiterEmail: 'mchang@vercel.com',
    recruiterPhone: '+1 (408) 555-4309',
    notes: 'Saved from inbox discussion. Michael mentioned role opening next week.',
    needsFollowUp: false,
    timeline: [],
  },
];

export const INITIAL_INTERVIEWS: InterviewSchedule[] = [
  {
    id: 'int-1',
    title: 'Google - Technical Architecture & Systems Interview',
    company: 'Google',
    date: '2026-08-05',
    time: '14:00',
    durationMinutes: 60,
    type: 'Technical',
    attendees: ['mpippins@gmail.com', 'sarah.jenkins@google.com', 'techlead@google.com'],
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    notes: 'Focus on React state management, full-stack scalability, and API integration design.',
    applicationId: 'app-1',
  },
  {
    id: 'int-2',
    title: 'Anthropic - Frontend Systems Deep Dive',
    company: 'Anthropic',
    date: '2026-08-07',
    time: '11:00',
    durationMinutes: 45,
    type: 'Technical',
    attendees: ['mpippins@gmail.com', 'elena.rostova@anthropic.com'],
    meetingLink: 'https://meet.google.com/xyz-qrst-uvw',
    notes: 'Discussing interactive canvas performance and real-time LLM UI feedback loops.',
    applicationId: 'app-3',
  },
  {
    id: 'int-3',
    title: 'Stripe - Recruiter Phone Screen',
    company: 'Stripe',
    date: '2026-08-10',
    time: '15:30',
    durationMinutes: 30,
    type: 'Recruiter Call',
    attendees: ['mpippins@gmail.com', 'dalvarez@stripe.com'],
    meetingLink: 'https://meet.google.com/str-ipex-eng',
    notes: 'Initial alignment on Developer Experience engineering goals.',
    applicationId: 'app-2',
  },
];

export const INITIAL_PARSED_EMAILS: ParsedEmailResult[] = [
  {
    id: 'msg-501',
    subject: 'Opportunity: Senior Full-Stack Engineer (AI & Developer Tools) at Databricks',
    from: 'Rachel Thorne <rachel.thorne@databricks.com>',
    date: '2026-08-02T16:45:00Z',
    snippet: 'Hi Marcus! I came across your impressive profile in AI systems and React/TypeScript. We are hiring a Senior Full-Stack Engineer in SF ($180k-$215k)...',
    fullText: `Hi Marcus,

I hope you're having a great week!

I came across your profile and was really impressed by your background in full-stack architecture, React/TypeScript, and AI LLM integrations. I am a Principal Recruiter at Databricks on the Developer Experience & AI Platform team.

We are actively hiring a Senior Full-Stack Engineer (San Francisco or Hybrid) to build intuitive, real-time AI developer tools and data visualization dashboards. The role offers a base salary range of $180,000 - $215,000 plus equity and comprehensive benefits.

Would you be open to a brief 20-minute introductory chat this Thursday or Friday (Aug 7-8) to discuss the team and hear what you're looking for next?

Best regards,
Rachel Thorne
Principal Technical Recruiter | Databricks
rachel.thorne@databricks.com
Direct Phone: +1 (415) 808-9921`,
    isJobRelated: true,
    matchScore: 96,
    matchReason: 'Strong alignment with target role (Senior Full-Stack Engineer), salary ($180k-$215k), location (San Francisco), and keywords (React, TypeScript, AI, LLM).',
    parsedData: {
      jobTitle: 'Senior Full-Stack Engineer (AI & Developer Tools)',
      company: 'Databricks',
      recruiterName: 'Rachel Thorne',
      recruiterEmail: 'rachel.thorne@databricks.com',
      recruiterPhone: '+1 (415) 808-9921',
      salary: '$180,000 - $215,000',
      criteriaMatched: ['Senior Full-Stack', 'React', 'TypeScript', 'AI', 'San Francisco', '$180k-$215k'],
      proposedInterviewDates: ['Thursday Aug 7', 'Friday Aug 8'],
      statusGuess: 'saved',
      keyRequirements: ['React / TypeScript frontend', 'AI LLM integrations', 'Data visualization dashboards', 'San Francisco or Hybrid'],
    },
  },
  {
    id: 'msg-502',
    subject: 'Next Steps - Frontend Technical Lead at Figma',
    from: 'Jason Wu <jason.wu@figma.com>',
    date: '2026-08-01T14:10:00Z',
    snippet: 'Hello Marcus, thanks for applying to the Frontend Technical Lead position at Figma! We would love to set up an initial recruiter chat next Tuesday at 2pm...',
    fullText: `Hello Marcus,

Thank you for your interest in the Frontend Technical Lead position at Figma! Our hiring team reviewed your resume and we were impressed by your deep experience in responsive UI engineering and TypeScript performance optimization.

We would love to invite you for an initial 30-minute phone screen next Tuesday, August 12 at 2:00 PM PDT. During this call we will discuss the product roadmap, compensation ($190,000 - $225,000), and answer any questions you have.

Please reply with your updated resume attached if you have any recent additions, and let me know if Tuesday works for your schedule!

Warmly,
Jason Wu
Senior Talent Partner, Design Systems | Figma
jason.wu@figma.com | (650) 441-2300`,
    isJobRelated: true,
    matchScore: 94,
    matchReason: 'High salary match ($190k-$225k) and role match (Frontend Technical Lead) with TypeScript & UI engineering focus.',
    parsedData: {
      jobTitle: 'Frontend Technical Lead',
      company: 'Figma',
      recruiterName: 'Jason Wu',
      recruiterEmail: 'jason.wu@figma.com',
      recruiterPhone: '+1 (650) 441-2300',
      salary: '$190,000 - $225,000',
      criteriaMatched: ['Frontend Lead', 'TypeScript', 'Responsive UI', '$190k-$225k'],
      proposedInterviewDates: ['Tuesday, August 12 at 2:00 PM PDT'],
      statusGuess: 'interviewing',
      keyRequirements: ['TypeScript performance optimization', 'Responsive UI engineering', 'Design systems'],
    },
  },
  {
    id: 'msg-503',
    subject: 'Stripe application update: Developer Experience team',
    from: 'David Alvarez <dalvarez@stripe.com>',
    date: '2026-07-25T11:00:00Z',
    snippet: 'Hi Marcus, thanks for submitting your application to Stripe for Staff Frontend Engineer. We have received your materials...',
    fullText: `Hi Marcus,

Thanks for submitting your application to Stripe for Staff Frontend Engineer - Developer Experience. We have received your materials and our engineering team is reviewing them this week.

We will follow up shortly once the review is complete.

Best,
David Alvarez
Lead Engineering Talent Partner | Stripe
dalvarez@stripe.com`,
    isJobRelated: true,
    matchScore: 91,
    matchReason: 'Matches active Stripe application; recruiter contact details present.',
    parsedData: {
      jobTitle: 'Staff Frontend Engineer - Developer Experience',
      company: 'Stripe',
      recruiterName: 'David Alvarez',
      recruiterEmail: 'dalvarez@stripe.com',
      recruiterPhone: '+1 (415) 555-0198',
      criteriaMatched: ['Staff Frontend Engineer', 'Developer Experience'],
      proposedInterviewDates: [],
      statusGuess: 'applied',
      keyRequirements: ['Frontend engineering', 'Developer Experience tooling'],
    },
  },
  {
    id: 'msg-504',
    subject: 'Cloudflare Weekly Tech Newsletter & Community Update',
    from: 'Cloudflare Developer Blog <news@cloudflare.com>',
    date: '2026-08-01T08:00:00Z',
    snippet: 'This week in Workers: New AI inference endpoints, edge routing performance benchmarks, and upcoming meetup schedules...',
    fullText: `This week in Cloudflare Workers:
We are launching new AI inference endpoints at the edge, faster routing benchmarks, and community meetups in San Francisco. Read more on our developer blog!`,
    isJobRelated: false,
    matchScore: 15,
    matchReason: 'General newsletter, not a job opportunity or recruiter outreach.',
    parsedData: {
      criteriaMatched: [],
      proposedInterviewDates: [],
      keyRequirements: [],
    },
  },
];

export const INITIAL_FOLLOWUP_RULES: FollowUpRule = {
  enabled: true,
  daysWithoutResponse: 7,
  templateSubject: 'Following up on {jobTitle} application - {company}',
  templateBody: `Hi {recruiterName},

I hope you are having a productive week!

I wanted to follow up on my application for the {jobTitle} position at {company} and reiterate my strong interest in the role. Given my background in React, TypeScript, and AI systems, I would welcome the opportunity to discuss how I can contribute to your team.

I have re-attached my latest resume for your reference. Please let me know if you need any additional information from my end.

Best regards,
Marcus Pippins
mpippins@gmail.com`,
};
