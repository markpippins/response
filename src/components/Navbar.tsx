import React from 'react';
import {
  Briefcase,
  Mail,
  Users,
  Calendar,
  Clock,
  Settings,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  LogOut,
  Sliders,
} from 'lucide-react';
import { GoogleWorkspaceStatus } from '../types';

interface NavbarProps {
  activeTab: 'inbox' | 'dashboard' | 'recruiters' | 'calendar' | 'followups';
  setActiveTab: (tab: 'inbox' | 'dashboard' | 'recruiters' | 'calendar' | 'followups') => void;
  workspaceStatus: GoogleWorkspaceStatus;
  onConnectWorkspace: () => void;
  onDisconnectWorkspace: () => void;
  onOpenResumes: () => void;
  onOpenCriteria: () => void;
  pendingFollowUpCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  workspaceStatus,
  onConnectWorkspace,
  onDisconnectWorkspace,
  onOpenResumes,
  onOpenCriteria,
  pendingFollowUpCount,
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & App Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white">
                  RecruitSync <span className="text-cyan-400 font-medium">AI</span>
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Gemini + Workspace
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Email Parsing • Application Tracker • Calendar Sync • Contacts
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
            <button
              onClick={() => setActiveTab('inbox')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'inbox'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Mail className="w-4 h-4 text-cyan-400" />
              <span>Gmail Inbox & AI Parser</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Briefcase className="w-4 h-4 text-blue-400" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('recruiters')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'recruiters'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Recruiter Contacts</span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'calendar'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Interview Calendar</span>
            </button>

            <button
              onClick={() => setActiveTab('followups')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all relative ${
                activeTab === 'followups'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Clock className="w-4 h-4 text-rose-400" />
              <span>Follow-ups</span>
              {pendingFollowUpCount > 0 && (
                <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full">
                  {pendingFollowUpCount}
                </span>
              )}
            </button>
          </nav>

          {/* Actions & Workspace Sync Status */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenCriteria}
              title="Job Search Criteria"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition"
            >
              <Sliders className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenResumes}
              title="Manage Resumes"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-sm font-medium transition"
            >
              <FileText className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Resumes</span>
            </button>

            {/* Google Workspace Connection Status Badge */}
            {workspaceStatus.isSignedIn ? (
              <div className="flex items-center gap-2 bg-emerald-950/70 border border-emerald-600/50 px-3 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold text-emerald-300 hidden sm:inline">
                  {workspaceStatus.userEmail || 'Google Workspace Connected'}
                </span>
                <button
                  onClick={onDisconnectWorkspace}
                  title="Disconnect Google Workspace"
                  className="text-emerald-400/80 hover:text-emerald-300 ml-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onConnectWorkspace}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs sm:text-sm shadow-md transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Connect Google Workspace</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('inbox')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md ${
              activeTab === 'inbox' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Inbox</span>
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md ${
              activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('recruiters')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md ${
              activeTab === 'recruiters' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Recruiters</span>
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md ${
              activeTab === 'calendar' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </button>
          <button
            onClick={() => setActiveTab('followups')}
            className={`flex items-center gap-1 px-3 py-1 rounded-md ${
              activeTab === 'followups' ? 'bg-indigo-600 text-white' : 'text-slate-400'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Follow-ups</span>
          </button>
        </div>
      </div>
    </header>
  );
};
