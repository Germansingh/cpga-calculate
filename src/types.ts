export interface Subject {
  id: string;
  code?: string;
  name: string;
  credits: number;
  internal: number;
  internalMax: number;
  external: number;
  externalMax: number;
  noExternal: boolean;
}

export interface GradeStep {
  min: number;
  max: number;
  grade: string;
  gradePoint: number;
}

export type GradeScale = GradeStep[];

export interface SemesterData {
  id: string;
  name: string;
  sgpa: number;
  credits: number;
}
