const fs = require('fs');

const files = [
  'src/App.tsx',
  'src/components/SubjectTable.tsx',
  'src/components/GradeSettings.tsx',
  'src/components/SemesterForm.tsx',
  'src/components/PremiumSidebar.tsx',
  'src/components/DashboardCard.tsx',
  'src/components/CompactBadge.tsx'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  
  // Backgrounds
  content = content.replace(/bg-slate-950/g, 'bg-slate-50 dark:bg-slate-950');
  content = content.replace(/bg-slate-900/g, 'bg-white dark:bg-slate-900');
  content = content.replace(/bg-slate-800/g, 'bg-slate-100 dark:bg-slate-800');
  
  // Text colors
  content = content.replace(/text-white/g, 'text-slate-900 dark:text-white');
  content = content.replace(/text-slate-50\b/g, 'text-slate-900 dark:text-slate-50');
  content = content.replace(/text-slate-200/g, 'text-slate-700 dark:text-slate-200');
  content = content.replace(/text-slate-300/g, 'text-slate-600 dark:text-slate-300');
  content = content.replace(/text-slate-400/g, 'text-slate-500 dark:text-slate-400');
  
  // Borders
  content = content.replace(/border-white\/10/g, 'border-slate-200 dark:border-white/10');
  content = content.replace(/border-slate-700/g, 'border-slate-300 dark:border-slate-700');
  
  fs.writeFileSync(file, content, 'utf8');
  console.log('Fixed', file);
});
