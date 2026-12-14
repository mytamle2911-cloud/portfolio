import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { extname } from 'node:path';
import { test } from 'node:test';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') return { url: 'data:text/javascript,export%20%7B%7D', shortCircuit: true };
    if (context.parentURL?.split('?')[0].endsWith('.ts') && specifier.startsWith('.') && !extname(specifier)) return nextResolve(specifier + '.ts', context);
    return nextResolve(specifier, context);
  },
});

const { detectAnalyticalIntent, calculateJDScore, formatJDResult, validateJDResponse, hasMeaningfulJDRequirements } = await import('../app/api/portfolio-assistant/analysis.ts');
const { POST } = await import('../app/api/portfolio-assistant/route.ts');
const { retrieveForIntent } = await import('../app/api/portfolio-assistant/intent-retrieval.ts');

function providerEvidence(input, pattern, preferredSourceId) {
  const candidates = input.evidenceCatalog.filter(item => pattern.test(item.quote));
  const match = preferredSourceId
    ? candidates.find(item => item.sourceId === preferredSourceId) ?? candidates[0]
    : candidates[0];
  assert.ok(match, `mock fixture should use a current evidence-catalog item for ${pattern}`);
  return { evidence: [match.id], sourceIds: [match.sourceId] };
}

function providerRequirement(input, index, pattern, assessment = 'demonstrated', importance = 'core', preferredSourceId) {
  return {
    requirement: input.canonicalRequirements[index].id,
    importance,
    assessment,
    ...((assessment === 'not documented' || assessment === 'not met') && !pattern
      ? { evidence: [], sourceIds: [] }
      : providerEvidence(input, pattern, preferredSourceId)),
  };
}

test('detects six analytical intents without treating factual aliases as analysis', () => {
  const examples = [
    ['Analyze this JD for a Business Analyst role', 'jd-matching'],
    ['Which projects best match a Product Owner role?', 'role-project-matching'],
    ['What is her unique selling proposition?', 'usp-identification'],
    ['Compare DIGI and GrabMate for data analysis', 'cross-project-comparison'],
    ['Analyze transferable skills for healthcare', 'transferable-skills'],
    ['How could My Tam contribute to a healthcare product team?', 'contextual-assessment'],
  ];
  for (const [question, expected] of examples) assert.equal(detectAnalyticalIntent(question), expected, question);
  assert.equal(detectAnalyticalIntent('Does she know SQL?'), undefined);
  assert.equal(detectAnalyticalIntent('Does she know SQL?', true), 'jd-matching');
  assert.equal(detectAnalyticalIntent('How well does My Tam fit our company? Give me a match percentage.'), 'jd-matching');
  assert.equal(hasMeaningfulJDRequirements('How well does My Tam fit our company? Give me a match percentage.'), false);
});

test('calculates weighted JD score deterministically, deduplicates requirements and checks mandatory items', () => {
  const result = calculateJDScore({
    requirements: [
      { requirement: 'Requirements analysis', importance: 'mandatory', assessment: 'demonstrated', evidence: ['Bosch requirements work'], sourceIds: ['cv'] },
      { requirement: 'Requirements analysis!', importance: 'mandatory', assessment: 'demonstrated', evidence: ['duplicate'], sourceIds: ['cv'] },
      { requirement: 'Stakeholder communication', importance: 'core', assessment: 'partially demonstrated', evidence: ['Cross-functional work'], sourceIds: ['cv'] },
      { requirement: 'SQL optimization', importance: 'preferred', assessment: 'foundational', evidence: ['Basic SQL only'], sourceIds: ['ca-phue'] },
    ], relevantProjects: [],
  }, new Set(['cv', 'ca-phue']));
  assert.equal(result.requirements.length, 3);
  assert.equal(result.score, 83.3);
  assert.equal(result.label, 'Strong match');
  assert.match(result.mandatoryStatus, /All identified mandatory/);

  const unverified = calculateJDScore({ requirements: [
    { requirement: 'SAP production configuration', importance: 'mandatory', assessment: 'not documented', evidence: [], sourceIds: [] },
  ], relevantProjects: [] }, new Set());
  assert.match(unverified.mandatoryStatus, /could not be verified/);
  assert.equal(calculateJDScore({ requirements: [], relevantProjects: [] }, new Set()).score, null);
  const formatted = formatJDResult({ requirements: [], relevantProjects: [] }, new Set());
  assert.match(formatted.text, /Not calculated/);
  const formattedSql = formatJDResult({ requirements: [{ requirement: 'Basic SQL', importance: 'core', assessment: 'demonstrated', evidence: ['Basic SQL'], sourceIds: ['ca-phue'] }], relevantProjects: ['ca-phue'] });
  assert.match(formattedSql.text, /100%/);
  assert.equal(formattedSql.structured.score, 100);
  assert.equal(formattedSql.structured.demonstratedCount, 1);
  assert.equal(formattedSql.structured.scoring.calculation, '100 × 2.00 / 2 = 100%');
  assert.match(formatJDResult({ requirements: [{ requirement: 'Basic SQL', importance: 'core', assessment: 'demonstrated', evidence: ['Basic SQL'], sourceIds: ['ca-phue'] }], relevantProjects: ['ca-phue'] }).text, /Calculation:/);
});

test('validates JD criteria, relative basic SQL proficiency, and mandatory experience gap before scoring', () => {
  const jd = `Junior Business Analyst\n- Requirements Gathering\n- SRS & User Stories\n- UAT\n- Agile/Scrum\n- Basic SQL\n- Internship Experience\n- At least 3 years of professional Business Analyst experience`;
  const evidenceSections = [
    { sourceId: 'cv', content: 'Six months as a BA Intern at Bosch. User interviews and feedback analysis at Bosch. Functional documentation for chatbot enhancements. AI-assisted test case design and UAT support. Sprint activities and Azure DevOps.' },
    { sourceId: 'ca-phue', content: 'Basic SQL applied with PostgreSQL and Supabase. Relational database modeling and ERD. SQL for Data Analysis and Business Insights — Coursera.' },
  ];
  const names = ['Requirements Gathering', 'SRS & User Stories', 'UAT', 'Agile/Scrum', 'Basic SQL', 'Internship Experience', 'At least 3 years of professional Business Analyst experience'];
  const output = { requirements: names.map((requirement, i) => ({
    requirement, importance: i === 6 ? 'mandatory' : i === 4 ? 'core' : 'preferred',
    assessment: i === 4 ? 'foundational' : i === 6 ? 'demonstrated' : 'demonstrated',
    evidence: [i === 4 ? 'Basic SQL applied with PostgreSQL and Supabase.' : i === 6 ? 'Six months as a BA Intern at Bosch.' : evidenceSections[0].content.split('. ')[i % 5] + '.'],
    sourceIds: [i === 4 ? 'ca-phue' : 'cv'],
  })), relevantProjects: ['ca-phue'] };
  const validated = validateJDResponse(output, jd, new Set(['cv', 'ca-phue']), evidenceSections);
  assert.ok(validated);
  assert.equal(validated.requirements.find(item => item.requirement === 'Basic SQL').assessment, 'demonstrated');
  assert.equal(validated.requirements.at(-1).assessment, 'not met');
  const result = calculateJDScore(validated);
  assert.equal(result.score, 80);
  assert.match(result.mandatoryStatus, /not met/);
  assert.equal(validateJDResponse({ ...output, requirements: [...output.requirements, { ...output.requirements[0], requirement: 'Two years of experience' }] }, jd, new Set(['cv', 'ca-phue']), evidenceSections), undefined);
  assert.equal(validateJDResponse({ ...output, requirements: output.requirements.slice(0, 6) }, jd, new Set(['cv', 'ca-phue']), evidenceSections), undefined);
});

test('unsupported optional project recommendations degrade gracefully after strict assessment validation', () => {
  const jobDescription = 'Requirements:\n- Basic SQL knowledge';
  const evidenceSections = [
    { sourceId: 'ca-phue', content: 'Basic SQL applied with PostgreSQL and Supabase.' },
    { sourceId: 'grabmate', content: 'Data analysis and model comparison.' },
  ];
  const validSources = new Set(['ca-phue', 'grabmate']);
  const assessment = {
    requirements: [{ requirement: 'Basic SQL knowledge', importance: 'core', assessment: 'demonstrated',
      evidence: ['Basic SQL applied with PostgreSQL and Supabase.'], sourceIds: ['ca-phue'] }],
  };

  const partial = validateJDResponse({ ...assessment,
    relevantProjects: ['ca-phue', 'unsupported-project', 'grabmate', 'ca-phue', 42, null],
  }, jobDescription, validSources, evidenceSections);
  assert.ok(partial, 'invalid optional suggestions do not reject a validated assessment');
  assert.deepEqual(partial.relevantProjects, ['ca-phue', 'grabmate']);
  assert.equal(calculateJDScore(partial).score, 100, 'deterministic scoring still uses the validated requirement only');

  const missing = validateJDResponse(assessment, jobDescription, validSources, evidenceSections);
  assert.deepEqual(missing?.relevantProjects, [], 'omitted optional suggestions default to an empty list');

  const unrelatedPositive = {
    requirements: [{ requirement: 'Requirements gathering', importance: 'core', assessment: 'demonstrated', evidence: [], sourceIds: [] }],
  };
  assert.equal(validateJDResponse({ ...unrelatedPositive, relevantProjects: ['ca-phue'] },
    'Requirements:\n- Requirements gathering', validSources, evidenceSections), undefined,
  'optional recommendations cannot make unsupported positive evidence valid');
  assert.deepEqual(validateJDResponse({ ...assessment, relevantProjects: 'malformed' },
    jobDescription, validSources, evidenceSections)?.relevantProjects, [],
  'malformed optional metadata is omitted');
});

test('C01 preserves the exact JD and validates equivalent combined provider wording without invented criteria', async t => {
  const config = { PORTFOLIO_AI_ENABLED: 'true', OPENAI_API_KEY: 'mock-key', OPENAI_MODEL: 'gpt-4o-mini', PORTFOLIO_AI_DAILY_LIMIT: '20' };
  const original = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => { for (const [key, value] of Object.entries(original)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  const question = "Assess My Tam's fit for a Junior Business Analyst role with the following requirements: - Requirements gathering and analysis. - SRS and user story documentation. - UAT experience. - Agile/Scrum experience. - Basic SQL knowledge. - Six months of relevant internship experience.";
  let mockFailure;
  const mock = t.mock.method(globalThis, 'fetch', async (_url, init) => {
    try {
    const request = JSON.parse(init.body);
    const input = JSON.parse(request.input);
    assert.equal(input.question, question, 'frontend/API must preserve the original request and bullet separators');
    assert.equal(input.jobDescription, question);
    assert.equal(input.intent, 'jd-matching');
    assert.equal(request.text.format.name, 'portfolio_jd_assessment');
    assert.deepEqual(request.text.format.schema.properties.relevantProjects.items.enum, ['ca-phue']);
    const sections = input.sections;
    assert.ok(sections.every(section => !section.headings.some(heading => /job fit evaluation examples/i.test(heading))));
    assert.ok(sections.every(section => !/Two years of professional Business Analyst experience\./i.test(section.content)),
      'an unrelated sample JD threshold must not be sent as candidate evidence');
    assert.equal(input.canonicalRequirements.length, 6);
    const requirementPatterns = [
      /requirements gathering|user interviews|requirements elicitation/i,
      /SRS|user stories/i,
      /UAT|User Acceptance Testing/i,
      /Agile|Scrum|Sprint activities/i,
      /Formal learning credential: SQL for Data Analysis and Business Insights|basic SQL and relational database modeling/i,
      /approximately six months|Internship duration/i,
    ];
    const equivalentOutput = {
      requirements: requirementPatterns.map((pattern, index) => providerRequirement(input, index, pattern,
        index === 4 ? 'foundational' : 'demonstrated', 'core', index === 4 ? 'ca-phue' : undefined)),
      relevantProjects: ['ca-phue'],
    };
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify(equivalentOutput) }] }],
      usage: { input_tokens: 100, output_tokens: 80, total_tokens: 180 } });
    } catch (error) {
      mockFailure = String(error);
      throw error;
    }
  });

  const response = await POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': 'exact-c01-offline-regression' }, body: JSON.stringify({ question }),
  }));
  const payload = await response.json();
  assert.equal(response.status, 200, JSON.stringify({ payload, mockFailure }));
  assert.equal(mock.mock.callCount(), 1);
  assert.match(payload.text, /Portfolio evidence-based match score/);
  assert.equal(payload.jdAssessment.totalRequirements, 6);
  assert.equal(payload.jdAssessment.score, 100);
  assert.equal(payload.jdAssessment.requirements[4].requirement, 'Basic SQL knowledge.');
  for (const requirement of ['Requirements gathering and analysis.', 'SRS and user story documentation.', 'UAT experience.',
    'Agile/Scrum experience.', 'Basic SQL knowledge.', 'Six months of relevant internship experience.']) {
    assert.ok(payload.text.includes(requirement), `server output should retain original JD wording: ${requirement}`);
  }
  assert.match(payload.text, /Basic SQL knowledge\.\*\* — ✓ Demonstrated/);

  const injected = validateJDResponse({ requirements: [
    { requirement: 'Requirements elicitation and analysis', importance: 'core', assessment: 'demonstrated', evidence: ['User interviews and feedback analysis at Bosch.'], sourceIds: ['cv'] },
    { requirement: 'Two years of professional experience', importance: 'mandatory', assessment: 'not met', evidence: [], sourceIds: [] },
  ], relevantProjects: [] }, question, new Set(['cv']), [
    { sourceId: 'cv', content: 'User interviews and feedback analysis at Bosch.' },
  ]);
  assert.equal(injected, undefined, 'the semantic matcher must still reject added years or unstated requirements');

  let quoteFailure;
  const semanticallyEquivalentEvidence = validateJDResponse({ requirements: [
    { requirement: 'Six months of relevant internship experience.', importance: 'core', assessment: 'demonstrated',
      evidence: ['Business Analyst Intern at Bosch for approximately six months.'], sourceIds: ['cv'] },
  ], relevantProjects: [] }, 'Requirements: - Six months of relevant internship experience.', new Set(['cv']), [
    { sourceId: 'cv', content: '- Company: Bosch\n- Position: Business Analyst Intern\n- Internship duration: Approximately six months' },
  ]);
  assert.ok(semanticallyEquivalentEvidence, 'joined/paraphrased wording is accepted only when every material term and quantity appears in the cited source');
  assert.equal(semanticallyEquivalentEvidence.requirements[0].importance, 'core', 'a requirement is not mandatory unless the JD states a mandatory cue');
  const unsupportedEvidence = validateJDResponse({ requirements: [
    { requirement: 'Six months of relevant internship experience.', importance: 'core', assessment: 'demonstrated',
      evidence: ['Business Analyst Intern at Bosch leading an enterprise team for approximately six months.'], sourceIds: ['cv'] },
  ], relevantProjects: [] }, 'Requirements: - Six months of relevant internship experience.', new Set(['cv']), [
    { sourceId: 'cv', content: '- Company: Bosch\n- Position: Business Analyst Intern\n- Internship duration: Approximately six months' },
  ], reason => { quoteFailure = reason; });
  assert.equal(unsupportedEvidence, undefined);
  assert.equal(quoteFailure, 'evidence_quote_not_in_cited_source');

  const splitBullet = 'Junior BA\n- SRS and user story documentation.';
  const splitEvidence = [{ sourceId: 'cv', content: 'SRS documentation and user stories.' }];
  const fragment = (requirement, quote) => ({ requirement, importance: 'core', assessment: 'demonstrated', evidence: [quote], sourceIds: ['cv'] });
  const split = validateJDResponse({ requirements: [
    fragment('SRS.', 'SRS documentation'), fragment('User-story docs', 'user stories.'),
  ], relevantProjects: [] }, splitBullet, new Set(['cv']), splitEvidence);
  assert.equal(split?.requirements.length, 1, 'split provider labels should aggregate back to the original JD item');
  assert.equal(split?.requirements[0].requirement, 'SRS and user story documentation.');
  assert.equal(validateJDResponse({ requirements: [fragment('SRS', 'SRS documentation')], relevantProjects: [] },
    splitBullet, new Set(['cv']), splitEvidence), undefined, 'a partial fragment cannot satisfy the combined JD requirement');
});

test('conversational JD with percentage request and dedicated JD mode return the same validated deterministic score', async t => {
  const config = { PORTFOLIO_AI_ENABLED: 'true', OPENAI_API_KEY: 'mock-key', OPENAI_MODEL: 'gpt-4o-mini', PORTFOLIO_AI_DAILY_LIMIT: '20' };
  const original = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => { for (const [key, value] of Object.entries(original)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  const jd = `Junior Business Analyst\n- Requirements Gathering\n- SRS & User Stories\n- UAT\n- Agile/Scrum\n- Basic SQL\n- Internship Experience\n- At least 3 years of professional Business Analyst experience`;
  const mock = t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const request = JSON.parse(init.body);
    const input = JSON.parse(request.input);
      const patterns = [/requirements?/i, /functional documentation|user stories/i, /uat|test case/i,
        /sprint|agile|scrum/i, /basic sql|postgresql|supabase/i, /intern|six months/i, /six months/i];
      const assessments = patterns.map((pattern, index) => providerRequirement(input, index, pattern,
        index === 4 ? 'foundational' : 'demonstrated', index === 6 ? 'mandatory' : 'core', index === 4 ? 'ca-phue' : undefined));
    const response = { requirements: assessments, relevantProjects: [] };
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify(response) }] }], usage: { input_tokens: 20, output_tokens: 20, total_tokens: 40 } });
  });
  const post = (body, address) => POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': address }, body: JSON.stringify(body),
  }));

  const noCriteria = await post({ question: 'How well does My Tam fit our company? Give me a match percentage.' }, 'no-jd-criteria');
  const noCriteriaPayload = await noCriteria.json();
  assert.match(noCriteriaPayload.text, /paste the job description|gửi mô tả công việc/i);
  assert.equal(noCriteriaPayload.jdAssessment, undefined, 'C03 does not expose a score component without criteria');
  assert.equal(mock.mock.callCount(), 0);

  const conversational = await post({ question: `${jd}\nHow well does My Tam fit our company? Give me a match percentage.` }, 'conversational-jd');
  const conversationalPayload = await conversational.json();
  assert.equal(conversational.status, 200, JSON.stringify(conversationalPayload));
  assert.match(conversationalPayload.text, /Portfolio evidence-based match score/);
  assert.match(conversationalPayload.text, /Basic SQL\*\* — ✓ Demonstrated/);
  assert.match(conversationalPayload.text, /— cà phuê/);
  assert.match(conversationalPayload.text, /At least 3 years of professional Business Analyst experience\*\* — × Not met/);
  assert.match(conversationalPayload.text, /Calculation:/);

  const dedicated = await post({ question: jd, mode: 'jd' }, 'dedicated-jd');
  const dedicatedPayload = await dedicated.json();
  assert.equal(dedicated.status, 200, JSON.stringify(dedicatedPayload));
  assert.equal(dedicatedPayload.text.match(/# (\d+(?:\.\d+)?%)/)?.[1], conversationalPayload.text.match(/# (\d+(?:\.\d+)?%)/)?.[1]);
  assert.equal(mock.mock.callCount(), 2);
});

test('rejects invented requirements and blocks percentage prose outside validated JD assessments', async t => {
  const config = { PORTFOLIO_AI_ENABLED: 'true', OPENAI_API_KEY: 'mock-key', OPENAI_MODEL: 'gpt-4o-mini', PORTFOLIO_AI_DAILY_LIMIT: '20' };
  const original = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => { for (const [key, value] of Object.entries(original)) value === undefined ? delete process.env[key] : process.env[key] = value; });
  const mock = t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const request = JSON.parse(init.body);
    const input = JSON.parse(request.input);
    const jd = input.jobDescription ?? input.question;
    const section = input.sections[0];
    const proof = providerEvidence(input, /requirements?/i);
    const output = request.text.format.name === 'portfolio_jd_assessment'
      ? { requirements: [
        { requirement: 'requirements elicitation', importance: 'core', assessment: 'demonstrated', ...proof },
        { requirement: 'Two years of professional experience', importance: 'mandatory', assessment: 'not met', evidence: [], sourceIds: [] },
      ], relevantProjects: [] }
      : { answer: 'My Tam is an 85% match.', sourceIds: [section.sourceId] };
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify(output) }] }], usage: { input_tokens: 10, output_tokens: 10, total_tokens: 20 } });
  });
  const post = (question, mode, address) => POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': address }, body: JSON.stringify({ question, mode }),
  }));
  const invalid = await post('Analyze this JD: Business Analyst with requirements elicitation and SAP experience', 'question', 'invented-jd');
  assert.equal(invalid.status, 422);
  assert.equal(mock.mock.callCount(), 1, 'invalid assessment must not invoke a generative fallback');
  const noScore = await post('Compare GrabMate and DIGI evidence.', 'question', 'general-invented-score');
  assert.equal(noScore.status, 503);
  assert.equal(mock.mock.callCount(), 2);
});

test('runs all six analytical use cases through the existing route with mocked provider only', async t => {
  const config = { PORTFOLIO_AI_ENABLED: 'true', OPENAI_API_KEY: 'mock-key', OPENAI_MODEL: 'gpt-4o-mini', PORTFOLIO_AI_DAILY_LIMIT: '20' };
  const original = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => { for (const [key, value] of Object.entries(original)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  const mock = t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const request = JSON.parse(init.body);
    const sourceIds = [...new Set(JSON.parse(request.input).sections.map(section => section.sourceId))];
    const input = JSON.parse(request.input);
    const output = request.text.format.name === 'portfolio_jd_assessment' ? {
      requirements: [{ requirement: 'requirements elicitation', importance: 'core', assessment: 'demonstrated', evidence: [input.evidenceCatalog[0].id], sourceIds: [input.evidenceCatalog[0].sourceId] }],
      relevantProjects: [],
    } : { answer: 'Grounded analytical response.', sourceIds: sourceIds.slice(0, 1) };
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify(output) }] }],
      usage: { input_tokens: 120, output_tokens: 35, total_tokens: 155 } });
  });

  const cases = [
    ['Analyze this JD: Business Analyst with requirements elicitation and SAP experience', 'jd-matching'],
    ['Which projects best match a Product Owner role?', 'role-project-matching'],
    ['What is My Tam’s unique selling proposition?', 'usp-identification'],
    ['Compare DIGI and GrabMate for data analysis', 'cross-project-comparison'],
    ['Analyze transferable skills for healthcare', 'transferable-skills'],
    ['How could My Tam contribute to a healthcare product team?', 'contextual-assessment'],
  ];
  for (let i = 0; i < cases.length; i++) {
    const [question, intent] = cases[i];
    const response = await POST(new Request('http://localhost/api/portfolio-assistant', {
      method: 'POST', headers: { 'x-real-ip': `intent-test-${i}` }, body: JSON.stringify({ question }),
    }));
    assert.equal(response.status, 200, question);
    const payload = await response.json();
    assert.ok(payload.text.length > 0);
    const request = JSON.parse(mock.mock.calls[i].arguments[1].body);
    const input = JSON.parse(request.input);
    assert.equal(input.intent, intent);
    assert.ok(input.sections.length > 0, `missing evidence sections for ${intent}`);
    if (intent === 'jd-matching') assert.match(payload.text, /Portfolio evidence-based match score/);
  }
  assert.equal(mock.mock.callCount(), 6);
});

test('development-area evidence cannot establish commercial ownership, while affirmative evidence remains usable', () => {
  const development = [{
    sourceId: 'role-fit',
    content: '### Development Areas\n- Full commercial product backlog ownership.\n- Commercial growth and monetization.',
    headings: ['Product Owner Role Fit', 'Development Areas'],
    classification: 'Development area or documented limitation',
  }];
  const rejectedPositive = validateJDResponse({ requirements: [{
    requirement: 'Commercial product ownership', importance: 'core', assessment: 'partially demonstrated',
    evidence: ['Full commercial product backlog ownership.'], sourceIds: ['role-fit'],
  }] }, 'Requirements:\n- Commercial product ownership', new Set(['role-fit']), development);
  assert.equal(rejectedPositive?.requirements[0].assessment, 'not documented');
  assert.deepEqual(rejectedPositive?.requirements[0].evidence, ['Full commercial product backlog ownership.'],
    'a documented gap remains visible as gap evidence without becoming a positive competency citation');
  const unsupportedAbsence = validateJDResponse({ requirements: [{
    requirement: 'Commercial product ownership', importance: 'core', assessment: 'not met',
    evidence: ['Full commercial product backlog ownership.'], sourceIds: ['role-fit'],
  }] }, 'Requirements:\n- Commercial product ownership', new Set(['role-fit']), development);
  assert.equal(unsupportedAbsence?.requirements[0].assessment, 'not documented',
    'a development area cannot establish confirmed absence of experience');

  const affirmative = [{
    sourceId: 'cv',
    content: 'Primary evidence:\n- Developed an automated reporting workflow using Python and the OpenAI API.\n\nLimitations:\n- Advanced LLM engineering is not established.',
    headings: ['Professional Work Experience', 'AI Automation'],
    classification: 'Professional experience — Bosch internship',
  }];
  const mixed = validateJDResponse({ requirements: [{
    requirement: 'AI automation', importance: 'core', assessment: 'demonstrated',
    evidence: ['Developed an automated reporting workflow using Python and the OpenAI API.', 'Advanced LLM engineering is not established.'], sourceIds: ['cv'],
  }] }, 'Requirements:\n- AI automation', new Set(['cv']), affirmative);
  assert.equal(mixed?.requirements[0].assessment, 'demonstrated');
  assert.deepEqual(mixed?.requirements[0].evidence, ['Developed an automated reporting workflow using Python and the OpenAI API.'],
    'limitation evidence cannot act as an independent positive citation when affirmative evidence exists');

  const aliases = [{ sourceId: 'competency', content: 'JD keyword aliases:\n- Commercial product ownership\n- Backlog management\n\nPrimary evidence:\nBosch:\n- Worked with user stories and tasks in Azure DevOps.',
    headings: ['Product Ownership', 'Product Backlog & Delivery Support'], classification: 'Professional delivery support and applied project experience' }];
  const keywordOnly = validateJDResponse({ requirements: [{
    requirement: 'Backlog management', importance: 'core', assessment: 'partially demonstrated',
    evidence: ['- Backlog management'], sourceIds: ['competency'],
  }] }, 'Requirements:\n- Backlog management', new Set(['competency']), aliases);
  assert.equal(keywordOnly?.requirements[0].assessment, 'not documented', 'JD keyword aliases cannot establish positive evidence');
  assert.deepEqual(keywordOnly?.requirements[0].evidence, [], 'keyword-only citations are removed from candidate evidence');
});

test('missing evidence remains distinct from a confirmed unmet requirement', () => {
  const jd = 'Requirements:\n- Commercial product ownership\n- Required advanced AI model training';
  const result = validateJDResponse({ requirements: [
    { requirement: 'Commercial product ownership', importance: 'core', assessment: 'not documented', evidence: [], sourceIds: [] },
    { requirement: 'Required advanced AI model training', importance: 'mandatory', assessment: 'not met', evidence: [], sourceIds: [] },
  ] }, jd, new Set(), []);
  assert.deepEqual(result?.requirements.map(item => item.assessment), ['not documented', 'not met']);
  assert.equal(calculateJDScore(result).score, 0);
  assert.match(calculateJDScore(result).mandatoryStatus, /not met/);
});

test('C02 retrieves criterion-specific evidence, context classifications, AI coverage and qualifications within budget', async () => {
  const question = "Assess My Tam's fit for a Product Owner role with the following requirements: - Minimum three years of professional Product Owner experience (mandatory). - Product roadmap planning. - Product analytics. - Backlog management. - Commercial product ownership. - AI knowledge is preferred.";
  const result = await retrieveForIntent({ question, jdMode: true }, 'jd-matching');
  assert.ok(result.estimatedContextTokens <= 3600, `retrieval used ${result.estimatedContextTokens} tokens`);
  const paths = result.sections.map(section => `${section.sourceFile} ${section.headingPath.join(' / ')}`);
  assert.ok(paths.some(path => /Product roadmap/.test(path)), 'proposed roadmap evidence is retrieved');
  assert.ok(paths.some(path => /Product Performance Dashboard|Product Analytics/.test(path)), 'professional analytics evidence is retrieved');
  assert.ok(paths.some(path => /Product Backlog & Delivery Support/.test(path)), 'backlog delivery evidence is retrieved');
  assert.ok(paths.some(path => /Development Areas/.test(path)), 'commercial ownership limitations are retrieved');
  assert.ok(paths.some(path => /Employment Overview/.test(path)), 'professional duration evidence is retrieved');
  assert.ok(paths.some(path => /9\.1 AI Product Development/.test(path)), 'AI chatbot and prototype evidence is retrieved');
  assert.ok(paths.some(path => /9\.2 AI Automation & Process Improvement/.test(path)), 'Python/OpenAI API automation evidence is retrieved');
  assert.ok(paths.some(path => /ai-ticket-agent\.md.*Personal Contribution/.test(path)), 'the AI graduation prototype context is retrieved');
  assert.ok(paths.some(path => /01-professional-profile\.md.*Certifications/.test(path)), 'the AI learning credential is retrieved');
  const roadmap = result.sections.find(section => /Product roadmap/.test(section.headingPath.join(' ')));
  assert.match(roadmap.evidenceClassification, /proposed strategy/i, 'project roadmap evidence retains its proposed status');
  const prototype = result.sections.find(section => section.project === 'ai-ticket-agent');
  assert.match(prototype.evidenceClassification, /graduation prototype/i, 'AI project evidence retains its academic prototype context');
});
