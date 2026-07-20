import { GradeScale, Subject, SemesterData } from '../types';

export const defaultGradeScale: GradeScale = [
  { min: 90, max: 100, grade: 'A+', gradePoint: 10 },
  { min: 80, max: 89, grade: 'A', gradePoint: 9 },
  { min: 70, max: 79, grade: 'B+', gradePoint: 8 },
  { min: 60, max: 69, grade: 'B', gradePoint: 7 },
  { min: 50, max: 59, grade: 'C', gradePoint: 6 },
  { min: 40, max: 49, grade: 'D', gradePoint: 5 },
  { min: 0, max: 39, grade: 'F', gradePoint: 0 }
];

export const validateNumber = (value: number, min = 0, max = 100) => {
  if (Number.isNaN(value) || value < min) return min;
  if (value > max) return max;
  return value;
};

export const findGrade = (score: number, gradeScale: GradeScale) => {
  const percentage = Math.max(0, Math.min(100, score));
  return gradeScale.find((step) => percentage >= step.min && percentage <= step.max) ?? gradeScale[gradeScale.length - 1];
};

export const calculateSGPA = (subjects: Subject[], gradeScale: GradeScale, single = false) => {
  const subjectResults = subjects.map((subject) => {
    const normalizedSubject = {
      ...subject,
      credits: typeof subject.credits === 'number' && Number.isFinite(subject.credits) ? subject.credits : 0,
      internal: typeof subject.internal === 'number' && Number.isFinite(subject.internal) ? subject.internal : 0,
      internalMax: typeof subject.internalMax === 'number' && Number.isFinite(subject.internalMax) ? subject.internalMax : 50,
      external: typeof subject.external === 'number' && Number.isFinite(subject.external) ? subject.external : 0,
      externalMax: typeof subject.externalMax === 'number' && Number.isFinite(subject.externalMax) ? subject.externalMax : 50,
      noExternal: typeof subject.noExternal === 'boolean' ? subject.noExternal : false
    };

    const total = normalizedSubject.noExternal ? normalizedSubject.internal : normalizedSubject.internal + normalizedSubject.external;
    const maxTotal = normalizedSubject.noExternal ? normalizedSubject.internalMax : normalizedSubject.internalMax + normalizedSubject.externalMax;
    const percentage = maxTotal === 0 ? 0 : (total / maxTotal) * 100;
    
    const internalPercentage = normalizedSubject.internalMax === 0 ? 0 : (normalizedSubject.internal / normalizedSubject.internalMax) * 100;
    const externalPercentage = normalizedSubject.externalMax === 0 ? 0 : (normalizedSubject.external / normalizedSubject.externalMax) * 100;
    
    const gradeInfo = findGrade(percentage, gradeScale);
    const gradePoint = gradeInfo.gradePoint;
    const points = subject.credits * gradePoint;
    return {
      ...normalizedSubject,
      internalPercentage: Number(internalPercentage.toFixed(2)),
      externalPercentage: Number(externalPercentage.toFixed(2)),
      total,
      maxTotal,
      percentage: Number(percentage.toFixed(2)),
      grade: gradeInfo.grade,
      gradePoint,
      points
    };
  });

  const totalCredits = subjectResults.reduce((sum, item) => sum + item.credits, 0);
  const totalGradePoints = subjectResults.reduce((sum, item) => sum + item.points, 0);
  const sgpa = totalCredits ? totalGradePoints / totalCredits : 0;
  return {
    subjectResults,
    totalCredits,
    totalGradePoints,
    sgpa
  };
};

export const calculateCGPA = (semesters: SemesterData[]) => {
  const totalCredits = semesters.reduce((sum, semester) => sum + semester.credits, 0);
  const totalPoints = semesters.reduce((sum, semester) => sum + semester.sgpa * semester.credits, 0);
  return totalCredits ? totalPoints / totalCredits : 0;
};

export const formatNumber = (value: number) => Number.isFinite(value) ? value.toFixed(2) : '0.00';
