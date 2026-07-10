interface CompactBadgeProps {
  label: string;
  tone?: 'blue' | 'emerald' | 'amber' | 'red';
}

const toneClasses: Record<NonNullable<CompactBadgeProps['tone']>, string> = {
  blue: 'bg-blue-50 text-blue-700 ring-blue-100',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  red: 'bg-red-50 text-red-700 ring-red-100'
};

export default function CompactBadge({ label, tone = 'blue' }: CompactBadgeProps) {
  return <span className={`inline-flex items-center rounded-full border border-transparent px-3 py-1 text-xs font-semibold shadow-sm ring-1 ${toneClasses[tone]}`}>{label}</span>;
}
