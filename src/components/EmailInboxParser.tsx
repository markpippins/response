import React, { useState } from 'react';
import {
  Mail,
  Sparkles,
  Send,
  UserPlus,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  RefreshCw,
  ChevronRight,
  Filter,
  Search,
  ExternalLink,
  Phone,
  Building2,
  Award,
} from 'lucide-react';
import {
  ParsedEmailResult,
  JobCriteria,
  ResumeFile,
  RecruiterContact,
  JobApplication,
} from '../types';

interface EmailInboxParserProps {
  emails: ParsedEmailResult[];
  criteria: JobCriteria;
  resumes: ResumeFile[];
  onAddRecruiter: (contact: Omit<RecruiterContact, 'id'>) => void;
  onAddApplication: (app: Omit<JobApplication, 'id' | 'timeline'>) => void;
  onSendEmailResponse: (to: string, subject: string, body: string, resumeName: string, recruiterName?: string, company?: string) => Promise<void>;
  onTriggerGeminiParse: (emailId: string) => Promise<void>;
  isParsingAll: boolean;
  onParseAllInbox: () => Promise<void>;
}

export const EmailInboxParser: React.FC<EmailInboxParserProps> = ({
  emails,
  criteria,
  resumes,
  onAddRecruiter,
  onAddApplication,
  onSendEmailResponse,
  onTriggerGeminiParse,
  isParsingAll,
  onParseAllInbox,
}) => {
  const [selectedEmail, setSelectedEmail] = useState<ParsedEmailResult>(emails[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterJobOnly, setFilterJobOnly] = useState(true);
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [selectedResumeId, setSelectedResumeId] = useState<string>(
    resumes.find((r) => r.isDefault)?.id || resumes[0]?.id || ''
  );
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'info'; message: string } | null>(null);

  const filteredEmails = emails.filter((email) => {
    if (filterJobOnly && !email.isJobRelated) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        email.subject.toLowerCase().includes(query) ||
        email.from.toLowerCase().includes(query) ||
        email.snippet.toLowerCase().includes(query) ||
        (email.parsedData.company || '').toLowerCase().includes(query)
      );
    }
    return true;
  });

  const triggerFeedback = (message: string) => {
    setActionFeedback({ type: 'success', message });
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleOpenReplyModal = async (email: ParsedEmailResult) => {
    setSelectedEmail(email);
    setShowReplyModal(true);
    setIsGeneratingReply(true);

    try {
      const response = await fetch('/api/gemini/generate-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          resumeSummary: resumes.find((r) => r.id === selectedResumeId)?.summary || resumes[0]?.summary,
        }),
      });
      const result = await response.json();
      if (result.success && result.data) {
        setReplySubject(result.data.subject || `Re: ${email.subject}`);
        setReplyBody(
          result.data.body ||
            `Hi ${email.parsedData.recruiterName || 'Recruiter'},\n\nThank you for reaching out regarding the ${
              email.parsedData.jobTitle || 'opportunity'
            } position at ${
              email.parsedData.company || 'your team'
            }.\n\nI am very interested and have attached my latest resume. I would welcome a brief introductory call this week.\n\nBest regards,\nMarcus Pippins`
        );
      }
    } catch (err) {
      setReplySubject(`Re: ${email.subject}`);
      setReplyBody(
        `Hi ${email.parsedData.recruiterName || 'Recruiter'},\n\nThank you for sharing this opportunity. I have attached my latest resume for your review and look forward to connecting.\n\nBest regards,\nMarcus Pippins`
      );
    } finally {
      setIsGeneratingReply(false);
    }
  };

  const handleSendResponse = async () => {
    if (!selectedEmail) return;
    setIsSending(true);
    const resumeObj = resumes.find((r) => r.id === selectedResumeId) || resumes[0];
    const toEmail =
      selectedEmail.parsedData.recruiterEmail ||
      selectedEmail.from.match(/<([^>]+)>/)?.[1] ||
      selectedEmail.from;

    await onSendEmailResponse(
      toEmail,
      replySubject,
      replyBody,
      resumeObj?.name || 'Marcus_Pippins_Resume.pdf',
      selectedEmail.parsedData.recruiterName,
      selectedEmail.parsedData.company
    );

    setIsSending(false);
    setShowReplyModal(false);
    triggerFeedback(`Email reply sent to ${toEmail} with resume attachment (${resumeObj?.name})`);
  };

  const handleSaveContact = (email: ParsedEmailResult) => {
    onAddRecruiter({
      name: email.parsedData.recruiterName || email.from.replace(/<.*>/, '').trim() || 'Recruiter Contact',
      email: email.parsedData.recruiterEmail || email.from.match(/<([^>]+)>/)?.[1] || email.from,
      phone: email.parsedData.recruiterPhone || '',
      company: email.parsedData.company || 'Unknown Company',
      role: `Recruiter - ${email.parsedData.jobTitle || 'Talent Acquisition'}`,
      lastContactDate: new Date().toISOString(),
      notes: `Extracted via Gemini AI from email subject: "${email.subject}"`,
    });
    triggerFeedback(`Added recruiter ${email.parsedData.recruiterName || 'contact'} to Recruiter Contacts & Google Contacts`);
  };

  const handleSaveApplication = (email: ParsedEmailResult) => {
    onAddApplication({
      title: email.parsedData.jobTitle || 'Software Engineer',
      company: email.parsedData.company || 'Tech Company',
      status: email.parsedData.statusGuess || 'saved',
      matchScore: email.matchScore || 85,
      location: criteria.locations[0] || 'San Francisco, CA',
      salary: email.parsedData.salary || criteria.minSalary,
      dateApplied: new Date().toISOString(),
      lastContactDate: new Date().toISOString(),
      recruiterName: email.parsedData.recruiterName,
      recruiterEmail: email.parsedData.recruiterEmail,
      recruiterPhone: email.parsedData.recruiterPhone,
      resumeAttached: resumes.find((r) => r.isDefault)?.name || resumes[0]?.name,
      notes: `Parsed from Gmail email: "${email.subject}". Match reason: ${email.matchReason || 'Matches target role.'}`,
      needsFollowUp: true,
      sourceEmailId: email.id,
    });
    triggerFeedback(`Saved "${email.parsedData.jobTitle}" at ${email.parsedData.company} to your Application Dashboard`);
  };

  return (
    <div className="space-y-6">
      {/* Action feedback alert */}
      {actionFeedback && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-sm font-medium">{actionFeedback.message}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="text-xs font-semibold text-emerald-700 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search recruiter emails or job titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <button
            onClick={() => setFilterJobOnly(!filterJobOnly)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              filterJobOnly
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                : 'bg-slate-100 border-slate-300 text-slate-600'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{filterJobOnly ? 'Job & Recruiter Emails Only' : 'All Inbox Emails'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={onParseAllInbox}
            disabled={isParsingAll}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-bold shadow-md transition disabled:opacity-60"
          >
            <Sparkles className={`w-4 h-4 ${isParsingAll ? 'animate-spin' : ''}`} />
            <span>{isParsingAll ? 'Gemini AI Scanning Inbox...' : 'Scan Inbox with Gemini AI'}</span>
          </button>
        </div>
      </div>

      {/* Two Column Email Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inbox List */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col max-h-[720px]">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Gmail Inbox Messages ({filteredEmails.length})
            </span>
            <span className="text-[11px] text-slate-500 font-medium">Sorted by Date</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredEmails.map((email) => {
              const isSelected = selectedEmail?.id === email.id;
              const matchScore = email.matchScore || 0;
              const isHighMatch = matchScore >= 90;

              return (
                <div
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  className={`p-4 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-indigo-50/80 border-l-4 border-l-indigo-600'
                      : 'hover:bg-slate-50 border-l-4 border-l-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-bold text-xs text-slate-900 truncate max-w-[210px]">
                      {email.from.replace(/<.*>/, '').trim()}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {new Date(email.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-800 truncate mb-1.5">{email.subject}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-2">
                    {email.snippet}
                  </p>

                  <div className="flex items-center justify-between">
                    {email.isJobRelated ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isHighMatch
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{matchScore}% Match</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                        General Email
                      </span>
                    )}

                    {email.parsedData?.jobTitle && (
                      <span className="text-[10px] font-medium text-slate-600 truncate max-w-[130px]">
                        {email.parsedData.company}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredEmails.length === 0 && (
              <div className="text-center py-12 text-slate-400 p-6">
                <Mail className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-xs">No emails found matching your filter.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Email Detail & Recruiter Parser Panel */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col min-h-[580px]">
          {selectedEmail ? (
            <div className="flex flex-col h-full justify-between">
              {/* Header Info */}
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                      Subject
                    </span>
                    <h3 className="font-bold text-slate-900 text-lg leading-snug">
                      {selectedEmail.subject}
                    </h3>
                  </div>

                  {selectedEmail.isJobRelated && (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-sm flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                        <span>{selectedEmail.matchScore}% Criteria Match</span>
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{selectedEmail.from}</span>
                  </div>
                  <span>{new Date(selectedEmail.date).toLocaleString()}</span>
                </div>
              </div>

              {/* Parsed AI Insights Banner */}
              {selectedEmail.isJobRelated && selectedEmail.parsedData && (
                <div className="p-5 bg-gradient-to-r from-indigo-50/80 via-blue-50/60 to-cyan-50/40 border-b border-indigo-100">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                        Gemini Extracted Recruiter & Job Profile
                      </span>
                    </div>
                    <span className="text-[11px] text-indigo-700 font-medium">
                      Matched against your target rules
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                    <div className="bg-white/90 p-3 rounded-xl border border-indigo-100 shadow-sm">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Role & Company</span>
                      </div>
                      <p className="font-bold text-slate-900 text-xs">
                        {selectedEmail.parsedData.jobTitle || 'Role Not Specified'}
                      </p>
                      <p className="text-xs text-indigo-700 font-semibold">
                        {selectedEmail.parsedData.company || 'Company Not Specified'}
                      </p>
                      {selectedEmail.parsedData.salary && (
                        <p className="text-[11px] text-slate-600 mt-1 font-medium">
                          Comp: {selectedEmail.parsedData.salary}
                        </p>
                      )}
                    </div>

                    <div className="bg-white/90 p-3 rounded-xl border border-indigo-100 shadow-sm">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <UserPlus className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Recruiter Contact Details</span>
                      </div>
                      <p className="font-bold text-slate-900 text-xs">
                        {selectedEmail.parsedData.recruiterName || 'Name Not Extracted'}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {selectedEmail.parsedData.recruiterEmail || 'No Email Extracted'}
                      </p>
                      {selectedEmail.parsedData.recruiterPhone && (
                        <p className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {selectedEmail.parsedData.recruiterPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  {selectedEmail.matchReason && (
                    <p className="text-xs text-indigo-900 bg-white/70 p-2.5 rounded-lg border border-indigo-100 mb-3">
                      <strong>Why this matched:</strong> {selectedEmail.matchReason}
                    </p>
                  )}

                  {/* Criteria tags */}
                  {selectedEmail.parsedData.criteriaMatched?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedEmail.parsedData.criteriaMatched.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-indigo-100/80 text-indigo-800 text-[10px] font-bold"
                        >
                          ✓ {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Full Email Body */}
              <div className="p-6 overflow-y-auto flex-1 max-h-80">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Original Email Text
                </p>
                <div className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-sans">
                  {selectedEmail.fullText || selectedEmail.snippet}
                </div>
              </div>

              {/* Action Buttons Toolbar */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSaveContact(selectedEmail)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Save to Recruiter Contacts</span>
                  </button>

                  <button
                    onClick={() => handleSaveApplication(selectedEmail)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-blue-400" />
                    <span>Save Job to Tracker</span>
                  </button>
                </div>

                <button
                  onClick={() => handleOpenReplyModal(selectedEmail)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-bold shadow-md transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Reply with Resume Attached</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full p-12 text-center text-slate-400">
              <p className="text-sm">Select an email message to analyze and reply.</p>
            </div>
          )}
        </div>
      </div>

      {/* Reply with Resume Modal */}
      {showReplyModal && selectedEmail && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-white text-base">
                  AI Draft Reply to {selectedEmail.parsedData.recruiterName || 'Recruiter'}
                </h3>
              </div>
              <button
                onClick={() => setShowReplyModal(false)}
                className="text-slate-400 hover:text-white transition"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-indigo-900">
                  Recipient: {selectedEmail.parsedData.recruiterEmail || selectedEmail.from}
                </span>
                <span className="text-indigo-700 font-medium">
                  {selectedEmail.parsedData.company}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Message Body (Generated by Gemini AI)
                  </label>
                  {isGeneratingReply && (
                    <span className="text-[11px] text-indigo-600 font-semibold animate-pulse">
                      Generating tailored response...
                    </span>
                  )}
                </div>
                <textarea
                  rows={8}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  className="w-full p-3.5 border border-slate-300 rounded-xl text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500 outline-none font-sans"
                />
              </div>

              {/* Resume Attachment selector */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Attach Resume Document:
                </label>
                <div className="flex flex-wrap gap-2">
                  {resumes.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => setSelectedResumeId(res.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition ${
                        selectedResumeId === res.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <FileText className="w-4 h-4" />
                      <span>{res.name}</span>
                      {res.isDefault && (
                        <span className="text-[10px] bg-white/20 px-1 rounded">Default</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowReplyModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60"
              >
                Cancel
              </button>
              <button
                onClick={handleSendResponse}
                disabled={isSending || isGeneratingReply}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSending
                    ? 'Sending Response...'
                    : `Send Reply with ${resumes.find((r) => r.id === selectedResumeId)?.name || 'Resume'} Attached`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
