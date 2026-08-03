import React, { useState } from 'react';
import {
  Clock,
  Mail,
  Send,
  AlertCircle,
  CheckCircle2,
  Sliders,
  Sparkles,
  Building2,
  Calendar,
  User,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { JobApplication, FollowUpRule, ResumeFile } from '../types';

interface RecruiterFollowUpManagerProps {
  applications: JobApplication[];
  followUpRule: FollowUpRule;
  onUpdateRule: (rule: FollowUpRule) => void;
  resumes: ResumeFile[];
  onSendFollowUp: (
    to: string,
    subject: string,
    body: string,
    resumeName: string,
    applicationId: string
  ) => Promise<void>;
}

export const RecruiterFollowUpManager: React.FC<RecruiterFollowUpManagerProps> = ({
  applications,
  followUpRule,
  onUpdateRule,
  resumes,
  onSendFollowUp,
}) => {
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [enabled, setEnabled] = useState(followUpRule.enabled);
  const [days, setDays] = useState(followUpRule.daysWithoutResponse);
  const [templateSubject, setTemplateSubject] = useState(followUpRule.templateSubject);
  const [templateBody, setTemplateBody] = useState(followUpRule.templateBody);

  const [sendingAppId, setSendingAppId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filter applications that need follow up or have gone > days without contact
  const now = new Date().getTime();
  const thresholdMs = days * 24 * 60 * 60 * 1000;

  const followUpApplications = applications.filter((app) => {
    if (app.status === 'offer' || app.status === 'rejected') return false;
    if (app.needsFollowUp) return true;
    const lastContact = new Date(app.lastContactDate || app.dateApplied).getTime();
    return now - lastContact > thresholdMs;
  });

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRule({
      enabled,
      daysWithoutResponse: days,
      templateSubject,
      templateBody,
    });
    setShowSettingsModal(false);
    setFeedback('Automated follow-up rules updated successfully.');
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleTriggerFollowUp = async (app: JobApplication) => {
    if (!app.recruiterEmail) {
      setFeedback(`Cannot follow up for ${app.company}: No recruiter email address found.`);
      setTimeout(() => setFeedback(null), 4000);
      return;
    }

    setSendingAppId(app.id);
    const defaultResume = resumes.find((r) => r.isDefault) || resumes[0];

    const subject = templateSubject
      .replace('{jobTitle}', app.title)
      .replace('{company}', app.company)
      .replace('{recruiterName}', app.recruiterName || 'Recruiter');

    const body = templateBody
      .replace('{jobTitle}', app.title)
      .replace('{company}', app.company)
      .replace('{recruiterName}', app.recruiterName || 'Recruiter');

    await onSendFollowUp(
      app.recruiterEmail,
      subject,
      body,
      defaultResume?.name || 'Marcus_Pippins_Resume.pdf',
      app.id
    );

    setSendingAppId(null);
    setFeedback(`Follow-up sent to ${app.recruiterName || app.recruiterEmail} (${app.company}) with resume attached.`);
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Feedback Banner */}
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

      {/* Top Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-800 text-base">Automated Recruiter Follow-up Tracker</h3>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                  followUpRule.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {followUpRule.enabled ? `Active (> ${followUpRule.daysWithoutResponse} days)` : 'Disabled'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Track recruiter responsiveness over time and automate polite check-ins with your resume attached
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowSettingsModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-md transition w-full sm:w-auto justify-center"
        >
          <Sliders className="w-4 h-4" />
          <span>Configure Follow-Up Rules</span>
        </button>
      </div>

      {/* Follow Up Applications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {followUpApplications.map((app) => {
          const daysSinceContact = Math.round(
            (now - new Date(app.lastContactDate || app.dateApplied).getTime()) / (24 * 60 * 60 * 1000)
          );

          return (
            <div
              key={app.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-xs font-semibold text-indigo-700 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" />
                      {app.company}
                    </span>
                    <h4 className="font-bold text-slate-900 text-base mt-0.5">{app.title}</h4>
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{daysSinceContact} Days Since Contact</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 my-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block">Recruiter Name</span>
                    <strong className="text-slate-800 truncate block">
                      {app.recruiterName || 'Not Assigned'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Recruiter Email</span>
                    <span className="text-slate-800 truncate block">
                      {app.recruiterEmail || 'No email saved'}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 bg-amber-50/60 p-3 rounded-xl border border-amber-200/60 leading-relaxed mb-4">
                  <strong>Recommendation:</strong> No response from {app.company} for{' '}
                  <strong>{daysSinceContact} days</strong>. Send a follow-up email to reiterate interest and re-attach your resume.
                </p>
              </div>

              {/* Action footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Status: <strong className="text-slate-700 uppercase">{app.status}</strong>
                </span>

                <button
                  onClick={() => handleTriggerFollowUp(app)}
                  disabled={sendingAppId === app.id || !app.recruiterEmail}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs font-bold shadow-md transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {sendingAppId === app.id
                      ? 'Sending Email...'
                      : `Send Follow-Up to ${app.recruiterName || 'Recruiter'}`}
                  </span>
                </button>
              </div>
            </div>
          );
        })}

        {followUpApplications.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-400">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-emerald-500 opacity-80" />
            <h4 className="font-bold text-slate-800 text-base">All Applications Up to Date!</h4>
            <p className="text-xs text-slate-500 mt-1">
              No applications have exceeded your {followUpRule.daysWithoutResponse}-day responsiveness threshold without a reply.
            </p>
          </div>
        )}
      </div>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <h3 className="font-bold text-white text-base">Follow-Up Automation Rules</h3>
              <button onClick={() => setShowSettingsModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRule} className="p-6 space-y-4">
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-slate-800">
                  Enable Automated Follow-Up Reminders
                </span>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Days Without Response Threshold
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value) || 7)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Default Email Subject Template
                </label>
                <input
                  type="text"
                  value={templateSubject}
                  onChange={(e) => setTemplateSubject(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Default Email Body Template
                </label>
                <textarea
                  rows={6}
                  value={templateBody}
                  onChange={(e) => setTemplateBody(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-xl text-xs outline-none font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md"
                >
                  Save Follow-Up Rules
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
