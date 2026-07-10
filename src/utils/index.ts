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
    const total = subject.noExternal ? subject.internal : subject.internal + subject.external;
    const maxTotal = subject.noExternal ? subject.internalMax : subject.internalMax + subject.externalMax;
    const percentage = maxTotal === 0 ? 0 : (total / maxTotal) * 100;
    
    const internalPercentage = subject.internalMax === 0 ? 0 : (subject.internal / subject.internalMax) * 100;
    const externalPercentage = subject.externalMax === 0 ? 0 : (subject.external / subject.externalMax) * 100;
    
    const gradeInfo = findGrade(percentage, gradeScale);
    const gradePoint = gradeInfo.gradePoint;
    const points = subject.credits * gradePoint;
    return {
      ...subject,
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
