import React, { useState } from 'react';
import {
  Users,
  Mail,
  Phone,
  Building2,
  Calendar,
  Plus,
  Search,
  ExternalLink,
  CheckCircle2,
  Trash2,
  Edit2,
  Share2,
  Sparkles,
} from 'lucide-react';
import { RecruiterContact } from '../types';

interface RecruiterContactListProps {
  recruiters: RecruiterContact[];
  onAddRecruiter: (contact: Omit<RecruiterContact, 'id'>) => void;
  onDeleteRecruiter: (id: string) => void;
  onSyncGoogleContacts: (contact: RecruiterContact) => Promise<void>;
}

export const RecruiterContactList: React.FC<RecruiterContactListProps> = ({
  recruiters,
  onAddRecruiter,
  onDeleteRecruiter,
  onSyncGoogleContacts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // New recruiter form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('Senior Technical Recruiter');
  const [linkedIn, setLinkedIn] = useState('');
  const [notes, setNotes] = useState('');

  const filteredRecruiters = recruiters.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.company.toLowerCase().includes(q) ||
      (r.role || '').toLowerCase().includes(q)
    );
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !company) return;

    onAddRecruiter({
      name,
      email,
      phone,
      company,
      role,
      lastContactDate: new Date().toISOString(),
      linkedIn: linkedIn || undefined,
      notes: notes || undefined,
    });

    setName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setLinkedIn('');
    setNotes('');
    setShowAddModal(false);
    setFeedback(`Recruiter ${name} saved to your contact list.`);
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSync = async (rec: RecruiterContact) => {
    setSyncingId(rec.id);
    await onSyncGoogleContacts(rec);
    setSyncingId(null);
    setFeedback(`Synced "${rec.name}" (${rec.company}) to Google Contacts library.`);
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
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

      {/* Header controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by recruiter name, email, or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add Recruiter Contact</span>
        </button>
      </div>

      {/* Recruiter Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecruiters.map((rec) => (
          <div
            key={rec.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
                    {rec.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm leading-tight">{rec.name}</h4>
                    <span className="text-xs font-semibold text-indigo-700">{rec.company}</span>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteRecruiter(rec.id)}
                  title="Remove contact"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Role & Info */}
              {rec.role && (
                <p className="text-xs text-slate-600 font-medium mb-3 bg-slate-50 px-2.5 py-1 rounded-lg inline-block border border-slate-100">
                  {rec.role}
                </p>
              )}

              {/* Contact info rows */}
              <div className="space-y-2 text-xs text-slate-700 my-3">
                <a
                  href={`mailto:${rec.email}`}
                  className="flex items-center gap-2 hover:text-indigo-600 transition truncate"
                >
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{rec.email}</span>
                </a>

                {rec.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{rec.phone}</span>
                  </div>
                )}

                {rec.linkedIn && (
                  <a
                    href={rec.linkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-600 hover:underline truncate"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">LinkedIn Profile</span>
                  </a>
                )}
              </div>

              {rec.notes && (
                <p className="text-xs text-slate-500 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 italic my-3 leading-relaxed">
                  "{rec.notes}"
                </p>
              )}
            </div>

            {/* Footer / Last Contact & Google Sync */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs mt-2">
              <span className="text-[11px] text-slate-400">
                Contacted: {new Date(rec.lastContactDate).toLocaleDateString()}
              </span>

              <button
                onClick={() => handleSync(rec)}
                disabled={syncingId === rec.id}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold transition text-xs disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>{syncingId === rec.id ? 'Syncing...' : 'Sync Contacts'}</span>
              </button>
            </div>
          </div>
        ))}

        {filteredRecruiters.length === 0 && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No recruiters found matching your search.</p>
          </div>
        )}
      </div>

      {/* Add Recruiter Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <h3 className="font-bold text-white text-base">Add Recruiter Contact</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Recruiter Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="sarah@google.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+1 (650) 555-0100"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Recruiter Role</label>
                  <input
                    type="text"
                    placeholder="Senior AI Technical Recruiter"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn Profile URL</label>
                  <input
                    type="text"
                    placeholder="https://linkedin.com/in/..."
                    value={linkedIn}
                    onChange={(e) => setLinkedIn(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Notes / Outreach Context</label>
                <textarea
                  rows={3}
                  placeholder="Where did you connect? What roles are they hiring for?"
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
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md"
                >
                  Save Recruiter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
