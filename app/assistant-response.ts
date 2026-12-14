import type { AssessmentStatus, JDAssessmentView } from '../data/assistant-links';

const statuses = new Set<AssessmentStatus>([
  'demonstrated', 'partially demonstrated', 'foundational', 'not documented', 'not met',
]);
const importances = new Set(['mandatory', 'core', 'preferred', 'unclear']);
const projects = new Set(['ai-ticket-agent', 'ca-phue', 'lc-foods', 'schaeffler', 'grabmate', 'digi']);

/** Validates presentation data only; it never recalculates or changes an assessment. */
export function isJDAssessmentView(value: unknown): value is JDAssessmentView {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const data = value as Record<string, unknown>;
  if (data.score !== null && (typeof data.score !== 'number' || !Number.isFinite(data.score) || data.score < 0 || data.score > 100)) return false;
  if (typeof data.label !== 'string' || typeof data.mandatoryStatus !== 'string') return false;
  if (!Number.isInteger(data.demonstratedCount) || !Number.isInteger(data.totalRequirements) ||
      Number(data.demonstratedCount) < 0 || Number(data.totalRequirements) < 0 ||
      Number(data.demonstratedCount) > Number(data.totalRequirements)) return false;
  if (!Array.isArray(data.requirements) || data.requirements.length !== data.totalRequirements) return false;
  if (!data.requirements.every((item: unknown) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
    const requirement = item as Record<string, unknown>;
    return typeof requirement.requirement === 'string' && requirement.requirement.length > 0 &&
      typeof requirement.importance === 'string' && importances.has(requirement.importance) &&
      typeof requirement.assessment === 'string' && statuses.has(requirement.assessment as AssessmentStatus) &&
      Array.isArray(requirement.evidence) && requirement.evidence.every((quote: unknown) => typeof quote === 'string') &&
      Array.isArray(requirement.sourceIds) && requirement.sourceIds.every((id: unknown) => typeof id === 'string');
  })) return false;
  if (!Array.isArray(data.relevantProjects) || !data.relevantProjects.every((id: unknown) => typeof id === 'string' && projects.has(id)) || data.relevantProjects.length > 3) return false;
  if (!data.scoring || typeof data.scoring !== 'object' || Array.isArray(data.scoring)) return false;
  const scoring = data.scoring as Record<string, unknown>;
  if (typeof scoring.weightedPoints !== 'number' || !Number.isFinite(scoring.weightedPoints) ||
      typeof scoring.totalWeight !== 'number' || !Number.isFinite(scoring.totalWeight) ||
      typeof scoring.calculation !== 'string') return false;
  const weights = scoring.requirementWeights;
  const values = scoring.assessmentValues;
  if (!weights || typeof weights !== 'object' || !values || typeof values !== 'object') return false;
  return ['mandatory', 'core', 'preferred', 'unclear'].every(key => Number.isFinite((weights as Record<string, unknown>)[key])) &&
    [...statuses].every(key => Number.isFinite((values as Record<string, unknown>)[key]));
}
