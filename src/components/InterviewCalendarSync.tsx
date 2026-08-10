import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Video,
  Users,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  MapPin,
  RefreshCw,
  Sparkles,
  Building2,
  Briefcase,
  Trash2,
  Bell,
  BellRing,
  ArrowUpDown,
} from 'lucide-react';
import { InterviewSchedule, JobApplication } from '../types';
import { useInterviewNotifications } from '../hooks/useInterviewNotifications';

interface InterviewCalendarSyncProps {
  interviews: InterviewSchedule[];
  applications: JobApplication[];
  onAddInterview: (interview: Omit<InterviewSchedule, 'id'>) => Promise<void>;
  onDeleteInterview: (id: string) => void;
  isSyncing: boolean;
  onSyncCalendar: () => Promise<void>;
}

export const InterviewCalendarSync: React.FC<InterviewCalendarSyncProps> = ({
  interviews,
  applications,
  onAddInterview,
  onDeleteInterview,
  isSyncing,
  onSyncCalendar,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sortMode, setSortMode] = useState<'chronological' | 'company'>('chronological');

  // Notification helper
  const { permission, requestPermission, sendTestNotification, upcoming30MinAlerts } =
    useInterviewNotifications(interviews);

  // New interview form
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState(applications[0]?.company || 'Google');
  const [date, setDate] = useState('2026-08-05');
  const [time, setTime] = useState('14:00');
  const [duration, setDuration] = useState(60);
  const [type, setType] = useState<InterviewSchedule['type']>('Technical');
  const [attendees, setAttendees] = useState('sarah.jenkins@google.com');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/abc-defg-hij');
  const [notes, setNotes] = useState('System architecture and React coding challenge');

  const sortedInterviews = [...interviews].sort((a, b) => {
    if (sortMode === 'company') {
      const compA = (a.company || '').toLowerCase();
      const compB = (b.company || '').toLowerCase();
      if (compA !== compB) {
        return compA.localeCompare(compB);
      }
    }
    return new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime();
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) return;

    setIsSubmitting(true);
    const attendeeList = attendees
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.includes('@'));

    await onAddInterview({
      title,
      company,
      date,
      time,
      durationMinutes: duration,
      type,
      attendees: attendeeList,
      meetingLink: meetingLink || undefined,
      notes: notes || undefined,
    });

    setIsSubmitting(false);
    setShowAddModal(false);
    setTitle('');
    setNotes('');
    setFeedback(`Interview "${title}" scheduled and synced with Google Calendar.`);
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Alert feedback */}
      {feedback && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-sm font-medium">{feedback}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-xs font-semibold underline">
            Dismiss
          </button>
        </div>
      )}

      {/* 30-Minute Upcoming Interview Alert Banner */}
      {upcoming30MinAlerts.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-white text-orange-600 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                  Starting Soon
                </span>
                <h4 className="font-bold text-sm">
                  Upcoming Interview in {upcoming30MinAlerts[0].minutesRemaining} minute{upcoming30MinAlerts[0].minutesRemaining === 1 ? '' : 's'}!
                </h4>
              </div>
              <p className="text-xs text-amber-100 font-medium mt-0.5">
                {upcoming30MinAlerts[0].interview.title} ({upcoming30MinAlerts[0].interview.company}) at {upcoming30MinAlerts[0].interview.time}
              </p>
            </div>
          </div>
          {upcoming30MinAlerts[0].interview.meetingLink && (
            <a
              href={upcoming30MinAlerts[0].interview.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-orange-600 hover:bg-amber-50 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition self-stretch md:self-auto justify-center"
            >
              <Video className="w-4 h-4" />
              <span>Join Meeting Now</span>
              <ExternalLink className="w-3.5 h-3.5 ml-1" />
            </a>
          )}
        </div>
      )}

      {/* Top Controls & Browser Notification Helper */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-800 text-base">Google Calendar Interview Schedule</h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
              <Bell className="w-3 h-3" /> 30-Min Alerts Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Automatically alerts you 30 minutes before recruiter calls, technical rounds & onsite interviews.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
          {permission === 'granted' ? (
            <button
              onClick={sendTestNotification}
              title="Test browser notification"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition"
            >
              <Bell className="w-3.5 h-3.5 text-emerald-600" />
              <span>Test Alert</span>
            </button>
          ) : (
            <button
              onClick={requestPermission}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold border border-amber-300 transition"
            >
              <BellRing className="w-3.5 h-3.5 text-amber-700" />
              <span>Enable Browser Alerts</span>
            </button>
          )}

          <button
            onClick={onSyncCalendar}
            disabled={isSyncing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-300 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Calendar'}</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Interview</span>
          </button>
        </div>
      </div>

      {/* Sorting Control Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 px-4 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-700">Sort Interviews:</span>
          <span className="text-[11px] font-medium text-slate-400">
            ({sortedInterviews.length} upcoming round{sortedInterviews.length === 1 ? '' : 's'})
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80 w-full sm:w-auto">
          <button
            onClick={() => setSortMode('chronological')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              sortMode === 'chronological'
                ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Chronological</span>
          </button>

          <button
            onClick={() => setSortMode('company')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              sortMode === 'company'
                ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>By Company</span>
          </button>
        </div>
      </div>

      {/* Interviews List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sortedInterviews.map((item) => {
          const app = applications.find((a) => a.id === item.applicationId || a.company === item.company);
          const formattedDate = new Date(`${item.date}T${item.time}:00`).toLocaleDateString([], {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          });

          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex flex-col items-center justify-center text-center shrink-0">
                      <span className="text-[10px] font-bold text-indigo-700 uppercase">
                        {new Date(`${item.date}T${item.time}:00`).toLocaleDateString([], { month: 'short' })}
                      </span>
                      <span className="text-base font-black text-indigo-950 leading-none">
                        {new Date(`${item.date}T${item.time}:00`).getDate()}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                        {item.type}
                      </span>
                      <h4 className="font-bold text-slate-900 text-base mt-1 leading-snug">{item.title}</h4>
                      <span className="text-xs font-semibold text-slate-600 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                        {item.company}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteInterview(item.id)}
                    title="Remove from schedule"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Date & Time info */}
                <div className="grid grid-cols-2 gap-3 my-3 bg-slate-50/80 p-3 rounded-xl border border-slate-100 text-xs">
                  <div className="flex items-center gap-2 text-slate-700 font-semibold">
                    <CalendarIcon className="w-4 h-4 text-indigo-600" />
                    <span>{formattedDate}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700 font-semibold">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>
                      {item.time} ({item.durationMinutes}m)
                    </span>
                  </div>
                </div>

                {/* Meeting Link & Attendees */}
                <div className="space-y-2 my-3 text-xs">
                  {item.meetingLink && (
                    <a
                      href={item.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold transition w-full justify-center border border-blue-200"
                    >
                      <Video className="w-4 h-4 text-blue-600" />
                      <span>Join Google Meet Video Call</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </a>
                  )}

                  {item.attendees && item.attendees.length > 0 && (
                    <div className="flex items-center gap-2 text-slate-600 pt-1">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{item.attendees.join(', ')}</span>
                    </div>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                    {item.notes}
                  </p>
                )}
              </div>

              {/* Associated Application Badge */}
              {app && (
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs mt-3">
                  <span className="text-[11px] text-slate-400">Linked Job Application:</span>
                  <span className="font-semibold text-indigo-700 flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5" />
                    {app.title} ({app.status})
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {interviews.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-400">
            <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No interviews scheduled yet. Click "Schedule Interview" to add one.</p>
          </div>
        )}
      </div>

      {/* Add Interview Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <h3 className="font-bold text-white text-base">Schedule Interview & Sync Calendar</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Interview Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google - Technical Architecture & Systems"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Interview Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as InterviewSchedule['type'])}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  >
                    <option value="Recruiter Call">Recruiter Call</option>
                    <option value="Phone Screen">Phone Screen</option>
                    <option value="Technical">Technical</option>
                    <option value="System Design">System Design</option>
                    <option value="Onsite">Onsite</option>
                    <option value="Final">Final</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Time (24h) *</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value) || 45)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Google Meet / Video Link</label>
                <input
                  type="text"
                  placeholder="https://meet.google.com/..."
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Attendees (comma separated emails)
                </label>
                <input
                  type="text"
                  placeholder="sarah.jenkins@google.com, recruiter@google.com"
                  value={attendees}
                  onChange={(e) => setAttendees(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preparation Notes / Focus Area</label>
                <textarea
                  rows={2}
                  placeholder="Topics to prepare, interviewer names..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md"
                >
                  {isSubmitting ? 'Syncing...' : 'Save & Sync to Google Calendar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
