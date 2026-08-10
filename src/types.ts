export type ApplicationStatus = 'saved' | 'applied' | 'interviewing' | 'offer' | 'rejected';

export interface TimelineEvent {
  id: string;
  date: string; // ISO string
  type: 'email_received' | 'email_sent' | 'status_change' | 'interview_scheduled' | 'note_added' | 'applied' | 'recruiter_screen' | 'interview' | 'offer';
  title: string;
  description: string;
}

export interface JobApplication {
  id: string;
  title: string;
  company: string;
  status: ApplicationStatus;
  matchScore: number; // 0 to 100
  location: string;
  salary?: string;
  dateApplied: string; // ISO string
  lastContactDate: string; // ISO string
  recruiterName?: string;
  recruiterEmail?: string;
  recruiterPhone?: string;
  resumeAttached?: string; // name of resume file
  notes?: string;
  timeline: TimelineEvent[];
  sourceEmailId?: string;
  needsFollowUp?: boolean;
}

export interface RecruiterContact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company: string;
  role?: string;
  lastContactDate: string;
  googleContactId?: string;
  notes?: string;
  linkedIn?: string;
}

export interface InterviewSchedule {
  id: string;
  title: string;
  company: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  durationMinutes: number;
  type: 'Recruiter Call' | 'Phone Screen' | 'Technical' | 'System Design' | 'Onsite' | 'Final';
  attendees: string[]; // email list
  calendarEventId?: string;
  meetingLink?: string;
  notes?: string;
  applicationId?: string;
}

export interface ParsedEmailResult {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  fullText: string;
  isJobRelated: boolean;
  matchScore: number;
  matchReason?: string;
  parsedData: {
    jobTitle?: string;
    company?: string;
    recruiterName?: string;
    recruiterEmail?: string;
    recruiterPhone?: string;
    salary?: string;
    criteriaMatched: string[];
    proposedInterviewDates: string[];
    statusGuess?: ApplicationStatus;
    keyRequirements: string[];
  };
}

export interface JobCriteria {
  targetRoles: string[];
  keywords: string[];
  minSalary: string;
  locations: string[];
  remoteOnly: boolean;
  excludeKeywords: string[];
}

export interface ResumeFile {
  id: string;
  name: string;
  size?: string;
  fileSize?: string;
  version?: string;
  uploadDate: string;
  isDefault: boolean;
  summary?: string;
  textContent?: string;
  targetRole?: string;
  keywords?: string[];
}

export interface FollowUpRule {
  enabled: boolean;
  daysWithoutResponse: number;
  templateSubject: string;
  templateBody: string;
}

export interface GoogleWorkspaceStatus {
  isSignedIn: boolean;
  userEmail?: string;
  userName?: string;
  userPhoto?: string;
  hasGmailAccess: boolean;
  hasContactsAccess: boolean;
  hasCalendarAccess: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'steel';

export interface GmailMessage {
  id: string;
  threadId?: string;
  from: string;
  senderName?: string;
  senderEmail?: string;
  to: string;
  subject: string;
  snippet: string;
  body: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
  isImportant?: boolean;
  folder: 'inbox' | 'starred' | 'sent' | 'drafts' | 'recruiters' | 'trash' | 'archive';
  labels: string[];
  avatarUrl?: string;
  hasAttachments?: boolean;
  attachmentName?: string;
  jobMatchScore?: number;
  jobCompany?: string;
  jobRole?: string;
  suggestedAction?: 'reply' | 'schedule' | 'extract' | 'accept_offer';
}
