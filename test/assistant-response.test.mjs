import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isJDAssessmentView } from '../app/assistant-response.ts';

const statuses = ['demonstrated', 'partially demonstrated', 'foundational', 'not documented', 'not met'];
const result = {
  score: 67.5,
  label: 'Moderate match',
  demonstratedCount: 1,
  totalRequirements: 5,
  mandatoryStatus: 'At least one mandatory requirement is not met.',
  requirements: statuses.map((assessment, index) => ({
    requirement: `Requirement ${index + 1}`,
    importance: index === 4 ? 'mandatory' : 'core',
    assessment,
    evidence: index === 3 ? [] : [`Evidence ${index + 1}`],
    sourceIds: index === 3 ? [] : ['cv'],
  })),
  relevantProjects: ['ca-phue', 'digi'],
  scoring: {
    weightedPoints: 6.75,
    totalWeight: 10,
    calculation: '100 × 6.75 / 10 = 67.5%',
    requirementWeights: { mandatory: 3, core: 2, preferred: 1, unclear: 1 },
    assessmentValues: { demonstrated: 1, 'partially demonstrated': 0.75, foundational: 0.5, 'not documented': 0, 'not met': 0 },
  },
};

test('accepts a complete structured JD result with every supported status', () => {
  assert.equal(isJDAssessmentView(result), true);
});

test('rejects malformed score, incomplete requirements, invalid statuses, and unknown project IDs', () => {
  assert.equal(isJDAssessmentView({ ...result, score: 105 }), false);
  assert.equal(isJDAssessmentView({ ...result, requirements: result.requirements.slice(0, 4) }), false);
  assert.equal(isJDAssessmentView({ ...result, requirements: result.requirements.map((item, index) => index ? item : { ...item, assessment: 'excellent' }) }), false);
  assert.equal(isJDAssessmentView({ ...result, relevantProjects: ['not-a-project'] }), false);
  assert.equal(isJDAssessmentView({ ...result, scoring: { ...result.scoring, calculation: 67.5 } }), false);
});

test('allows an assessment with no score and no recommendations without inventing a score component', () => {
  const noScore = { ...result, score: null, label: 'No score available.', demonstratedCount: 0, totalRequirements: 0,
    requirements: [], relevantProjects: [], scoring: { ...result.scoring, weightedPoints: 0, totalWeight: 0, calculation: 'No score calculated.' } };
  assert.equal(isJDAssessmentView(noScore), true);
});

test('response styling preserves readable Arial text, responsive tables, and mobile wrapping', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../app/portfolio-assistant.module.css', import.meta.url), 'utf8');
  assert.match(css, /\.transcript\s*\{[^}]*font:\s*14px\/1\.6\s+Arial/s);
  assert.match(css, /\.assistantTableWrap\s*\{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /\.requirementName\s*\{[^}]*font:\s*14px\/1\.4\s+Arial/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
});
