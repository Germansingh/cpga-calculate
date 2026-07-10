import { SemesterData } from '../types';
import { FiTrash2 } from 'react-icons/fi';

interface SemesterFormProps {
  semester: SemesterData;
  updateSemester: (id: string, changes: Partial<SemesterData>) => void;
  removeSemester: (id: string) => void;
}

export default function SemesterForm({ semester, updateSemester, removeSemester }: SemesterFormProps) {
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{semester.name}</h3>
        <button type="button" onClick={() => removeSemester(semester.id)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 px-3 py-2 text-sm font-medium text-slate-100 transition hover:border-emerald-300 hover:bg-white dark:bg-slate-900/80">
          <FiTrash2 /> Remove
        </button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">SGPA</span>
          <input type="number" min="0" max="10" step="0.01" value={semester.sgpa} onChange={(event) => updateSemester(semester.id, { sgpa: Number(event.target.value) })} className="w-full rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20" />
        </label>
        <label className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Credits</span>
          <input type="number" min="0" value={semester.credits} onChange={(event) => updateSemester(semester.id, { credits: Number(event.target.value) })} className="w-full rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/80 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20" />
        </label>
      </div>
    </div>
  );
}
