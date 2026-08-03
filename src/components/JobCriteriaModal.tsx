import React, { useState } from 'react';
import { X, Sliders, Plus, Trash2, Check, Sparkles, MapPin, DollarSign, Briefcase } from 'lucide-react';
import { JobCriteria } from '../types';

interface JobCriteriaModalProps {
  isOpen: boolean;
  onClose: () => void;
  criteria: JobCriteria;
  onSaveCriteria: (newCriteria: JobCriteria) => void;
}

export const JobCriteriaModal: React.FC<JobCriteriaModalProps> = ({
  isOpen,
  onClose,
  criteria,
  onSaveCriteria,
}) => {
  const [targetRoles, setTargetRoles] = useState<string[]>(criteria.targetRoles);
  const [keywords, setKeywords] = useState<string[]>(criteria.keywords);
  const [locations, setLocations] = useState<string[]>(criteria.locations);
  const [minSalary, setMinSalary] = useState(criteria.minSalary);
  const [remoteOnly, setRemoteOnly] = useState(criteria.remoteOnly);
  const [excludeKeywords, setExcludeKeywords] = useState<string[]>(criteria.excludeKeywords);

  const [newRole, setNewRole] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newExclude, setNewExclude] = useState('');

  if (!isOpen) return null;

  const handleAddItem = (
    value: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    setInput: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const trimmed = value.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
      setInput('');
    }
  };

  const handleRemoveItem = (index: number, list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    setList(list.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSaveCriteria({
      targetRoles,
      keywords,
      locations,
      minSalary,
      remoteOnly,
      excludeKeywords,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-900 text-lg">AI Job Match Criteria</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-xs text-indigo-900 leading-relaxed">
              Gemini AI uses these criteria to score incoming recruiter emails from your inbox from 0 to 100, automatically categorize opportunities, and tailor your email responses.
            </p>
          </div>

          {/* Target Roles */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Target Job Titles
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {targetRoles.map((role, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200"
                >
                  {role}
                  <button
                    onClick={() => handleRemoveItem(i, targetRoles, setTargetRoles)}
                    className="hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Staff Frontend Engineer, Full-Stack AI Lead"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddItem(newRole, targetRoles, setTargetRoles, setNewRole)}
                className="flex-1 px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                onClick={() => handleAddItem(newRole, targetRoles, setTargetRoles, setNewRole)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-medium hover:bg-slate-800 transition"
              >
                Add Role
              </button>
            </div>
          </div>

          {/* Target Keywords */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Target Technologies & Keywords
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {keywords.map((kw, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-50 text-cyan-800 text-xs font-semibold border border-cyan-200"
                >
                  {kw}
                  <button
                    onClick={() => handleRemoveItem(i, keywords, setKeywords)}
                    className="hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. React, TypeScript, Gemini, Cloud Run, Tailwind"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddItem(newKeyword, keywords, setKeywords, setNewKeyword)}
                className="flex-1 px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                onClick={() => handleAddItem(newKeyword, keywords, setKeywords, setNewKeyword)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-medium hover:bg-slate-800 transition"
              >
                Add Keyword
              </button>
            </div>
          </div>

          {/* Min Salary & Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Minimum Expected Salary / Compensation
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={minSalary}
                  onChange={(e) => setMinSalary(e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="$160,000 / year"
                />
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Locations & Remote Policy
              </label>
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="remoteOnly"
                  checked={remoteOnly}
                  onChange={(e) => setRemoteOnly(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-slate-300"
                />
                <label htmlFor="remoteOnly" className="text-xs font-semibold text-slate-800 cursor-pointer">
                  Strictly Remote Roles Only
                </label>
              </div>
            </div>
          </div>

          {/* Locations List */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Preferred Office / Hybrid Locations
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {locations.map((loc, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200"
                >
                  <MapPin className="w-3 h-3" />
                  {loc}
                  <button
                    onClick={() => handleRemoveItem(i, locations, setLocations)}
                    className="hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. San Francisco, CA, New York, NY, Remote"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                onKeyDown={(e) =>
                  e.key === 'Enter' && handleAddItem(newLocation, locations, setLocations, setNewLocation)
                }
                className="flex-1 px-3.5 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                onClick={() => handleAddItem(newLocation, locations, setLocations, setNewLocation)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-medium hover:bg-slate-800 transition"
              >
                Add Location
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Job Criteria</span>
          </button>
        </div>
      </div>
    </div>
  );
};
