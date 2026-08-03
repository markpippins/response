import React, { useState } from 'react';
import { X, FileText, Upload, CheckCircle, Trash2, Eye, Plus, Star } from 'lucide-react';
import { ResumeFile } from '../types';

interface ResumeManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumes: ResumeFile[];
  onAddResume: (resume: ResumeFile) => void;
  onDeleteResume: (id: string) => void;
  onSetDefault: (id: string) => void;
}

export const ResumeManagerModal: React.FC<ResumeManagerModalProps> = ({
  isOpen,
  onClose,
  resumes,
  onAddResume,
  onDeleteResume,
  onSetDefault,
}) => {
  const [selectedResume, setSelectedResume] = useState<ResumeFile | null>(resumes[0] || null);
  const [isUploading, setIsUploading] = useState(false);
  const [newResumeTitle, setNewResumeTitle] = useState('');
  const [newResumeSummary, setNewResumeSummary] = useState('');

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setTimeout(() => {
      const newResume: ResumeFile = {
        id: `res-${Date.now()}`,
        name: file.name,
        size: `${Math.round(file.size / 1024)} KB`,
        uploadDate: new Date().toISOString(),
        isDefault: resumes.length === 0,
        summary: newResumeSummary || `Senior Full-Stack & AI Systems Resume updated for ${file.name.replace(/\.[^/.]+$/, '')}`,
        textContent: `MARCUS PIPPINS\nSenior Full-Stack & AI Systems Engineer | San Francisco, CA | mpippins@gmail.com\n\nSUMMARY:\n${
          newResumeSummary || 'Senior Full-Stack engineer specializing in modern React 19, TypeScript, Vite, Google Cloud, and Gemini AI LLM workflows.'
        }\n\nEXPERIENCE:\n8+ years shipping production web applications and serverless cloud APIs.`,
      };
      onAddResume(newResume);
      setSelectedResume(newResume);
      setIsUploading(false);
      setNewResumeTitle('');
      setNewResumeSummary('');
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col md:flex-row max-h-[85vh]">
        {/* Left Column: Resume List */}
        <div className="w-full md:w-5/12 bg-slate-50 border-r border-slate-200 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-800 text-lg">My Resumes</h3>
            </div>
            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-semibold">
              {resumes.length} Attached
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            Attach these resumes to recruiter responses in 1-click. Set your default version for automated emails.
          </p>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-4">
            {resumes.map((res) => (
              <div
                key={res.id}
                onClick={() => setSelectedResume(res)}
                className={`p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedResume?.id === res.id
                    ? 'bg-white border-indigo-500 shadow-sm ring-1 ring-indigo-500'
                    : 'bg-white/80 border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-xs text-slate-800 truncate">
                      {res.name}
                    </span>
                  </div>
                  {res.isDefault && (
                    <span className="shrink-0 flex items-center gap-1 text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Default
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-2 text-[11px] text-slate-500">
                  <span>{res.size}</span>
                  <span>{new Date(res.uploadDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Upload New Resume */}
          <div className="border-t border-slate-200 pt-4">
            <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs shadow-sm cursor-pointer transition">
              <Upload className="w-4 h-4" />
              <span>{isUploading ? 'Uploading...' : 'Upload New Resume (PDF/DOCX)'}</span>
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        </div>

        {/* Right Column: Resume Preview & Actions */}
        <div className="w-full md:w-7/12 p-6 flex flex-col justify-between bg-white overflow-y-auto">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h4 className="font-bold text-slate-900 text-base">
                  {selectedResume?.name || 'No Resume Selected'}
                </h4>
                <p className="text-xs text-slate-500">
                  {selectedResume ? `Uploaded on ${new Date(selectedResume.uploadDate).toLocaleString()}` : ''}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedResume ? (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider block mb-1">
                    AI Summary (Used for generating recruiter emails)
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedResume.summary}
                  </p>
                </div>

                <div>
                  <span className="text-xs font-bold text-slate-700 block mb-2">
                    Parsed Text Content Preview
                  </span>
                  <div className="bg-slate-900 text-slate-200 p-4 rounded-xl font-mono text-xs overflow-y-auto max-h-56 leading-relaxed border border-slate-800 whitespace-pre-wrap">
                    {selectedResume.textContent}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Select a resume to view details and summary.</p>
              </div>
            )}
          </div>

          {/* Footer controls */}
          {selectedResume && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-6">
              <div className="flex items-center gap-2">
                {!selectedResume.isDefault && (
                  <button
                    onClick={() => onSetDefault(selectedResume.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-semibold text-xs transition"
                  >
                    <Star className="w-3.5 h-3.5" />
                    <span>Set as Default Resume</span>
                  </button>
                )}
                {selectedResume.isDefault && (
                  <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-emerald-600" /> Currently default for replies
                  </span>
                )}
              </div>

              {resumes.length > 1 && (
                <button
                  onClick={() => onDeleteResume(selectedResume.id)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 font-semibold text-xs transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
