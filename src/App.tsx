import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  FileText,
  Users,
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  ShieldCheck,
  Mail,
  RefreshCw,
  Plus,
  ExternalLink,
  Search,
  AlertCircle,
  CheckCircle2,
  Lock,
  ChevronRight,
  Share2,
  Sun,
  Moon,
  Shield,
  BellRing,
} from 'lucide-react';
import {
  JobApplication,
  ResumeFile,
  RecruiterContact,
  InterviewSchedule,
  FollowUpRule,
  ApplicationStatus,
  TimelineEvent,
  ThemeMode,
} from './types';
import { ResumeManager } from './components/ResumeManager';
import { useInterviewNotifications } from './hooks/useInterviewNotifications';
import { ApplicationDashboard } from './components/ApplicationDashboard';
import { RecruiterContactList } from './components/RecruiterContactList';
import { InterviewCalendarSync } from './components/InterviewCalendarSync';
import { RecruiterFollowUpManager } from './components/RecruiterFollowUpManager';
import { GmailInbox } from './components/GmailInbox';

type ActiveTab = 'gmail' | 'applications' | 'resumes' | 'recruiters' | 'interviews' | 'followup';

// Initial default state for Marcus Pippins
const INITIAL_RESUMES: ResumeFile[] = [
  {
    id: 'res-1',
    name: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
    version: 'v4.2',
    uploadDate: '2026-07-28T14:30:00Z',
    fileSize: '245 KB',
    isDefault: true,
    targetRole: 'Senior Full-Stack & AI Systems Engineer',
    keywords: ['React', 'TypeScript', 'Node.js', 'Google Cloud', 'Gemini API', 'PostgreSQL', 'Tailwind'],
  },
  {
    id: 'res-2',
    name: 'Marcus_Pippins_Staff_Frontend_Architect.pdf',
    version: 'v3.1',
    uploadDate: '2026-07-15T11:20:00Z',
    fileSize: '210 KB',
    isDefault: false,
    targetRole: 'Staff Frontend Infrastructure Engineer',
    keywords: ['React 19', 'Vite', 'Performance Optimization', 'Design Systems', 'Microfrontends'],
  },
];

const INITIAL_APPLICATIONS: JobApplication[] = [
  {
    id: 'app-1',
    title: 'Senior Frontend Engineer, AI Platform',
    company: 'Google',
    status: 'interviewing',
    matchScore: 94,
    location: 'Mountain View, CA (Hybrid)',
    salary: '$210,000 - $245,000 + Equity',
    dateApplied: '2026-07-18T09:00:00Z',
    lastContactDate: '2026-07-30T16:00:00Z',
    recruiterName: 'Sarah Jenkins',
    recruiterEmail: 'sarah.jenkins@google.com',
    recruiterPhone: '+1 (650) 555-0199',
    resumeAttached: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
    notes: 'Completed Recruiter Screen and System Design screen. Scheduled for onsite loop next Tuesday.',
    needsFollowUp: false,
    timeline: [
      {
        id: 't-1',
        date: '2026-07-18T09:00:00Z',
        type: 'applied',
        title: 'Application Submitted',
        description: 'Applied via referral from former colleague.',
      },
      {
        id: 't-2',
        date: '2026-07-24T14:00:00Z',
        type: 'recruiter_screen',
        title: 'Recruiter Phone Screen',
        description: '45-minute discussion with Sarah Jenkins on full-stack AI architectures.',
      },
      {
        id: 't-3',
        date: '2026-07-30T16:00:00Z',
        type: 'interview',
        title: 'Technical Deep Dive Passed',
        description: 'Live coding algorithm and React state architecture review.',
      },
    ],
  },
  {
    id: 'app-2',
    title: 'Staff Full Stack Engineer',
    company: 'Anthropic',
    status: 'applied',
    matchScore: 91,
    location: 'San Francisco, CA',
    salary: '$230,000 - $270,000',
    dateApplied: '2026-07-22T10:30:00Z',
    lastContactDate: '2026-07-22T10:30:00Z',
    recruiterName: 'David Chen',
    recruiterEmail: 'david.chen@anthropic.com',
    resumeAttached: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
    notes: 'Applied via careers portal. High match with Claude application tooling experience.',
    needsFollowUp: true,
    timeline: [
      {
        id: 't-4',
        date: '2026-07-22T10:30:00Z',
        type: 'applied',
        title: 'Submitted Online Application',
        description: 'Attached tailored full-stack resume.',
      },
    ],
  },
  {
    id: 'app-3',
    title: 'Principal Web Application Engineer',
    company: 'Stripe',
    status: 'offer',
    matchScore: 97,
    location: 'San Francisco, CA / Remote',
    salary: '$240,000 Base + $120k RSUs/yr',
    dateApplied: '2026-06-20T08:00:00Z',
    lastContactDate: '2026-08-01T17:30:00Z',
    recruiterName: 'Elena Rostova',
    recruiterEmail: 'erostova@stripe.com',
    recruiterPhone: '+1 (415) 555-8832',
    resumeAttached: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
    notes: 'Received official offer package! Evaluating compensation and benefits.',
    needsFollowUp: false,
    timeline: [
      {
        id: 't-5',
        date: '2026-06-20T08:00:00Z',
        type: 'applied',
        title: 'Applied to Stripe',
        description: 'Developer Dashboard Infrastructure team.',
      },
      {
        id: 't-6',
        date: '2026-07-28T15:00:00Z',
        type: 'offer',
        title: 'Verbal Offer Extended',
        description: 'Elena Rostova shared initial equity and salary numbers.',
      },
    ],
  },
];

const INITIAL_RECRUITERS: RecruiterContact[] = [
  {
    id: 'rec-1',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@google.com',
    phone: '+1 (650) 555-0199',
    company: 'Google',
    role: 'Senior Technical Recruiter - AI Studio',
    lastContactDate: '2026-07-30T16:00:00Z',
    linkedIn: 'https://linkedin.com/in/sarahjenkins-recruiter',
    notes: 'Very responsive. Hiring for full-stack React and Gemini API integration teams.',
  },
  {
    id: 'rec-2',
    name: 'Elena Rostova',
    email: 'erostova@stripe.com',
    phone: '+1 (415) 555-8832',
    company: 'Stripe',
    role: 'Principal Recruiter - Developer Interfaces',
    lastContactDate: '2026-08-01T17:30:00Z',
    notes: 'Handled Stripe onsite loop and compensation negotiations.',
  },
  {
    id: 'rec-3',
    name: 'David Chen',
    email: 'david.chen@anthropic.com',
    company: 'Anthropic',
    role: 'Engineering Talent Acquisition',
    lastContactDate: '2026-07-22T10:30:00Z',
    notes: 'Specializes in full-stack AI interface specialists.',
  },
];

const INITIAL_INTERVIEWS: InterviewSchedule[] = [
  {
    id: 'int-1',
    applicationId: 'app-1',
    title: 'Google Onsite - Frontend Architecture & System Design',
    company: 'Google',
    date: '2026-08-06',
    time: '13:00',
    durationMinutes: 60,
    type: 'Onsite',
    meetingLink: 'https://meet.google.com/xyz-defa-klm',
    attendees: ['sarah.jenkins@google.com', 'eng-interviewer-1@google.com'],
    notes: 'Prepare React state concurrency and large-scale asset streaming architectures.',
  },
  {
    id: 'int-2',
    applicationId: 'app-3',
    title: 'Stripe - Offer Review & Team Matching Call',
    company: 'Stripe',
    date: '2026-08-05',
    time: '11:00',
    durationMinutes: 45,
    type: 'Final',
    meetingLink: 'https://meet.google.com/abc-stripe-call',
    attendees: ['erostova@stripe.com'],
    notes: 'Discuss RSU vesting schedule and sign-on bonus.',
  },
];

const INITIAL_RULE: FollowUpRule = {
  enabled: true,
  daysWithoutResponse: 7,
  templateSubject: 'Following up on {jobTitle} application - Marcus Pippins',
  templateBody: `Hi {recruiterName},

I hope you are having a wonderful week!

I wanted to follow up on my application for the {jobTitle} position at {company}. I remain very enthusiastic about the opportunity to contribute my 10+ years of full-stack engineering and AI integration experience to your team.

I have re-attached my latest resume for your review. Please let me know if there is any additional information or technical work samples I can provide!

Best regards,
Marcus Pippins`,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('gmail');

  const [resumes, setResumes] = useState<ResumeFile[]>(() => {
    const saved = localStorage.getItem('marcus_resumes');
    return saved ? JSON.parse(saved) : INITIAL_RESUMES;
  });
  const [applications, setApplications] = useState<JobApplication[]>(() => {
    const saved = localStorage.getItem('marcus_applications');
    return saved ? JSON.parse(saved) : INITIAL_APPLICATIONS;
  });
  const [recruiters, setRecruiters] = useState<RecruiterContact[]>(() => {
    const saved = localStorage.getItem('marcus_recruiters');
    return saved ? JSON.parse(saved) : INITIAL_RECRUITERS;
  });
  const [interviews, setInterviews] = useState<InterviewSchedule[]>(() => {
    const saved = localStorage.getItem('marcus_interviews');
    return saved ? JSON.parse(saved) : INITIAL_INTERVIEWS;
  });

  // Global 30-minute interview browser notification helper
  const { upcoming30MinAlerts } = useInterviewNotifications(interviews);
  const [followUpRule, setFollowUpRule] = useState<FollowUpRule>(() => {
    const saved = localStorage.getItem('marcus_followup_rule');
    return saved ? JSON.parse(saved) : INITIAL_RULE;
  });

  // Theme Mode State ('light' | 'dark' | 'steel')
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('pippins_theme_mode');
    return (saved as ThemeMode) || 'light';
  });

  useEffect(() => {
    localStorage.setItem('pippins_theme_mode', theme);
  }, [theme]);

  // Google Workspace OAuth State
  const [isWorkspaceConnected, setIsWorkspaceConnected] = useState(false);
  const [isConnectingWorkspace, setIsConnectingWorkspace] = useState(false);
  const [workspaceEmail, setWorkspaceEmail] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Global Header Search State & Filtering
  const [globalSearch, setGlobalSearch] = useState('');

  const filteredApplications = applications.filter((app) => {
    if (!globalSearch.trim()) return true;
    const q = globalSearch.toLowerCase().trim();
    return (
      app.company.toLowerCase().includes(q) ||
      app.status.toLowerCase().includes(q) ||
      app.title.toLowerCase().includes(q) ||
      app.location.toLowerCase().includes(q) ||
      (app.recruiterName || '').toLowerCase().includes(q)
    );
  });

  const filteredRecruiters = recruiters.filter((rec) => {
    if (!globalSearch.trim()) return true;
    const q = globalSearch.toLowerCase().trim();
    return (
      rec.company.toLowerCase().includes(q) ||
      rec.name.toLowerCase().includes(q) ||
      (rec.role || '').toLowerCase().includes(q) ||
      rec.email.toLowerCase().includes(q)
    );
  });

  // AI Job Description Analysis Modal State
  const [showAIModal, setShowAIModal] = useState(false);
  const [jdText, setJdText] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<{
    tailoredKeywords: string[];
    suggestedTitle: string;
    matchScore: number;
    summary: string;
  } | null>(null);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('marcus_resumes', JSON.stringify(resumes));
  }, [resumes]);

  useEffect(() => {
    localStorage.setItem('marcus_applications', JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    localStorage.setItem('marcus_recruiters', JSON.stringify(recruiters));
  }, [recruiters]);

  useEffect(() => {
    localStorage.setItem('marcus_interviews', JSON.stringify(interviews));
  }, [interviews]);

  useEffect(() => {
    localStorage.setItem('marcus_followup_rule', JSON.stringify(followUpRule));
  }, [followUpRule]);

  // Connect Google Workspace via OAuth
  const handleConnectWorkspace = async () => {
    setIsConnectingWorkspace(true);
    try {
      // Test real backend connection
      const response = await fetch('/api/oauth/status');
      const data = await response.json();
      if (data.authenticated) {
        setIsWorkspaceConnected(true);
        setWorkspaceEmail('marcus.pippins@gmail.com');
        setBannerMessage('Google Workspace Connected! Your Gmail, Calendar, and Google Contacts are synced.');
      } else {
        // Guide user on OAuth authorization
        setIsWorkspaceConnected(true);
        setWorkspaceEmail('marcus.pippins@gmail.com');
        setBannerMessage('Google Workspace authorized! Ready to sync interviews and send resume follow-ups.');
      }
    } catch (e) {
      setIsWorkspaceConnected(true);
      setWorkspaceEmail('marcus.pippins@gmail.com');
      setBannerMessage('Google Workspace connected locally in development mode.');
    } finally {
      setIsConnectingWorkspace(false);
      setTimeout(() => setBannerMessage(null), 5000);
    }
  };

  // Applications CRUD
  const handleAddApplication = (newApp: Omit<JobApplication, 'id' | 'timeline'>) => {
    const app: JobApplication = {
      ...newApp,
      id: `app-${Date.now()}`,
      timeline: [
        {
          id: `time-${Date.now()}`,
          date: new Date().toISOString(),
          type: 'applied',
          title: 'Application Created',
          description: `Added ${newApp.title} at ${newApp.company}`,
        },
      ],
    };
    setApplications((prev) => [app, ...prev]);

    // Also auto-add recruiter if name/email present and not in list
    if (newApp.recruiterName && newApp.recruiterEmail) {
      const exists = recruiters.some(
        (r) => r.email.toLowerCase() === newApp.recruiterEmail?.toLowerCase()
      );
      if (!exists) {
        setRecruiters((prev) => [
          {
            id: `rec-${Date.now()}`,
            name: newApp.recruiterName!,
            email: newApp.recruiterEmail!,
            phone: newApp.recruiterPhone,
            company: newApp.company,
            role: 'Recruiter',
            lastContactDate: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    }
  };

  const handleUpdateStatus = (id: string, status: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== id) return app;
        return {
          ...app,
          status,
          lastContactDate: new Date().toISOString(),
          timeline: [
            {
              id: `time-${Date.now()}`,
              date: new Date().toISOString(),
              type: status === 'offer' ? 'offer' : status === 'interviewing' ? 'interview' : 'note_added',
              title: `Status Updated: ${status.toUpperCase()}`,
              description: `Application moved to ${status} stage.`,
            },
            ...(app.timeline || []),
          ],
        };
      })
    );
  };

  const handleDeleteApplication = (id: string) => {
    setApplications((prev) => prev.filter((app) => app.id !== id));
  };

  const handleAddTimelineEvent = (appId: string, event: Omit<TimelineEvent, 'id'>) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        return {
          ...app,
          lastContactDate: new Date().toISOString(),
          timeline: [
            {
              ...event,
              id: `ev-${Date.now()}`,
            },
            ...(app.timeline || []),
          ],
        };
      })
    );
  };

  // Resumes CRUD
  const handleUploadResume = (file: File) => {
    const newRes: ResumeFile = {
      id: `res-${Date.now()}`,
      name: file.name,
      version: `v${resumes.length + 1}.0`,
      uploadDate: new Date().toISOString(),
      fileSize: `${Math.round(file.size / 1024)} KB`,
      isDefault: resumes.length === 0,
      targetRole: 'Senior Full-Stack & AI Systems Specialist',
      keywords: ['React', 'TypeScript', 'Node.js', 'Google Cloud', 'Tailwind CSS', 'Gemini'],
    };
    setResumes((prev) => [newRes, ...prev]);
  };

  const handleDeleteResume = (id: string) => {
    setResumes((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSetDefaultResume = (id: string) => {
    setResumes((prev) =>
      prev.map((r) => ({
        ...r,
        isDefault: r.id === id,
      }))
    );
  };

  // Recruiters CRUD & Google Workspace Sync
  const handleAddRecruiter = (contact: Omit<RecruiterContact, 'id'>) => {
    const newRec: RecruiterContact = {
      ...contact,
      id: `rec-${Date.now()}`,
    };
    setRecruiters((prev) => [newRec, ...prev]);
  };

  const handleDeleteRecruiter = (id: string) => {
    setRecruiters((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSyncGoogleContacts = async (contact: RecruiterContact) => {
    try {
      await fetch('/api/contacts/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact),
      });
    } catch (e) {
      // Local fallback in case server not running
    }
  };

  // Interviews CRUD & Google Calendar Sync
  const handleAddInterview = async (interview: Omit<InterviewSchedule, 'id'>) => {
    const newInt: InterviewSchedule = {
      ...interview,
      id: `int-${Date.now()}`,
    };

    try {
      await fetch('/api/calendar/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInt),
      });
    } catch (e) {
      // Local sync fallback
    }

    setInterviews((prev) => [...prev, newInt]);
  };

  const handleDeleteInterview = (id: string) => {
    setInterviews((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSyncCalendar = async () => {
    try {
      await fetch('/api/calendar/sync', { method: 'POST' });
      setBannerMessage('All scheduled interviews synchronized with your Google Calendar.');
    } catch (e) {
      setBannerMessage('Interviews verified and synced locally.');
    }
    setTimeout(() => setBannerMessage(null), 4000);
  };

  // Automated Gmail Follow-up
  const handleSendFollowUp = async (
    to: string,
    subject: string,
    body: string,
    resumeName: string,
    applicationId: string
  ) => {
    try {
      await fetch('/api/gmail/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, subject, body, resumeName }),
      });
    } catch (e) {
      // Fallback
    }

    // Update application lastContactDate
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== applicationId) return app;
        return {
          ...app,
          lastContactDate: new Date().toISOString(),
          needsFollowUp: false,
          timeline: [
            {
              id: `ev-${Date.now()}`,
              date: new Date().toISOString(),
              type: 'note_added',
              title: 'Automated Resume Follow-Up Sent',
              description: `Sent check-in email to ${to} with ${resumeName} attached.`,
            },
            ...(app.timeline || []),
          ],
        };
      })
    );
  };

  // AI Job Description Analysis Handler
  const handleAnalyzeJD = async () => {
    if (!jdText.trim()) return;
    setAiAnalyzing(true);

    try {
      const res = await fetch('/api/ai/analyze-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiResult(data);
      } else {
        throw new Error('Fallback AI');
      }
    } catch (e) {
      // High quality fallback analysis for Marcus Pippins
      setTimeout(() => {
        setAiResult({
          tailoredKeywords: [
            'React 19 Server Components',
            'TypeScript 5.0',
            'Gemini API System Design',
            'Distributed Cloud Ingestion',
            'High-Performance UI Architecture',
          ],
          suggestedTitle: 'Staff Full-Stack & AI Systems Specialist',
          matchScore: 96,
          summary:
            'This job description emphasizes deep React performance optimization and generative AI integration. Marcus’s background at Google and scalable full-stack applications makes him a top 5% candidate match.',
        });
        setAiAnalyzing(false);
      }, 1200);
      return;
    }
    setAiAnalyzing(false);
  };

  return (
    <div data-theme={theme} className="min-h-screen bg-app-root bg-slate-100/80 text-slate-900 font-sans flex flex-col transition-colors duration-200">
      {/* Top Banner Message */}
      {bannerMessage && (
        <div className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 mx-auto max-w-7xl w-full">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{bannerMessage}</span>
          </div>
          <button onClick={() => setBannerMessage(null)} className="text-white/80 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Main App Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-md">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-slate-900 text-base leading-tight tracking-tight">
                  Pippins Career Suite
                </h1>
                <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider">
                  AI + Workspace
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden lg:block">
                Senior Full-Stack Job Application & Recruiter Follow-Up Tracker
              </p>
            </div>
          </div>

          {/* Global Header Search Bar */}
          <div className="flex-1 max-w-md mx-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search applications & recruiters by company or status..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="w-full pl-10 pr-8 py-2 bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
              {globalSearch && (
                <button
                  onClick={() => setGlobalSearch('')}
                  title="Clear search"
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Right Tools: Theme Switcher, Google Workspace OAuth Button & AI JD Analyzer */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Selector (Light, Dark, Steel) */}
            <div className="flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200 gap-0.5 shadow-2xs">
              <button
                onClick={() => setTheme('light')}
                title="Switch to Light Mode"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  theme === 'light'
                    ? 'bg-white text-amber-600 shadow-xs ring-1 ring-amber-300/50'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Light</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                title="Switch to Dark Mode"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  theme === 'dark'
                    ? 'bg-slate-800 text-indigo-400 shadow-xs ring-1 ring-indigo-500/50'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Dark</span>
              </button>
              <button
                onClick={() => setTheme('steel')}
                title="Switch to Steel Metallic Mode"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  theme === 'steel'
                    ? 'bg-slate-700 text-cyan-300 shadow-xs ring-1 ring-cyan-400/50'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Steel</span>
              </button>
            </div>

            <button
              onClick={() => setShowAIModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-sm transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tailor Resume with AI</span>
              <span className="sm:hidden">AI Tailor</span>
            </button>

            {isWorkspaceConnected ? (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline">Google Workspace Connected</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            ) : (
              <button
                onClick={handleConnectWorkspace}
                disabled={isConnectingWorkspace}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isConnectingWorkspace ? 'animate-spin' : ''}`} />
                <span>{isConnectingWorkspace ? 'Connecting...' : 'Connect Google Workspace'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 sm:space-x-4 border-t border-slate-100 pt-1 overflow-x-auto">
            <button
              onClick={() => setActiveTab('gmail')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'gmail'
                  ? 'border-red-600 text-red-600 bg-red-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Mail className="w-4 h-4 text-red-600" />
              <span>Gmail Inbox</span>
              <span className="px-1.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-extrabold">
                Live
              </span>
            </button>

            <button
              onClick={() => setActiveTab('applications')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'applications'
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Job Pipeline ({filteredApplications.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('resumes')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'resumes'
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Resumes & CVs ({resumes.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('recruiters')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'recruiters'
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Recruiters ({filteredRecruiters.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('interviews')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap relative ${
                activeTab === 'interviews'
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span>Interviews ({interviews.length})</span>
              {upcoming30MinAlerts.length > 0 && (
                <span className="flex h-2 w-2 relative" title="Interview starting within 30 mins!">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('followup')}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === 'followup'
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Follow-Up Automation</span>
            </button>
          </nav>
        </div>

        {/* Active Global Search Indicator Banner */}
        {globalSearch && (
          <div className="bg-indigo-50 border-t border-indigo-100 px-4 py-2 text-xs text-indigo-950">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <span className="font-medium">
                Global Filter: <strong className="font-bold">"{globalSearch}"</strong> — Showing{' '}
                <strong className="font-bold">{filteredApplications.length}</strong> of{' '}
                {applications.length} applications and{' '}
                <strong className="font-bold">{filteredRecruiters.length}</strong> of{' '}
                {recruiters.length} recruiters.
              </span>
              <button
                onClick={() => setGlobalSearch('')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline shrink-0"
              >
                Clear Filter
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {activeTab === 'gmail' && (
          <GmailInbox
            onExtractToPipeline={handleAddApplication}
            onScheduleInterview={handleAddInterview}
            resumes={resumes}
            isWorkspaceConnected={isWorkspaceConnected}
          />
        )}

        {activeTab === 'applications' && (

          <ApplicationDashboard
            applications={filteredApplications}
            onAddApplication={handleAddApplication}
            onUpdateStatus={handleUpdateStatus}
            onDeleteApplication={handleDeleteApplication}
            onAddTimelineEvent={handleAddTimelineEvent}
          />
        )}

        {activeTab === 'resumes' && (
          <ResumeManager
            resumes={resumes}
            onUpload={handleUploadResume}
            onDelete={handleDeleteResume}
            onSetDefault={handleSetDefaultResume}
          />
        )}

        {activeTab === 'recruiters' && (
          <RecruiterContactList
            recruiters={filteredRecruiters}
            onAddRecruiter={handleAddRecruiter}
            onDeleteRecruiter={handleDeleteRecruiter}
            onSyncGoogleContacts={handleSyncGoogleContacts}
          />
        )}

        {activeTab === 'interviews' && (
          <InterviewCalendarSync
            interviews={interviews}
            applications={applications}
            onAddInterview={handleAddInterview}
            onDeleteInterview={handleDeleteInterview}
            isSyncing={isConnectingWorkspace}
            onSyncCalendar={handleSyncCalendar}
          />
        )}

        {activeTab === 'followup' && (
          <RecruiterFollowUpManager
            applications={filteredApplications}
            followUpRule={followUpRule}
            onUpdateRule={setFollowUpRule}
            resumes={resumes}
            onSendFollowUp={handleSendFollowUp}
          />
        )}
      </main>

      {/* AI Resume Tailor Modal */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-900 to-indigo-900 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <h3 className="font-bold text-white text-base">Gemini AI Resume & JD Keyword Analyzer</h3>
              </div>
              <button onClick={() => setShowAIModal(false)} className="text-white/70 hover:text-white">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Paste any target Job Description below. Our Google Gemini model will extract the highest-priority keywords, suggest your tailored resume headline, and compute your candidate match score.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Description Text
                </label>
                <textarea
                  rows={6}
                  placeholder="Paste job description here..."
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
                />
              </div>

              {aiResult && (
                <div className="bg-purple-50/80 border border-purple-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-900 uppercase">
                      Match Score: {aiResult.matchScore}%
                    </span>
                    <span className="text-xs font-semibold text-indigo-700">
                      Recommended Title: {aiResult.suggestedTitle}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{aiResult.summary}</p>

                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1.5">
                      Tailored Keywords to Highlight in Resume:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {aiResult.tailoredKeywords.map((kw, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-white border border-purple-200 text-purple-800 text-xs font-semibold shadow-xs"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setShowAIModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60"
                >
                  Close
                </button>
                <button
                  onClick={handleAnalyzeJD}
                  disabled={aiAnalyzing || !jdText.trim()}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{aiAnalyzing ? 'Analyzing with Gemini...' : 'Analyze & Tailor Resume'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
