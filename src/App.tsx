import { useEffect, useMemo, useState } from 'react';
import Tesseract from 'tesseract.js';
import { FiBarChart2, FiDownload, FiFileText, FiMoon, FiPlus, FiSun } from 'react-icons/fi';
import GradeSettings from './components/GradeSettings';
import PremiumSidebar from './components/PremiumSidebar';
import SemesterForm from './components/SemesterForm';
import SubjectTable from './components/SubjectTable';
import { GradeScale, SemesterData, Subject } from './types';
import { defaultGradeScale, calculateSGPA, calculateCGPA, formatNumber, validateNumber } from './utils';

const initialSubjects: Subject[] = [
  {
    id: crypto.randomUUID(),
    code: 'MATH101',
    name: 'Mathematics',
    credits: 4,
    internalMax: 50,
    internal: 36,
    externalMax: 50,
    external: 48,
    noExternal: false
  },
  {
    id: crypto.randomUUID(),
    code: 'PHYS101',
    name: 'Physics',
    credits: 3,
    internalMax: 50,
    internal: 32,
    externalMax: 50,
    external: 42,
    noExternal: false
  }
];

const initialSemesters: SemesterData[] = [
  { id: crypto.randomUUID(), name: 'Semester 1', sgpa: 8.2, credits: 21 }
];

const normalizeSubject = (subject: Partial<Subject> | undefined): Subject => ({
  id: subject?.id ?? crypto.randomUUID(),
  code: subject?.code ?? '',
  name: subject?.name ?? '',
  credits: typeof subject?.credits === 'number' && Number.isFinite(subject.credits) ? subject.credits : 3,
  internal: typeof subject?.internal === 'number' && Number.isFinite(subject.internal) ? subject.internal : 0,
  internalMax: typeof subject?.internalMax === 'number' && Number.isFinite(subject.internalMax) ? subject.internalMax : 50,
  external: typeof subject?.external === 'number' && Number.isFinite(subject.external) ? subject.external : 0,
  externalMax: typeof subject?.externalMax === 'number' && Number.isFinite(subject.externalMax) ? subject.externalMax : 50,
  noExternal: typeof subject?.noExternal === 'boolean' ? subject.noExternal : false
});

const normalizeSubjects = (value: unknown): Subject[] => {
  if (!Array.isArray(value)) return initialSubjects;
  return value.map((subject) => normalizeSubject(subject as Partial<Subject>));
};

function App() {
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('sgpaSubjects');
    if (!saved) return initialSubjects;

    try {
      const parsed = JSON.parse(saved);
      return normalizeSubjects(parsed);
    } catch {
      return initialSubjects;
    }
  });
  const [semesters, setSemesters] = useState<SemesterData[]>(() => {
    const saved = localStorage.getItem('cgpaSemesters');
    return saved ? JSON.parse(saved) : initialSemesters;
  });
  const [gradeScale, setGradeScale] = useState<GradeScale>(() => {
    const saved = localStorage.getItem('gradeScale');
    return saved ? JSON.parse(saved) : defaultGradeScale;
  });
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });
  const [activeTab, setActiveTab] = useState<'sgpa' | 'cgpa'>('sgpa');
  const [ocrStatus, setOcrStatus] = useState('Ready to scan');
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrPreview, setOcrPreview] = useState<Subject[]>([]);
  const [ocrImage, setOcrImage] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState(() => {
    const saved = localStorage.getItem('studentInfo');
    return saved
      ? JSON.parse(saved)
      : {
          name: 'Ava Rose',
          studentId: 'STU-2026-01',
          program: 'B.Sc. Computer Science',
          semester: 'Semester 1'
        };
  });

  useEffect(() => {
    localStorage.setItem('studentInfo', JSON.stringify(studentInfo));
  }, [studentInfo]);

  const updateStudentInfo = (field: keyof typeof studentInfo, value: string) => {
    setStudentInfo((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    localStorage.setItem('sgpaSubjects', JSON.stringify(subjects.map((subject) => normalizeSubject(subject))));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('cgpaSemesters', JSON.stringify(semesters));
  }, [semesters]);

  useEffect(() => {
    localStorage.setItem('gradeScale', JSON.stringify(gradeScale));
  }, [gradeScale]);

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const summary = useMemo(() => calculateSGPA(subjects, gradeScale), [subjects, gradeScale]);
  const cgpa = useMemo(() => calculateCGPA(semesters), [semesters]);

  const updateSubject = (id: string, changes: Partial<Subject>) => {
    setSubjects((prev) => prev.map((subject) => (subject.id === id ? { ...subject, ...changes } : subject)));
  };

  const addSubject = () => {
    setSubjects((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: '',
        credits: 3,
        internalMax: 50,
        internal: 0,
        externalMax: 50,
        external: 0,
        noExternal: false
      }
    ]);
  };

  const deleteSubject = (id: string) => {
    setSubjects((prev) => prev.filter((subject) => subject.id !== id));
  };

  const duplicateSubject = (id: string) => {
    const source = subjects.find((subject) => subject.id === id);
    if (!source) return;
    setSubjects((prev) => [
      ...prev,
      {
        ...source,
        id: crypto.randomUUID()
      }
    ]);
  };

  const addSemester = () => {
    setSemesters((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: `Semester ${prev.length + 1}`, sgpa: 0, credits: 0 }
    ]);
  };

  const updateSemester = (id: string, changes: Partial<SemesterData>) => {
    setSemesters((prev) => prev.map((semester) => (semester.id === id ? { ...semester, ...changes } : semester)));
  };

  const removeSemester = (id: string) => {
    setSemesters((prev) => prev.filter((semester) => semester.id !== id));
  };



  const parseOcrText = (text: string) => {
    const cleanText = text.replace(/([0-9])O([0-9]|\b)/g, '$10$2'); 
    const lines = cleanText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 3);

    const parsed: Subject[] = [];
    for (const line of lines) {
      const numbers = [...line.matchAll(/\b\d+(?:\.\d+)?\b/g)].map((match) => Number(match[0]));
      const hasNoExternal = /no[\s_-]*ext|no[\s_-]*exam|external\s*not|absent/i.test(line);
      
      if (numbers.length < 1) continue;

      let credits = 3;
      let internal = 0;
      let external = 0;
      
      const potentialMarks = numbers.filter(n => n > 10 && n <= 150);
      const potentialCredits = numbers.find(n => n > 0 && n <= 10) || 3;
      
      credits = potentialCredits;
      
      if (potentialMarks.length >= 2) {
         internal = potentialMarks[0];
         external = potentialMarks[1];
      } else if (potentialMarks.length === 1) {
         internal = potentialMarks[0];
         external = 0;
      } else if (numbers.length >= 2) {
         internal = numbers[numbers.length - 2];
         external = numbers[numbers.length - 1];
      }

      let name = line.replace(/\b\d+(?:\.\d+)?\b/g, '')
        .replace(/no[\s_-]*ext|no[\s_-]*exam|external\s*not/gi, '')
        .replace(/[^a-zA-Z\s&-]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
        
      if (!name) name = 'Unknown Subject';

      parsed.push({
        id: crypto.randomUUID(),
        name,
        credits: validateNumber(credits, 0, 10),
        internalMax: hasNoExternal ? 50 : 50,
        internal: validateNumber(internal, 0, 100),
        externalMax: hasNoExternal ? 0 : 50,
        external: hasNoExternal ? 0 : validateNumber(external, 0, 100),
        noExternal: hasNoExternal || potentialMarks.length < 2
      });
    }

    return parsed;
  };

  const scanMarksFromPhoto = async (file: File) => {
    setOcrLoading(true);
    setOcrStatus('Scanning image for marks...');
    setOcrImage(URL.createObjectURL(file));
    setOcrPreview([]);

    try {
      const { data } = await Tesseract.recognize(file, 'eng', {
        logger: (message) => {
          if (message.status === 'recognizing text') {
            setOcrStatus(`Recognizing text (${Math.round((message.progress || 0) * 100)}%)`);
          }
        }
      });
      const parsed = parseOcrText(data.text);
      setOcrPreview(parsed);
      setOcrStatus(parsed.length ? `Detected ${parsed.length} rows of marks` : 'No valid marks found in the image');
    } catch (error) {
      console.error(error);
      setOcrStatus('OCR failed. Try a clearer photo or scan.');
    } finally {
      setOcrLoading(false);
    }
  };

  const applyOcrSubjects = () => {
    if (!ocrPreview.length) return;
    setSubjects((prev) => [...prev, ...ocrPreview]);
    setOcrPreview([]);
    setOcrStatus('Parsed marks added to subjects');
  };

  const exportPDF = async () => {
    const html = `
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>SGPA Report</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; background: #f8fafc; margin: 0; }
          .container { max-width: 900px; margin: 0 auto; background: #fff; padding: 40px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
          .header { text-align: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 24px; margin-bottom: 32px; }
          .header h1 { margin: 0; color: #0f172a; font-size: 32px; font-weight: 700; letter-spacing: -0.025em; }
          .header p { margin: 8px 0 0; color: #64748b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600; }
          .student-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; margin-bottom: 32px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
          .student-card div { display: flex; flex-direction: column; gap: 4px; }
          .label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em; }
          .value { font-size: 16px; color: #0f172a; font-weight: 500; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 32px; font-size: 14px; }
          th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #e2e8f0; }
          th { background: #f1f5f9; color: #475569; font-weight: 600; text-transform: uppercase; font-size: 12px; letter-spacing: 0.05em; }
          td { color: #334155; }
          .summary-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
          .summary-card { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 24px; text-align: center; }
          .summary-card.highlight { background: #10b981; border-color: #059669; color: #fff; }
          .summary-card .s-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #166534; }
          .summary-card.highlight .s-label { color: #d1fae5; }
          .summary-card .s-val { font-size: 32px; font-weight: 700; margin-top: 8px; color: #15803d; }
          .summary-card.highlight .s-val { color: #fff; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Official SGPA Results</h1>
            <p>Academic Performance Report</p>
          </div>
          <div class="student-card">
            <div><span class="label">Name</span><span class="value">${studentInfo.name}</span></div>
            <div><span class="label">Student ID</span><span class="value">${studentInfo.studentId}</span></div>
            <div><span class="label">Program</span><span class="value">${studentInfo.program}</span></div>
            <div><span class="label">Semester</span><span class="value">${studentInfo.semester}</span></div>
          </div>
          <table>
            <thead>
              <tr>${['Subject Name','Total Marks','Credits','Internal','External','Total','Grade','Pts'].map((h) => `<th>${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${subjects.map((subject) => {
                const { total, grade, gradePoint, maxTotal } = calculateSGPA([subject], gradeScale, true).subjectResults[0];
                return `<tr>${[subject.name, maxTotal, subject.credits, subject.internal, subject.noExternal ? 'N/A' : subject.external, total, grade, gradePoint].map((value) => `<td>${value}</td>`).join('')}</tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="summary-cards">
            <div class="summary-card">
              <div class="s-label">Total Credits</div>
              <div class="s-val">${summary.totalCredits}</div>
            </div>
            <div class="summary-card">
              <div class="s-label">Grade Points</div>
              <div class="s-val">${formatNumber(summary.totalGradePoints)}</div>
            </div>
            <div class="summary-card highlight">
              <div class="s-label">Final SGPA</div>
              <div class="s-val">${formatNumber(summary.sgpa)}</div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50">
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_36%)] blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <header className="mb-10 rounded-[2rem] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-8 shadow-[0_35px_120px_-42px_rgba(15,23,42,0.9)] backdrop-blur-xl">
            <div className="grid gap-8 xl:grid-cols-[1.5fr_1fr] xl:items-center">
              <div className="space-y-5">
                <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">Academic Intelligence</p>
                <h1 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">SGPA & CGPA Calculator</h1>
                <p className="max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">A premium dashboard for semester grade management, calculation, and reporting with elegant spacing, glassmorphism, and polished interactions.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <button type="button" onClick={() => setDarkMode(!darkMode)} className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 px-5 py-3 text-sm font-medium text-slate-100 transition hover:border-emerald-300 hover:text-slate-900 dark:text-white">
                  {darkMode ? <FiSun /> : <FiMoon />}
                  {darkMode ? 'Light Mode' : 'Dark Mode'}
                </button>
                <button onClick={exportPDF} className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-100 dark:bg-slate-50/10 px-5 py-3 text-sm font-semibold text-slate-900 dark:text-white transition hover:bg-slate-200 dark:hover:bg-slate-50/20 hover:text-slate-900 dark:hover:text-white">
                  <FiFileText /> Export PDF
                </button>
              </div>
            </div>
          </header>

          <section className="grid gap-6 xl:grid-cols-[1.3fr_1fr] mb-8">
            <article className="glass-card p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-emerald-300">Student Profile</p>
                  <h2 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">Academic Identity</h2>
                </div>
                <p className="max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">Enter your student details once and keep your dashboard personalized across visits.</p>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Name</span>
                  <input value={studentInfo.name} onChange={(event) => updateStudentInfo('name', event.target.value)} placeholder="Your Name" className="h-14 w-full rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-4 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300" />
                </label>
                <label className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Student ID</span>
                  <input value={studentInfo.studentId} onChange={(event) => updateStudentInfo('studentId', event.target.value)} placeholder="STU-2026-01" className="h-14 w-full rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-4 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300" />
                </label>
                <label className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Program</span>
                  <input value={studentInfo.program} onChange={(event) => updateStudentInfo('program', event.target.value)} placeholder="Program" className="h-14 w-full rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-4 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300" />
                </label>
                <label className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Semester</span>
                  <input value={studentInfo.semester} onChange={(event) => updateStudentInfo('semester', event.target.value)} placeholder="Semester 1" className="h-14 w-full rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-4 text-sm text-slate-900 dark:text-white outline-none transition focus:border-emerald-300" />
                </label>
              </div>
            </article>

            <div className="grid gap-6">
              <div className="glass-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Academic Overview</p>
                    <h3 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">Performance Snapshot</h3>
                  </div>
                  <div className="rounded-3xl bg-emerald-400/15 px-4 py-2 text-xs uppercase tracking-[0.24em] text-emerald-200">Live</div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Total Credits</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{summary.totalCredits}</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Grade Points</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{formatNumber(summary.totalGradePoints)}</p>
                  </div>
                </div>
                <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Current SGPA</p>
                  <p className="mt-3 text-4xl font-semibold text-slate-900 dark:text-white">{formatNumber(summary.sgpa)}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">This value reflects the weighted grade average for your current subjects.</p>
                </div>
              </div>
              <div className="glass-card p-6">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">Student</p>
                <div className="mt-5 grid gap-3 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5">
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Name</p>
                    <p className="mt-2 text-base font-medium text-slate-900 dark:text-white">{studentInfo.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Program</p>
                    <p className="mt-2 text-base font-medium text-slate-900 dark:text-white">{studentInfo.program}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Semester</p>
                    <p className="mt-2 text-base font-medium text-slate-900 dark:text-white">{studentInfo.semester}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/80 p-4 shadow-[0_25px_70px_-28px_rgba(15,23,42,0.8)] mb-8">
            <div className="flex items-center justify-center gap-3 rounded-full bg-slate-50 dark:bg-slate-950/80 p-1">
              <button type="button" onClick={() => setActiveTab('sgpa')} className={`rounded-full px-6 py-3 text-sm font-semibold transition ${activeTab === 'sgpa' ? 'bg-emerald-400 text-slate-950 shadow-soft' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'}`}>
                SGPA Builder
              </button>
              <button type="button" onClick={() => setActiveTab('cgpa')} className={`rounded-full px-6 py-3 text-sm font-semibold transition ${activeTab === 'cgpa' ? 'bg-emerald-400 text-slate-950 shadow-soft' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:text-white'}`}>
                CGPA Analyzer
              </button>
            </div>
          </section>

          {activeTab === 'sgpa' ? (
            <div className="grid gap-6 xl:grid-cols-[1.55fr_0.95fr]">
              <article className="glass-card p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-emerald-500 dark:text-emerald-300">SGPA Dashboard</p>
                    <h2 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">Subject Workflow</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Manage your semester subjects with elegant controls, instant totals, and seamless grade updates.</p>
                  </div>
                </div>

                <div className="mt-6">
                  <SubjectTable subjects={subjects} gradeScale={gradeScale} updateSubject={updateSubject} deleteSubject={deleteSubject} duplicateSubject={duplicateSubject} />
                </div>
                
                <div className="mt-6 flex justify-center">
                  <button onClick={addSubject} className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-900 dark:text-slate-950 transition hover:bg-emerald-300 shadow-soft">
                    <FiPlus /> Add Another Subject
                  </button>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Total Subjects</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{subjects.length}</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Total Credits</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{summary.totalCredits}</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Weighted Points</p>
                    <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{formatNumber(summary.totalGradePoints)}</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[2rem] border border-slate-200 dark:border-white/10 bg-gradient-to-br from-slate-800/80 to-slate-900/85 p-6 shadow-soft">
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Live SGPA</p>
                    <p className="mt-4 text-5xl font-semibold text-slate-900 dark:text-white">{formatNumber(summary.sgpa)}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">Your current SGPA based on entered subjects and grading scale.</p>
                  </div>
                  <div className="rounded-[2rem] border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-6">
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Calculation Notes</p>
                    <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                      <li>Internal and external marks are weighted per subject.</li>
                      <li>No-external subjects are treated as complete on internal score.</li>
                      <li>Grade scale changes recalculate all subject grades instantly.</li>
                    </ul>
                  </div>
                </div>
              </article>

              <aside className="space-y-6">
                <article className="glass-card p-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Results Capture</p>
                    <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">OCR Import</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Upload a result image and convert marks into subject entries instantly.</p>
                  </div>
                  <div className="mt-6 space-y-4">
                    <label className="block rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5 text-center text-sm text-slate-600 dark:text-slate-300 transition hover:border-emerald-300">
                      <span className="font-medium text-slate-900 dark:text-white">Select Image</span>
                      <input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && scanMarksFromPhoto(event.target.files[0])} className="mt-3 w-full cursor-pointer bg-transparent text-slate-700 dark:text-slate-200 outline-none" />
                    </label>
                    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5 text-sm text-slate-600 dark:text-slate-300">
                      <p className="font-medium text-slate-900 dark:text-white">OCR Status</p>
                      <p className="mt-2 text-slate-500 dark:text-slate-400">{ocrStatus}</p>
                    </div>
                    {ocrImage && (
                      <div className="space-y-4 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-4">
                        <img src={ocrImage} alt="OCR preview" className="h-48 w-full rounded-3xl object-cover" />
                        <div className="flex flex-wrap items-center gap-3">
                          <button type="button" disabled={ocrLoading} onClick={applyOcrSubjects} className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50">
                            Apply Detected Marks
                          </button>
                          <span className="text-sm text-slate-500 dark:text-slate-400">Detected rows: {ocrPreview.length}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
                <GradeSettings gradeScale={gradeScale} setGradeScale={setGradeScale} />
              </aside>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
              <article className="glass-card p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">CGPA Section</p>
                    <h2 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">Semester Tracking</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Add each semester’s SGPA and credits to calculate cumulative results.</p>
                  </div>
                  <button onClick={addSemester} className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300">
                    <FiPlus /> Add Semester
                  </button>
                </div>
                <div className="mt-6 space-y-4">
                  {semesters.map((semester) => (
                    <SemesterForm key={semester.id} semester={semester} updateSemester={updateSemester} removeSemester={removeSemester} />
                  ))}
                </div>
                <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5 text-sm text-slate-600 dark:text-slate-300">
                  <p className="font-medium text-slate-900 dark:text-white">CGPA formula</p>
                  <p className="mt-2 leading-6 text-slate-500 dark:text-slate-400">CGPA = Σ(SGPA × Credits) ÷ Σ(Credits). Use semester projections for long-term planning.</p>
                </div>
              </article>
              <aside className="space-y-6">
                <article className="glass-card p-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Cumulative Insights</p>
                    <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-white">Academic Performance</h3>
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5 text-sm text-slate-600 dark:text-slate-300">
                      <p className="text-slate-500 dark:text-slate-400">Overall CGPA</p>
                      <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{formatNumber(cgpa)}</p>
                    </div>
                    <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5 text-sm text-slate-600 dark:text-slate-300">
                      <p className="text-slate-500 dark:text-slate-400">Semesters</p>
                      <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{semesters.length}</p>
                    </div>
                    <div className="sm:col-span-2 rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/70 p-5 text-sm text-slate-600 dark:text-slate-300">
                      <p className="text-slate-500 dark:text-slate-400">Total Credits</p>
                      <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{semesters.reduce((sum, semester) => sum + semester.credits, 0)}</p>
                    </div>
                  </div>
                </article>
                <GradeSettings gradeScale={gradeScale} setGradeScale={setGradeScale} />
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
