import React, { useState, useRef, useEffect } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  Trash2,
  Star,
  Download,
  Eye,
  Tag,
  Plus,
  AlertCircle,
  Sparkles,
  Calendar,
  Layers,
  HardDrive,
  ExternalLink,
  Cloud,
  RefreshCw,
} from 'lucide-react';
import { ResumeFile } from '../types';

interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  webViewLink: string;
  createdTime: string;
  size?: string;
}

interface ResumeManagerProps {
  resumes: ResumeFile[];
  onUpload: (file: File) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
}

export const ResumeManager: React.FC<ResumeManagerProps> = ({
  resumes,
  onUpload,
  onDelete,
  onSetDefault,
}) => {
  const [selectedResume, setSelectedResume] = useState<ResumeFile | null>(resumes[0] || null);
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [savingDriveId, setSavingDriveId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load Google Drive files
  const fetchDriveFiles = async () => {
    setIsSyncingDrive(true);
    try {
      const res = await fetch('/api/workspace/drive/files');
      const data = await res.json();
      if (data.success && data.files) {
        setDriveFiles(data.files);
      }
    } catch (err) {
      console.error('Failed to fetch Drive files:', err);
    } finally {
      setIsSyncingDrive(false);
    }
  };

  useEffect(() => {
    fetchDriveFiles();
  }, []);

  const saveResumeToDrive = async (res: ResumeFile) => {
    setSavingDriveId(res.id);
    try {
      const response = await fetch('/api/workspace/drive/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: res.name,
          content: `Marcus Pippins - ${res.targetRole}\nVersion: ${res.version}\nKeywords: ${(res.keywords || []).join(', ')}`,
          mimeType: 'text/plain',
        }),
      });
      const data = await response.json();
      if (data.success) {
        setFeedback(data.message || `Saved "${res.name}" to Google Drive!`);
        fetchDriveFiles();
      }
    } catch (err) {
      console.error('Failed to upload to Google Drive:', err);
      setFeedback('Failed to backup resume to Google Drive.');
    } finally {
      setSavingDriveId(null);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onUpload(file);
      setFeedback(`Uploaded "${file.name}" to your resume library.`);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      onUpload(file);
      setFeedback(`Uploaded "${file.name}" to your resume library.`);
      setTimeout(() => setFeedback(null), 4000);
    }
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

      {/* Header & Stats Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Resume & CV Version Vault</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your tailored resumes, highlight keywords, and attach default PDFs to automated recruiter follow-ups
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition w-full sm:w-auto justify-center"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Resume PDF</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/50'
            : 'border-slate-300 hover:border-indigo-400 bg-white/70 hover:bg-white'
        }`}
      >
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto mb-3 text-indigo-600 shadow-xs">
          <FileText className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-slate-800 text-sm">
          Drag and drop your updated Resume or CV here, or click to browse
        </h4>
        <p className="text-xs text-slate-400 mt-1">
          Supports PDF, DOCX (Max 10 MB). Your default resume is automatically attached to automated follow-ups.
        </p>
      </div>

      {/* Resumes Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Resumes List */}
        <div className="lg:col-span-2 space-y-4">
          {resumes.map((res) => {
            const isSelected = selectedResume?.id === res.id;
            return (
              <div
                key={res.id}
                onClick={() => setSelectedResume(res)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer bg-white ${
                  isSelected
                    ? 'border-indigo-600 shadow-md ring-1 ring-indigo-600'
                    : 'border-slate-200 hover:border-slate-300 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-indigo-600 shrink-0 font-bold text-xs border border-slate-200">
                      {res.version}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-slate-900 text-sm leading-tight">{res.name}</h4>
                        {res.isDefault && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                            <Star className="w-3 h-3 fill-emerald-600" />
                            Default
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-indigo-700 mt-1">
                        Target Role: {res.targetRole}
                      </p>

                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          Uploaded {new Date(res.uploadDate).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>{res.fileSize}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {!res.isDefault && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSetDefault(res.id);
                        }}
                        title="Set as Default Resume"
                        className="p-2 rounded-xl text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(res.id);
                      }}
                      title="Delete resume"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Highlight Keywords */}
                {res.keywords && res.keywords.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">
                      Keywords:
                    </span>
                    {res.keywords.map((kw, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {resumes.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-6 text-slate-400">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No resumes uploaded yet. Upload a PDF to get started.</p>
            </div>
          )}
        </div>

        {/* Right Col: Selected Resume Inspection / Action Box */}
        <div className="lg:col-span-1">
          {selectedResume ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5 sticky top-24">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block mb-1">
                  Selected Resume Details
                </span>
                <h4 className="font-bold text-slate-900 text-base leading-snug break-words">
                  {selectedResume.name}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Version {selectedResume.version} • {selectedResume.fileSize}
                </p>
              </div>

              <div className="p-4 bg-indigo-50/60 rounded-xl border border-indigo-100">
                <span className="text-[11px] font-bold text-indigo-900 uppercase block mb-1">
                  Target Role Fit
                </span>
                <p className="text-xs font-semibold text-indigo-950">
                  {selectedResume.targetRole}
                </p>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-700 uppercase block mb-2">
                  ATS Highlighted Competencies
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedResume.keywords?.map((kw, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <button
                  onClick={() => saveResumeToDrive(selectedResume)}
                  disabled={savingDriveId === selectedResume.id}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-50"
                >
                  {savingDriveId === selectedResume.id ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Cloud className="w-4 h-4" />
                  )}
                  <span>{savingDriveId === selectedResume.id ? 'Backing up to Drive...' : 'Save to Google Drive'}</span>
                </button>

                {!selectedResume.isDefault && (
                  <button
                    onClick={() => onSetDefault(selectedResume.id)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition"
                  >
                    <Star className="w-4 h-4 fill-white" />
                    <span>Set as Default Resume</span>
                  </button>
                )}

                <button
                  onClick={() => alert(`Previewing ${selectedResume.name}...`)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview PDF Document</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-slate-400">
              <Layers className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-xs">Select a resume to inspect target keywords and metadata.</p>
            </div>
          )}
        </div>
      </div>

      {/* Google Drive Vault Integration Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm">Google Drive Cloud Document Vault</h4>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wider">
                  OAuth Synced
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Resumes, CV drafts & interview briefs stored in your connected Google Drive account
              </p>
            </div>
          </div>

          <button
            onClick={fetchDriveFiles}
            disabled={isSyncingDrive}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition self-stretch sm:self-auto justify-center"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingDrive ? 'animate-spin' : ''}`} />
            <span>{isSyncingDrive ? 'Syncing...' : 'Refresh Drive'}</span>
          </button>
        </div>

        {driveFiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {driveFiles.map((file) => (
              <div
                key={file.id}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-blue-300 bg-slate-50/50 hover:bg-blue-50/30 transition flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate group-hover:text-blue-700">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(file.createdTime).toLocaleDateString()} {file.size ? `• ${file.size}` : ''}
                    </p>
                  </div>
                </div>

                <a
                  href={file.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open in Google Drive"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-100 transition shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-slate-400 text-xs">
            No resume documents found in Google Drive yet. Click "Save to Google Drive" on any resume above to back it up!
          </div>
        )}
      </div>
    </div>
  );
};
