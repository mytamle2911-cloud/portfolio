import { projectIndex } from './project-index';

export type AssessmentStatus = 'demonstrated' | 'partially demonstrated' | 'foundational' | 'not documented' | 'not met';
export type JDRequirementView = {
  requirement: string;
  importance: 'mandatory' | 'core' | 'preferred' | 'unclear';
  assessment: AssessmentStatus;
  evidence: string[];
  sourceIds: string[];
};
export type JDAssessmentView = {
  score: number | null;
  label: string;
  demonstratedCount: number;
  totalRequirements: number;
  mandatoryStatus: string;
  requirements: JDRequirementView[];
  relevantProjects: string[];
  scoring: {
    weightedPoints: number;
    totalWeight: number;
    calculation: string;
    requirementWeights: Record<'mandatory' | 'core' | 'preferred' | 'unclear', number>;
    assessmentValues: Record<AssessmentStatus, number>;
  };
};
export type Answer = { text: string; sources: { title: string; href: string }[]; jdAssessment?: JDAssessmentView };

export const links = Object.fromEntries([
  ['cv', { title: 'CV', href: '#cv' }],
  ...projectIndex.map(({ id, title }) => [id, { title, href: '#' + id }]),
]) as Record<string, Answer['sources'][number]>;

export function vietnamese(text: string) {
  const prose = text.replace(/cà phuê|mỹ tâm|\btâm\b/gi, '');
  return /[ăâđêôơưàáảãạèéẻẽẹìíỉịòóỏõụùúủũụỳýỷỹỵẠ-ỹ]/i.test(prose) ||
    /\b(ban|minh|khong|ky nang|du an|kinh nghiem|cong viec|toi)\b/i.test(text);
}
