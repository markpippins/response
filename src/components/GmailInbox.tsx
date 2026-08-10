import React, { useState, useEffect } from 'react';
import {
  Inbox,
  Star,
  Clock,
  Send,
  FileText,
  Trash2,
  Tag,
  Search,
  RefreshCw,
  Plus,
  CheckSquare,
  Square,
  Mail,
  MailOpen,
  ArrowLeft,
  Paperclip,
  Sparkles,
  Briefcase,
  Calendar,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  MoreVertical,
  X,
  UserCheck,
  CornerUpLeft,
} from 'lucide-react';
import { GmailMessage, JobApplication, InterviewSchedule, ResumeFile } from '../types';

interface GmailInboxProps {
  onExtractToPipeline?: (app: Partial<JobApplication>) => void;
  onScheduleInterview?: (interview: Partial<InterviewSchedule>) => void;
  resumes?: ResumeFile[];
  isWorkspaceConnected?: boolean;
}

export const GmailInbox: React.FC<GmailInboxProps> = ({
  onExtractToPipeline,
  onScheduleInterview,
  resumes = [],
  isWorkspaceConnected = true,
}) => {
  const [messages, setMessages] = useState<GmailMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFolder, setSelectedFolder] = useState<string>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMessage, setActiveMessage] = useState<GmailMessage | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'recruiters' | 'starred'>('all');

  // Inline reply & compose states
  const [replyText, setReplyText] = useState('');
  const [isGeneratingAiReply, setIsGeneratingAiReply] = useState(false);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Compose Modal State
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [selectedResumeForCompose, setSelectedResumeForCompose] = useState(resumes[0]?.name || '');
  const [isSendingCompose, setIsSendingCompose] = useState(false);

  // Fetch messages from backend Gmail API
  const fetchMessages = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/workspace/gmail/inbox');
      const data = await res.json();
      if (data.success && data.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error('Failed to fetch Gmail inbox:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // Filter messages based on folder, search query & active filter pills
  const filteredMessages = messages.filter((msg) => {
    // Folder filter
    if (selectedFolder === 'starred' && !msg.isStarred) return false;
    if (selectedFolder === 'sent' && msg.folder !== 'sent') return false;
    if (selectedFolder === 'drafts' && msg.folder !== 'drafts') return false;
    if (selectedFolder === 'trash' && msg.folder !== 'trash') return false;
    if (selectedFolder === 'recruiters' && !msg.jobCompany && !msg.labels.includes('RECRUITER')) return false;

    // Filter type pill
    if (filterType === 'unread' && msg.isRead) return false;
    if (filterType === 'starred' && !msg.isStarred) return false;
    if (filterType === 'recruiters' && !msg.jobCompany && !msg.labels.includes('RECRUITER')) return false;

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchSubject = msg.subject.toLowerCase().includes(q);
      const matchFrom = msg.from.toLowerCase().includes(q);
      const matchSnippet = msg.snippet.toLowerCase().includes(q);
      const matchCompany = msg.jobCompany?.toLowerCase().includes(q);
      const matchRole = msg.jobRole?.toLowerCase().includes(q);
      return matchSubject || matchFrom || matchSnippet || matchCompany || matchRole;
    }

    return true;
  });

  const unreadCount = messages.filter((m) => !m.isRead && m.folder === 'inbox').length;
  const starredCount = messages.filter((m) => m.isStarred).length;
  const recruiterCount = messages.filter((m) => m.jobCompany || m.labels.includes('RECRUITER')).length;

  // Toggle star
  const handleToggleStar = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isStarred: !m.isStarred } : m))
    );
    if (activeMessage?.id === id) {
      setActiveMessage((prev) => (prev ? { ...prev, isStarred: !prev.isStarred } : null));
    }
  };

  // Toggle mark read/unread
  const handleToggleRead = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isRead: !m.isRead } : m))
    );
  };

  // Delete message to trash
  const handleDeleteMessage = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (activeMessage?.id === id) {
      setActiveMessage(null);
    }
    setFeedback('Message moved to Trash');
    setTimeout(() => setFeedback(null), 3000);
  };

  // Select message row
  const handleSelectMessage = (msg: GmailMessage) => {
    setActiveMessage(msg);
    // Mark as read when opened
    if (!msg.isRead) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, isRead: true } : m))
      );
    }
  };

  // Select all / batch
  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredMessages.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredMessages.map((m) => m.id));
    }
  };

  const handleToggleSelectRow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // AI Auto-Draft Reply using Gemini API
  const handleGenerateAiReply = async () => {
    if (!activeMessage) return;
    setIsGeneratingAiReply(true);
    try {
      const res = await fetch('/api/gemini/generate-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: {
            from: activeMessage.from,
            subject: activeMessage.subject,
            fullText: activeMessage.body,
            snippet: activeMessage.snippet,
          },
          resumeSummary: 'Senior Full-Stack & AI Systems Engineer with 8+ years expertise in React, TypeScript, Node.js, Express, and LLM Orchestration.',
          customNotes: 'Confirmed availability for Thursday or Friday afternoon.',
          tone: 'Polished, enthusiastic, and concise',
        }),
      });

      const data = await res.json();
      if (data.success && data.data?.body) {
        setReplyText(data.data.body);
        setFeedback('✨ Gemini AI auto-drafted a candidate response!');
      } else {
        setReplyText(`Hi ${activeMessage.senderName || 'there'},\n\nThank you for reaching out regarding this opportunity! I would love to connect for a discussion.\n\nBest regards,\nMarcus Pippins`);
      }
    } catch (err) {
      console.error('Failed to generate AI reply:', err);
      setReplyText(`Hi ${activeMessage?.senderName || 'there'},\n\nThank you for your email. I am available for a brief call to discuss further!\n\nBest regards,\nMarcus Pippins`);
    } finally {
      setIsGeneratingAiReply(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  // Send Reply Email
  const handleSendReply = async () => {
    if (!activeMessage || !replyText.trim()) return;
    setIsSendingReply(true);
    try {
      const res = await fetch('/api/workspace/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: activeMessage.senderEmail || activeMessage.from,
          subject: activeMessage.subject.startsWith('Re:') ? activeMessage.subject : `Re: ${activeMessage.subject}`,
          body: replyText,
          resumeName: 'Marcus_Pippins_Staff_AI_Engineer_2026.pdf',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setFeedback(`Email reply sent to ${activeMessage.senderName || activeMessage.from}!`);
        setReplyText('');
        // Add sent copy
        const newSentMsg: GmailMessage = {
          id: `sent-${Date.now()}`,
          from: 'Marcus Pippins <mpippins@gmail.com>',
          to: activeMessage.from,
          subject: `Re: ${activeMessage.subject}`,
          snippet: replyText.substring(0, 80) + '...',
          body: replyText,
          date: new Date().toISOString(),
          isRead: true,
          isStarred: false,
          folder: 'sent',
          labels: ['SENT'],
        };
        setMessages((prev) => [newSentMsg, ...prev]);
      }
    } catch (err) {
      console.error('Error sending reply:', err);
      setFeedback('Failed to send email.');
    } finally {
      setIsSendingReply(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  // Extract Email to Job Pipeline
  const handleExtractToPipeline = () => {
    if (!activeMessage || !onExtractToPipeline) return;
    onExtractToPipeline({
      title: activeMessage.jobRole || activeMessage.subject,
      company: activeMessage.jobCompany || activeMessage.senderName || 'Tech Company',
      status: 'interviewing',
      recruiterName: activeMessage.senderName,
      recruiterEmail: activeMessage.senderEmail,
      matchScore: activeMessage.jobMatchScore || 95,
      notes: `Extracted from Gmail thread: "${activeMessage.subject}"`,
    });
    setFeedback(`Saved "${activeMessage.jobCompany || 'Opportunity'}" to Job Pipeline tab!`);
    setTimeout(() => setFeedback(null), 4000);
  };

  // Send Compose Modal
  const handleSendCompose = async () => {
    if (!composeTo || !composeSubject) return;
    setIsSendingCompose(true);
    try {
      const res = await fetch('/api/workspace/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: composeTo,
          subject: composeSubject,
          body: composeBody,
          resumeName: selectedResumeForCompose,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback(`Email successfully sent via Gmail API to ${composeTo}!`);
        setIsComposeOpen(false);
        setComposeTo('');
        setComposeSubject('');
        setComposeBody('');
      }
    } catch (err) {
      console.error('Compose send error:', err);
      setFeedback('Error sending message.');
    } finally {
      setIsSendingCompose(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  return (
    <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[680px]">
      {/* Toast Feedback */}
      {feedback && (
        <div className="bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{feedback}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="hover:text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Gmail Main Header Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Left Branding & User */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-500 via-rose-500 to-amber-500 text-white flex items-center justify-center font-black shadow-sm">
            M
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                <span>Gmail Inbox</span>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                  Live OAuth
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <span className="font-medium text-slate-700">mpippins@gmail.com</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Google Workspace Synced</span>
            </p>
          </div>
        </div>

        {/* Middle Search Input */}
        <div className="flex-1 max-w-2xl relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search mail (e.g., Google, Anthropic, Interview, Salary, Recruiter)..."
            className="w-full pl-10 pr-4 py-2 bg-slate-100 hover:bg-slate-200/70 focus:bg-white text-xs text-slate-800 rounded-xl border border-transparent focus:border-red-300 focus:outline-none transition shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Right Sync & Actions */}
        <div className="flex items-center gap-2 shrink-0 justify-end">
          <button
            onClick={fetchMessages}
            disabled={isLoading}
            title="Refresh Gmail Inbox"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-red-600' : ''}`} />
          </button>

          <button
            onClick={() => setIsComposeOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white text-xs font-bold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Compose</span>
          </button>
        </div>
      </div>

      {/* Main Gmail Layout Grid */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Gmail Left Sidebar Drawer */}
        <div className="w-full md:w-56 bg-slate-50 border-r border-slate-200 p-3 space-y-1 shrink-0">
          <button
            onClick={() => {
              setSelectedFolder('inbox');
              setActiveMessage(null);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
              selectedFolder === 'inbox'
                ? 'bg-red-100 text-red-800 font-extrabold'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Inbox className="w-4 h-4 text-red-600" />
              <span>Inbox</span>
            </div>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setSelectedFolder('starred');
              setActiveMessage(null);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
              selectedFolder === 'starred'
                ? 'bg-amber-100 text-amber-900 font-extrabold'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Starred</span>
            </div>
            {starredCount > 0 && (
              <span className="text-xs font-semibold text-slate-500">{starredCount}</span>
            )}
          </button>

          <button
            onClick={() => {
              setSelectedFolder('recruiters');
              setActiveMessage(null);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition ${
              selectedFolder === 'recruiters'
                ? 'bg-purple-100 text-purple-900 font-extrabold'
                : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Briefcase className="w-4 h-4 text-purple-600" />
              <span>Recruiter Mail</span>
            </div>
            {recruiterCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-purple-600 text-white text-[10px] font-black">
                {recruiterCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setSelectedFolder('sent');
              setActiveMessage(null);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
              selectedFolder === 'sent'
                ? 'bg-slate-200 text-slate-900 font-bold'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Send className="w-4 h-4 text-slate-500" />
              <span>Sent</span>
            </div>
          </button>

          <button
            onClick={() => {
              setSelectedFolder('trash');
              setActiveMessage(null);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
              selectedFolder === 'trash'
                ? 'bg-slate-200 text-slate-900 font-bold'
                : 'text-slate-600 hover:bg-slate-200/60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Trash2 className="w-4 h-4 text-slate-500" />
              <span>Trash</span>
            </div>
          </button>

          <div className="pt-4 border-t border-slate-200/80 px-2 space-y-2">
            <div className="p-3 bg-white rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between font-bold text-slate-700">
                <span>Google Drive Vault</span>
                <span className="text-emerald-600 font-black">15 GB Free</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-emerald-500 h-full w-[22%]" />
              </div>
              <p className="text-[10px] text-slate-400">3.2 GB used of 15 GB</p>
            </div>
          </div>
        </div>

        {/* Gmail Content Workspace */}
        <div className="flex-1 bg-white flex flex-col overflow-hidden">
          {activeMessage ? (
            /* EMAIL DETAIL VIEW */
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
              {/* Back & Action Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 gap-3">
                <button
                  onClick={() => setActiveMessage(null)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Inbox</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleStar(activeMessage.id)}
                    className="p-2 rounded-xl hover:bg-amber-50 text-slate-400 hover:text-amber-500 transition"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        activeMessage.isStarred ? 'text-amber-500 fill-amber-500' : ''
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => handleDeleteMessage(activeMessage.id)}
                    className="p-2 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* AI Job Assistant Insights Banner */}
              {activeMessage.jobCompany && (
                <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-4 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300 shrink-0">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 text-[10px] font-black uppercase tracking-wider">
                          AI Job Opportunity Detected
                        </span>
                        {activeMessage.jobMatchScore && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                            {activeMessage.jobMatchScore}% Match
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white mt-1">
                        {activeMessage.jobRole} @ {activeMessage.jobCompany}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
                    {onExtractToPipeline && (
                      <button
                        onClick={handleExtractToPipeline}
                        className="flex-1 md:flex-none px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
                      >
                        <Briefcase className="w-4 h-4" />
                        <span>Add to Pipeline</span>
                      </button>
                    )}

                    {onScheduleInterview && (
                      <button
                        onClick={() =>
                          onScheduleInterview({
                            title: `Interview - ${activeMessage.jobCompany}`,
                            company: activeMessage.jobCompany,
                            date: new Date().toISOString().split('T')[0],
                            time: '14:00',
                            type: 'Technical',
                          })
                        }
                        className="flex-1 md:flex-none px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-sm"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Sync Calendar</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Email Detail Subject & Header */}
              <div className="space-y-4">
                <h2 className="text-xl font-black text-slate-900 leading-snug">
                  {activeMessage.subject}
                </h2>

                <div className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3">
                    {activeMessage.avatarUrl ? (
                      <img
                        src={activeMessage.avatarUrl}
                        alt={activeMessage.senderName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {activeMessage.senderName ? activeMessage.senderName[0] : 'G'}
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm">
                          {activeMessage.senderName || activeMessage.from}
                        </h4>
                        <span className="text-xs text-slate-500">&lt;{activeMessage.senderEmail || activeMessage.from}&gt;</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        to <span className="text-slate-700 font-medium">Marcus Pippins &lt;mpippins@gmail.com&gt;</span>
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-medium text-slate-400 shrink-0">
                    {new Date(activeMessage.date).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
              </div>

              {/* Email Body Content */}
              <div className="prose prose-slate max-w-none text-sm leading-relaxed text-slate-800 whitespace-pre-line p-2">
                {activeMessage.body}
              </div>

              {/* Attachment if present */}
              {activeMessage.hasAttachments && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-slate-500" />
                    <span>Attachment</span>
                  </h5>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 max-w-md">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-5 h-5 text-red-600 shrink-0" />
                      <span className="text-xs font-bold text-slate-800 truncate">
                        {activeMessage.attachmentName || 'Document_Attachment.pdf'}
                      </span>
                    </div>
                    <button className="text-xs font-bold text-red-600 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50">
                      Download
                    </button>
                  </div>
                </div>
              )}

              {/* Reply Section */}
              <div className="pt-6 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <CornerUpLeft className="w-4 h-4 text-slate-600" />
                    <span>Reply to {activeMessage.senderName || 'Sender'}</span>
                  </h4>

                  <button
                    onClick={handleGenerateAiReply}
                    disabled={isGeneratingAiReply}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold shadow-xs transition disabled:opacity-50"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAiReply ? 'animate-spin' : ''}`} />
                    <span>{isGeneratingAiReply ? 'Gemini Drafting...' : 'AI Draft Response'}</span>
                  </button>
                </div>

                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply here or click 'AI Draft Response' to generate a response..."
                  rows={5}
                  className="w-full p-3.5 bg-slate-50 focus:bg-white text-xs text-slate-800 rounded-xl border border-slate-200 focus:border-red-400 focus:outline-none transition"
                />

                <div className="flex items-center justify-between gap-3 pt-2">
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Resume auto-attached: Marcus_Pippins_Staff_AI_Engineer_2026.pdf</span>
                  </div>

                  <button
                    onClick={handleSendReply}
                    disabled={isSendingReply || !replyText.trim()}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
                  >
                    <Send className={`w-3.5 h-3.5 ${isSendingReply ? 'animate-bounce' : ''}`} />
                    <span>{isSendingReply ? 'Sending Email...' : 'Send Reply via Gmail'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* MESSAGES LIST VIEW */
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Filter Pills Bar */}
              <div className="px-4 py-2 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-3 overflow-x-auto">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleSelectAll}
                    className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600"
                    title="Select All"
                  >
                    {selectedIds.length === filteredMessages.length && filteredMessages.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-red-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>

                  <div className="h-4 w-[1px] bg-slate-300" />

                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      filterType === 'all'
                        ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    All Mail
                  </button>
                  <button
                    onClick={() => setFilterType('unread')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      filterType === 'unread'
                        ? 'bg-white text-red-700 shadow-2xs border border-slate-200'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Unread ({unreadCount})
                  </button>
                  <button
                    onClick={() => setFilterType('recruiters')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      filterType === 'recruiters'
                        ? 'bg-purple-100 text-purple-900 border border-purple-200'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Recruiters ({recruiterCount})
                  </button>
                  <button
                    onClick={() => setFilterType('starred')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      filterType === 'starred'
                        ? 'bg-amber-100 text-amber-900 border border-amber-200'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Starred
                  </button>
                </div>

                <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                  Showing {filteredMessages.length} message{filteredMessages.length === 1 ? '' : 's'}
                </span>
              </div>

              {/* Message Rows List */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {isLoading ? (
                  <div className="p-12 text-center space-y-3">
                    <RefreshCw className="w-6 h-6 text-red-600 animate-spin mx-auto" />
                    <p className="text-xs text-slate-500 font-medium">Fetching Gmail Inbox messages via OAuth...</p>
                  </div>
                ) : filteredMessages.length > 0 ? (
                  filteredMessages.map((msg) => (
                    <div
                      key={msg.id}
                      onClick={() => handleSelectMessage(msg)}
                      className={`group flex items-center justify-between px-4 py-3 cursor-pointer transition ${
                        !msg.isRead ? 'bg-red-50/40 hover:bg-red-50/70 font-semibold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1 pr-4">
                        {/* Checkbox */}
                        <button
                          onClick={(e) => handleToggleSelectRow(msg.id, e)}
                          className="text-slate-300 group-hover:text-slate-400 hover:text-slate-600"
                        >
                          {selectedIds.includes(msg.id) ? (
                            <CheckSquare className="w-4 h-4 text-red-600" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>

                        {/* Star */}
                        <button
                          onClick={(e) => handleToggleStar(msg.id, e)}
                          className="text-slate-300 hover:text-amber-500 transition"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              msg.isStarred ? 'text-amber-500 fill-amber-500' : ''
                            }`}
                          />
                        </button>

                        {/* Sender Avatar or Initial */}
                        {msg.avatarUrl ? (
                          <img
                            src={msg.avatarUrl}
                            alt={msg.senderName}
                            className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {msg.senderName ? msg.senderName[0] : 'G'}
                          </div>
                        )}

                        {/* Sender Name */}
                        <div className="w-32 md:w-44 shrink-0 truncate">
                          <span className={`text-xs ${!msg.isRead ? 'font-black text-slate-900' : 'text-slate-700'}`}>
                            {msg.senderName || msg.from}
                          </span>
                        </div>

                        {/* Subject + Snippet + AI Badges */}
                        <div className="min-w-0 flex-1 flex items-center gap-2">
                          {msg.jobMatchScore && (
                            <span className="shrink-0 px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[10px] font-extrabold">
                              {msg.jobMatchScore}% Match
                            </span>
                          )}

                          <span className={`text-xs truncate ${!msg.isRead ? 'font-extrabold text-slate-900' : 'text-slate-800'}`}>
                            {msg.subject}
                          </span>
                          <span className="text-xs text-slate-400 truncate font-normal hidden lg:inline">
                            - {msg.snippet}
                          </span>
                        </div>
                      </div>

                      {/* Right Meta Info */}
                      <div className="flex items-center gap-3 shrink-0">
                        {msg.hasAttachments && (
                          <Paperclip className="w-3.5 h-3.5 text-slate-400" title="Has Attachment" />
                        )}

                        <span className="text-[11px] font-medium text-slate-400">
                          {new Date(msg.date).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center text-slate-400 text-xs">
                    No messages found matching "{searchQuery}"
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* COMPOSE FLOATING MODAL */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-150">
            {/* Compose Header */}
            <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Mail className="w-4 h-4 text-red-400" />
                <span>New Message (via Gmail API)</span>
              </h3>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="hover:bg-slate-800 p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Compose Form */}
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">To (Recruiter / Contact Email)</label>
                <input
                  type="email"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="e.g., recruiter@company.com"
                  className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-800 rounded-xl border border-slate-200 focus:border-red-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subject</label>
                <input
                  type="text"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="e.g., Application for Staff AI Systems Engineer - Marcus Pippins"
                  className="w-full px-3 py-2 bg-slate-50 text-xs text-slate-800 rounded-xl border border-slate-200 focus:border-red-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Message Body</label>
                <textarea
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder="Type message or click 'AI Draft'..."
                  rows={6}
                  className="w-full p-3 bg-slate-50 text-xs text-slate-800 rounded-xl border border-slate-200 focus:border-red-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-slate-400" />
                  <select
                    value={selectedResumeForCompose}
                    onChange={(e) => setSelectedResumeForCompose(e.target.value)}
                    className="bg-slate-100 text-xs text-slate-700 font-semibold py-1.5 px-2.5 rounded-lg border border-slate-200"
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.name}>
                        Attach: {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsComposeOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSendCompose}
                    disabled={isSendingCompose || !composeTo || !composeSubject}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
                  >
                    <Send className={`w-3.5 h-3.5 ${isSendingCompose ? 'animate-spin' : ''}`} />
                    <span>{isSendingCompose ? 'Sending...' : 'Send Email'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
