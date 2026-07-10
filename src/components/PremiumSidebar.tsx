import { FiAward, FiBarChart2, FiBox, FiLayers, FiPlusCircle, FiSave, FiSettings, FiUser } from 'react-icons/fi';

const navItems = [
  { label: 'Dashboard', icon: FiBarChart2, active: true },
  { label: 'Subjects', icon: FiBox },
  { label: 'Semesters', icon: FiLayers },
  { label: 'Grade Rules', icon: FiAward },
  { label: 'Export', icon: FiSave },
  { label: 'Backup', icon: FiPlusCircle },
  { label: 'Settings', icon: FiSettings },
  { label: 'Profile', icon: FiUser }
];

interface PremiumSidebarProps {
  collapsed?: boolean;
}

export default function PremiumSidebar({ collapsed = false }: PremiumSidebarProps) {
  return (
    <aside className={`hidden h-full shrink-0 overflow-hidden rounded-[28px] border border-slate-200/10 bg-white/95 shadow-[0_30px_80px_-28px_rgba(15,23,42,0.25)] backdrop-blur-xl lg:flex ${collapsed ? 'w-24' : 'w-72'}`}>
      <div className={`flex items-center gap-3 border-b border-slate-200/10 px-6 py-6 transition-all ${collapsed ? 'justify-center' : ''}`}>
        <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white shadow-soft">
          <FiBarChart2 className="h-6 w-6" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">Campus Suite</p>
            <h2 className="text-lg font-semibold text-slate-950">Academic HQ</h2>
          </div>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-2 px-4 py-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              className={`group flex w-full items-center gap-4 rounded-3xl px-4 py-3 text-left transition ${item.active ? 'bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition group-hover:bg-slate-200">
                <Icon className="h-5 w-5" />
              </span>
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="border-t border-slate-200/10 px-6 py-6">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">New update</p>
          <p className="mt-3 text-sm font-semibold text-slate-950">Campus AI assistant is ready.</p>
        </div>
      )}
    </aside>
  );
}
