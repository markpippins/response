import React, { useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  MoreVertical,
  Plus,
  Search,
  User,
  Mail,
  Phone,
  FileText,
  TrendingUp,
  Award,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import { JobApplication, ApplicationStatus, TimelineEvent } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from 'recharts';

interface ApplicationDashboardProps {
  applications: JobApplication[];
  onAddApplication: (app: Omit<JobApplication, 'id' | 'timeline'>) => void;
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  onDeleteApplication: (id: string) => void;
  onAddTimelineEvent: (appId: string, event: Omit<TimelineEvent, 'id'>) => void;
}

const STATUS_COLORS: Record<ApplicationStatus, { bg: string; text: string; border: string; badge: string }> = {
  saved: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200', badge: 'bg-slate-200 text-slate-800' },
  applied: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-800' },
  interviewing: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', badge: 'bg-indigo-100 text-indigo-800' },
  offer: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-800' },
  rejected: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', badge: 'bg-rose-100 text-rose-800' },
};

const CHART_COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#f43f5e'];

export const ApplicationDashboard: React.FC<ApplicationDashboardProps> = ({
  applications,
  onAddApplication,
  onUpdateStatus,
  onDeleteApplication,
  onAddTimelineEvent,
}) => {
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(applications[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newNote, setNewNote] = useState('');

  // New application form state
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newLocation, setNewLocation] = useState('San Francisco, CA');
  const [newSalary, setNewSalary] = useState('$180,000 - $210,000');
  const [newRecruiterName, setNewRecruiterName] = useState('');
  const [newRecruiterEmail, setNewRecruiterEmail] = useState('');
  const [newRecruiterPhone, setNewRecruiterPhone] = useState('');

  const filteredApps = applications.filter((app) => {
    if (filterStatus !== 'all' && app.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        app.title.toLowerCase().includes(q) ||
        app.company.toLowerCase().includes(q) ||
        (app.recruiterName || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Calculate statistics for Recharts
  const statusCounts = {
    saved: applications.filter((a) => a.status === 'saved').length,
    applied: applications.filter((a) => a.status === 'applied').length,
    interviewing: applications.filter((a) => a.status === 'interviewing').length,
    offer: applications.filter((a) => a.status === 'offer').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
  };

  const statusChartData = [
    { name: 'Saved', count: statusCounts.saved, color: '#64748b' },
    { name: 'Applied', count: statusCounts.applied, color: '#3b82f6' },
    { name: 'Interviewing', count: statusCounts.interviewing, color: '#6366f1' },
    { name: 'Offer', count: statusCounts.offer, color: '#10b981' },
    { name: 'Rejected', count: statusCounts.rejected, color: '#f43f5e' },
  ];

  const handleCreateApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newCompany) return;

    onAddApplication({
      title: newTitle,
      company: newCompany,
      status: 'applied',
      matchScore: 90,
      location: newLocation,
      salary: newSalary,
      dateApplied: new Date().toISOString(),
      lastContactDate: new Date().toISOString(),
      recruiterName: newRecruiterName || undefined,
      recruiterEmail: newRecruiterEmail || undefined,
      recruiterPhone: newRecruiterPhone || undefined,
      resumeAttached: 'Marcus_Pippins_Senior_FullStack_Resume_2026.pdf',
      notes: 'Manually added to application tracker.',
      needsFollowUp: true,
    });

    setNewTitle('');
    setNewCompany('');
    setNewRecruiterName('');
    setNewRecruiterEmail('');
    setNewRecruiterPhone('');
    setShowAddModal(false);
  };

  const handleAddNote = () => {
    if (!selectedApp || !newNote.trim()) return;
    onAddTimelineEvent(selectedApp.id, {
      date: new Date().toISOString(),
      type: 'note_added',
      title: 'Note Added',
      description: newNote.trim(),
    });
    setNewNote('');
  };

  return (
    <div className="space-y-6">
      {/* Metrics & Analytics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase">Total Applications</span>
            <p className="text-2xl font-black text-slate-900 mt-1">{applications.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-slate-700" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-blue-600 uppercase">Applied</span>
            <p className="text-2xl font-black text-blue-900 mt-1">{statusCounts.applied}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
            <Mail className="w-5 h-5 text-blue-700" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase">Active Interviews</span>
            <p className="text-2xl font-black text-indigo-900 mt-1">{statusCounts.interviewing}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-indigo-700" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase">Offers Received</span>
            <p className="text-2xl font-black text-emerald-900 mt-1">{statusCounts.offer}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <Award className="w-5 h-5 text-emerald-700" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase">Avg Match Score</span>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {Math.round(
                applications.reduce((acc, a) => acc + (a.matchScore || 85), 0) / (applications.length || 1)
              )}
              %
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
          </div>
        </div>
      </div>

      {/* Charts & Visual Pipeline Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-base">Application Status Pipeline</h3>
              <p className="text-xs text-slate-500">Live breakdown of your active job hunt stages</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Application</span>
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base mb-1">Status Share</h3>
            <p className="text-xs text-slate-500 mb-2">Proportion of applications by status</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData.filter((d) => d.count > 0)}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={65}
                  innerRadius={35}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-pie-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filter & Application Tracker Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by company, role, or recruiter..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 outline-none"
          >
            <option value="all">All Statuses ({applications.length})</option>
            <option value="saved">Saved ({statusCounts.saved})</option>
            <option value="applied">Applied ({statusCounts.applied})</option>
            <option value="interviewing">Interviewing ({statusCounts.interviewing})</option>
            <option value="offer">Offer ({statusCounts.offer})</option>
            <option value="rejected">Rejected ({statusCounts.rejected})</option>
          </select>
        </div>
      </div>

      {/* Application Cards & Details Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Cards */}
        <div className="lg:col-span-5 space-y-3 max-h-[680px] overflow-y-auto pr-1">
          {filteredApps.map((app) => {
            const isSelected = selectedApp?.id === app.id;
            const style = STATUS_COLORS[app.status];

            return (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white border-indigo-600 shadow-md ring-1 ring-indigo-600'
                    : 'bg-white/90 border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="font-bold text-sm text-slate-900 block leading-tight">
                      {app.title}
                    </span>
                    <span className="text-xs font-semibold text-indigo-700">{app.company}</span>
                  </div>

                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${style.badge}`}
                  >
                    {app.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{app.location}</span>
                  <span className="font-semibold text-slate-700">{app.salary}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                    {app.recruiterName || 'No Recruiter Assigned'}
                  </span>
                  <span>Match: {app.matchScore}%</span>
                </div>
              </div>
            );
          })}

          {filteredApps.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-400">
              <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-xs">No job applications match your filter.</p>
            </div>
          )}
        </div>

        {/* Right Column: Selected Application Detail & Timeline */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {selectedApp ? (
            <div className="p-6 flex flex-col h-full justify-between">
              <div>
                {/* Title & Status Controls */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100 mb-4">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider block mb-1">
                      {selectedApp.company}
                    </span>
                    <h3 className="font-bold text-slate-900 text-xl leading-tight">
                      {selectedApp.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Applied on {new Date(selectedApp.dateApplied).toLocaleDateString()} • {selectedApp.location} •{' '}
                      <strong>{selectedApp.salary}</strong>
                    </p>
                  </div>

                  {/* Change Status Dropdown */}
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedApp.status}
                      onChange={(e) => onUpdateStatus(selectedApp.id, e.target.value as ApplicationStatus)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 border border-slate-300 text-slate-800 outline-none cursor-pointer"
                    >
                      <option value="saved">Status: Saved</option>
                      <option value="applied">Status: Applied</option>
                      <option value="interviewing">Status: Interviewing</option>
                      <option value="offer">Status: Offer</option>
                      <option value="rejected">Status: Rejected</option>
                    </select>

                    <button
                      onClick={() => onDeleteApplication(selectedApp.id)}
                      title="Delete Application"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Recruiter Details Box */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-4 h-4 text-indigo-600" />
                      Assigned Recruiter Contact
                    </span>
                    {selectedApp.recruiterEmail && (
                      <a
                        href={`mailto:${selectedApp.recruiterEmail}`}
                        className="text-xs text-indigo-600 font-semibold hover:underline flex items-center gap-1"
                      >
                        <Mail className="w-3.5 h-3.5" /> Send Email
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">Name</span>
                      <strong className="text-slate-800">
                        {selectedApp.recruiterName || 'Not Specified'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Email</span>
                      <span className="text-slate-800 truncate block">
                        {selectedApp.recruiterEmail || 'Not Specified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Phone</span>
                      <span className="text-slate-800">
                        {selectedApp.recruiterPhone || 'Not Specified'}
                      </span>
                    </div>
                  </div>

                  {selectedApp.resumeAttached && (
                    <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Attached Resume:</span>
                      <span className="font-semibold text-indigo-700 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        {selectedApp.resumeAttached}
                      </span>
                    </div>
                  )}
                </div>

                {/* Timeline & Notes Section */}
                <div>
                  <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-indigo-600" />
                    <span>Application History & Timeline</span>
                  </h4>

                  <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-1">
                    {selectedApp.timeline?.map((event) => (
                      <div key={event.id} className="flex items-start gap-3 p-3 bg-slate-50/80 rounded-xl border border-slate-100">
                        <div className="w-2 h-2 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-900">{event.title}</span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(event.date).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {event.description}
                          </p>
                        </div>
                      </div>
                    ))}

                    {(!selectedApp.timeline || selectedApp.timeline.length === 0) && (
                      <p className="text-xs text-slate-400 italic">No history logged for this application yet.</p>
                    )}
                  </div>

                  {/* Add Note Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add status update or interview note..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                      className="flex-1 px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <button
                      onClick={handleAddNote}
                      className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition"
                    >
                      Add Note
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 p-6">
              <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Select an application to view timeline & recruiter details.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Application Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <h3 className="font-bold text-white text-base">Add New Job Application</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateApp} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Frontend Engineer"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Salary Range</label>
                  <input
                    type="text"
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <span className="text-xs font-bold text-slate-700 uppercase block mb-2">
                  Recruiter Contact Info (Optional)
                </span>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Recruiter Name"
                    value={newRecruiterName}
                    onChange={(e) => setNewRecruiterName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      placeholder="Recruiter Email"
                      value={newRecruiterEmail}
                      onChange={(e) => setNewRecruiterEmail(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Phone Number"
                      value={newRecruiterPhone}
                      onChange={(e) => setNewRecruiterPhone(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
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
                  Save Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
