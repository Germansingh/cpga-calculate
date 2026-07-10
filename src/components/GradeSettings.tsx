import { GradeScale } from '../types';

interface GradeSettingsProps {
  gradeScale: GradeScale;
  setGradeScale: (scale: GradeScale) => void;
}

export default function GradeSettings({ gradeScale, setGradeScale }: GradeSettingsProps) {
  const updateStep = (index: number, key: 'min' | 'max' | 'gradePoint', value: number) => {
    const updated = gradeScale.map((step, idx) => idx === index ? { ...step, [key]: value } : step);
    setGradeScale(updated);
  };

  return (
    <article className="glass-card rounded-3xl p-6">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Grade Mapping</h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Configure the grade boundaries and points used for SGPA calculation.</p>
      <div className="mt-4 space-y-3">
        {gradeScale.map((step, index) => (
          <div key={step.grade} className="grid gap-3 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-4 sm:grid-cols-[120px_1fr]">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{step.grade}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Points {step.gradePoint}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Min %</span>
                <input type="number" min={0} max={100} value={step.min} onChange={(event) => updateStep(index, 'min', Number(event.target.value))} className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/80 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20" />
              </label>
              <label className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Max %</span>
                <input type="number" min={0} max={100} value={step.max} onChange={(event) => updateStep(index, 'max', Number(event.target.value))} className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/80 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20" />
              </label>
              <label className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>GP</span>
                <input type="number" min={0} max={10} value={step.gradePoint} onChange={(event) => updateStep(index, 'gradePoint', Number(event.target.value))} className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/80 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300 focus:ring-2 focus:ring-emerald-200/20" />
              </label>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
