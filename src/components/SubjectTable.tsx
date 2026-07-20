import { FiTrash2, FiCopy, FiAlertCircle } from 'react-icons/fi';
import { GradeScale, Subject } from '../types';
import { calculateSGPA } from '../utils';

interface SubjectTableProps {
  subjects: Subject[];
  gradeScale: GradeScale;
  updateSubject: (id: string, changes: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  duplicateSubject: (id: string) => void;
}

export default function SubjectTable({ subjects, gradeScale, updateSubject, deleteSubject, duplicateSubject }: SubjectTableProps) {
  const { subjectResults } = calculateSGPA(subjects, gradeScale);

  return (
    <div className="space-y-6">
      {subjectResults.map((result, index) => {
        const safeName = typeof result.name === 'string' ? result.name : '';
        const safeCredits = typeof result.credits === 'number' && Number.isFinite(result.credits) ? result.credits : 0;
        const safeInternal = typeof result.internal === 'number' && Number.isFinite(result.internal) ? result.internal : 0;
        const safeInternalMax = typeof result.internalMax === 'number' && Number.isFinite(result.internalMax) ? result.internalMax : 50;
        const safeExternal = typeof result.external === 'number' && Number.isFinite(result.external) ? result.external : 0;
        const safeExternalMax = typeof result.externalMax === 'number' && Number.isFinite(result.externalMax) ? result.externalMax : 50;
        const safeNoExternal = typeof result.noExternal === 'boolean' ? result.noExternal : false;

        const isNameEmpty = safeName.trim() === '';
        const isCreditsInvalid = safeCredits <= 0 || isNaN(safeCredits);
        const isInternalMaxInvalid = safeInternalMax <= 0 || isNaN(safeInternalMax);
        const isInternalInvalid = safeInternal < 0 || safeInternal > safeInternalMax || isNaN(safeInternal);
        const isExternalMaxInvalid = !safeNoExternal && (safeExternalMax <= 0 || isNaN(safeExternalMax));
        const isExternalInvalid = !safeNoExternal && (safeExternal < 0 || safeExternal > safeExternalMax || isNaN(safeExternal));

        // Note: ts infers internalPercentage and externalPercentage from calculateSGPA.
        // If not available on the type, we cast to any.
        const internalPercent = (result as any).internalPercentage;
        const externalPercent = (result as any).externalPercentage;

        return (
          <div key={result.id} className="glass-card overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 p-6 flex flex-col gap-6">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 pb-4">
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Subject {index + 1}</h3>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => duplicateSubject(result.id)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 transition hover:border-emerald-300 hover:text-slate-900 dark:text-white">
                  <FiCopy /> Copy
                </button>
                <button type="button" onClick={() => deleteSubject(result.id)} className="inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200 transition hover:border-red-400/30 hover:bg-red-500/20 hover:text-slate-900 dark:text-white">
                  <FiTrash2 /> Delete
                </button>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <label className="space-y-2 text-slate-700 dark:text-slate-200 flex flex-col">
                <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">Subject Name</span>
                <input
                  value={safeName}
                  onChange={(event) => updateSubject(result.id, { name: event.target.value })}
                  placeholder="e.g. Physics"
                  className={`w-full rounded-3xl border ${isNameEmpty ? 'border-red-500/50' : 'border-slate-300 dark:border-slate-700'} bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none transition duration-150 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20`}
                />
                {isNameEmpty && <p className="text-xs text-red-400 flex items-center gap-1 mt-1"><FiAlertCircle /> Subject Name cannot be empty.</p>}
              </label>

              <label className="space-y-2 text-slate-700 dark:text-slate-200 flex flex-col">
                <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">Subject Credits</span>
                <input
                  type="number"
                  step="any"
                  value={String(safeCredits)}
                  onChange={(event) => updateSubject(result.id, { credits: event.target.value === '' ? 0 : parseFloat(event.target.value) })}
                  placeholder="3"
                  className={`w-full rounded-3xl border ${isCreditsInvalid ? 'border-red-500/50' : 'border-slate-300 dark:border-slate-700'} bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none transition duration-150 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20`}
                />
                {isCreditsInvalid && <p className="text-xs text-red-400 flex items-center gap-1 mt-1"><FiAlertCircle /> Subject Credits must be greater than 0.</p>}
              </label>

              <label className="space-y-2 text-slate-700 dark:text-slate-200 flex flex-col">
                <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">Internal Obtained Marks</span>
                <input
                  type="number"
                  step="any"
                  value={String(safeInternal)}
                  onChange={(event) => updateSubject(result.id, { internal: event.target.value === '' ? 0 : parseFloat(event.target.value) })}
                  placeholder="0"
                  className={`w-full rounded-3xl border ${isInternalInvalid ? 'border-red-500/50' : 'border-slate-300 dark:border-slate-700'} bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none transition duration-150 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20`}
                />
                {isInternalInvalid && <p className="text-xs text-red-400 flex items-center gap-1 mt-1"><FiAlertCircle /> Cannot be negative or exceed maximum marks.</p>}
              </label>

              <label className="space-y-2 text-slate-700 dark:text-slate-200 flex flex-col">
                <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">Internal Maximum Marks</span>
                <input
                  type="number"
                  step="any"
                  value={String(safeInternalMax)}
                  onChange={(event) => updateSubject(result.id, { internalMax: event.target.value === '' ? 0 : parseFloat(event.target.value) })}
                  placeholder="50"
                  className={`w-full rounded-3xl border ${isInternalMaxInvalid ? 'border-red-500/50' : 'border-slate-300 dark:border-slate-700'} bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none transition duration-150 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20`}
                />
                {isInternalMaxInvalid && <p className="text-xs text-red-400 flex items-center gap-1 mt-1"><FiAlertCircle /> Maximum marks must be greater than 0.</p>}
              </label>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400 block">External Exam?</span>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`external-${result.id}`}
                    checked={!safeNoExternal}
                    onChange={() => updateSubject(result.id, { noExternal: false })}
                    className="w-4 h-4 text-emerald-400 bg-white dark:bg-slate-900 border-slate-600 focus:ring-emerald-400"
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Yes</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={`external-${result.id}`}
                    checked={safeNoExternal}
                    onChange={() => updateSubject(result.id, { noExternal: true, external: 0 })}
                    className="w-4 h-4 text-emerald-400 bg-white dark:bg-slate-900 border-slate-600 focus:ring-emerald-400"
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">No</span>
                </label>
              </div>
            </div>

            {!result.noExternal && (
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="space-y-2 text-slate-700 dark:text-slate-200 flex flex-col">
                  <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">External Obtained Marks</span>
                  <input
                    type="number"
                    step="any"
                    value={String(safeExternal)}
                    onChange={(event) => updateSubject(result.id, { external: event.target.value === '' ? 0 : parseFloat(event.target.value) })}
                    placeholder="0"
                    className={`w-full rounded-3xl border ${isExternalInvalid ? 'border-red-500/50' : 'border-slate-300 dark:border-slate-700'} bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none transition duration-150 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20`}
                  />
                  {isExternalInvalid && <p className="text-xs text-red-400 flex items-center gap-1 mt-1"><FiAlertCircle /> Cannot be negative or exceed maximum marks.</p>}
                </label>

                <label className="space-y-2 text-slate-700 dark:text-slate-200 flex flex-col">
                  <span className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">External Maximum Marks</span>
                  <input
                    type="number"
                    step="any"
                    value={String(safeExternalMax)}
                    onChange={(event) => updateSubject(result.id, { externalMax: event.target.value === '' ? 0 : parseFloat(event.target.value) })}
                    placeholder="50"
                    className={`w-full rounded-3xl border ${isExternalMaxInvalid ? 'border-red-500/50' : 'border-slate-300 dark:border-slate-700'} bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none transition duration-150 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20`}
                  />
                  {isExternalMaxInvalid && <p className="text-xs text-red-400 flex items-center gap-1 mt-1"><FiAlertCircle /> Maximum marks must be greater than 0.</p>}
                </label>
              </div>
            )}

            <div className="mt-2 rounded-3xl border border-emerald-400/20 bg-emerald-400/5 p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-300 mb-5 font-bold">Live Summary</p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Total</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.total} <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/ {result.maxTotal}</span></p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Percentage</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.percentage}%</p>
                  <div className="text-[10px] text-slate-500 mt-2 font-medium">
                    Int: {internalPercent}% { !safeNoExternal && `| Ext: ${externalPercent}%` }
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Grade</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.grade}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Grade Point</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.gradePoint}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
