import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { extname } from 'node:path';
import { test } from 'node:test';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') {
      return { url: 'data:text/javascript,export%20%7B%7D', shortCircuit: true };
    }
    if (context.parentURL?.endsWith('.ts') && specifier.startsWith('.') && !extname(specifier)) {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});


const { retrieveSections } = await import('../app/api/portfolio-assistant/retrieval.ts');
const { retrieveForIntent } = await import('../app/api/portfolio-assistant/intent-retrieval.ts');
const examples = [
  ['How did she apply SQL in cà phuê?', 'ca-phue', /SQL and relational database application/, /SQL for Data Analysis and Business Insights — Coursera[\s\S]*PostgreSQL and Supabase[\s\S]*ERD[\s\S]*seating availability and reservation requests/],
  ['How did she gather requirements at Bosch?', 'bosch', /Problem Discovery and Requirements Elicitation/, /User interviews[\s\S]*Daily Active Users/],
  ['Explain SAP integration in LC Foods', 'lc-foods', /SAP S\/4HANA integration concept/, /proposed/i],
  ['Explain human-in-the-loop in AI Ticket Agent', 'ai-ticket-agent', /Product Decisions and Rationale|Business Workflow/, /human|consultant/i],
  ['What was the GTM strategy in Schaeffler?', 'schaeffler', /Proposed go-to-market strategy/, /Trigger[\s\S]*Engage[\s\S]*Convert[\s\S]*execution and acquisition metrics are undocumented/i],
  ['How did GrabMate use WBS and RACI?', 'grabmate', /Project delivery approach/, /WBS[\s\S]*RACI|RACI[\s\S]*WBS/],
  ['Stakeholder interviews at Bosch', 'bosch', /Problem Discovery and Requirements Elicitation/, /User interviews/],
  ['Thu thập và phân tích yêu cầu tại Bosch', 'bosch', /Problem Discovery and Requirements Elicitation/, /User interviews/],
  ['Kinh nghiem thiet ke co so du lieu trong ca phue', 'ca-phue', /SQL and relational database application/, /PostgreSQL|Supabase/],
];

function report(t, result) {
  t.diagnostic(result.estimatedContextTokens + ' estimated tokens | ' +
    result.sections.map(section => section.headingPath.join(' › ')).join(' | '));
}

for (const [question, project, heading, evidence] of examples) {
  test(question, async t => {
    const result = await retrieveSections({ question });
    report(t, result);
    assert.equal(result.insufficientEvidence, false);
    assert.ok(result.sections.every(section => section.project === project));
    const relevant = result.sections.slice(0, 2).find(section => heading.test(section.topic));
    assert.ok(relevant, 'Expected detailed evidence among the two highest-ranked sections');
    assert.match(relevant.content, evidence);
    assert.ok(result.estimatedContextTokens <= 1500);
    assert.ok(result.sources.every(source => /^#[a-z-]+$/.test(source.href)));
  });
}

test('C01 JD retrieval prioritizes concrete Bosch work evidence and cà phuê SQL evidence', async () => {
  const question = "Assess My Tam's fit for a Junior Business Analyst role with the following requirements: - Requirements gathering and analysis. - SRS and user story documentation. - UAT experience. - Agile/Scrum experience. - Basic SQL knowledge. - Six months of relevant internship experience.";
  const result = await retrieveForIntent({ question, jdMode: false }, 'jd-matching');
  const topics = result.sections.map(section => section.topic);
  for (const topic of ['3.2 Problem Discovery and Requirements Elicitation', '3.4 Functional Documentation',
    '3.6 Implementation and UAT', '5.5 Agile Delivery Coordination', '1. Employment Overview',
    '7. SQL and relational database application']) assert.ok(topics.includes(topic), `missing specific evidence section ${topic}`);
  assert.ok(result.estimatedContextTokens <= 3600);
  assert.ok(result.sections.every(section => !section.headingPath.some(heading =>
    /relevant jd keywords|source audit and exact website labels|project-to-competency index|competencies demonstrated/i.test(heading))));
});

test('DIGI returns validation and business model with survey and commercialization caveats', async t => {
  const result = await retrieveSections({ question: 'Explain MVP validation and business model in DIGI' });
  report(t, result);
  const validation = result.sections.find(section => /Early product validation/.test(section.topic));
  const model = result.sections.find(section => /Proposed business model/.test(section.topic));
  assert.ok(validation && model);
  assert.match(validation.content, /52 students and 15 parents[\s\S]*14 respondents[\s\S]*12\/14\s*\|\s*85\.7%/);
  assert.match(validation.content, /not observed retention/);
  assert.match(result.sections.flatMap(section => section.qualifications).map(item => item.content).join(), /commercial revenue/);
  assert.match(model.content, /subscription/i);
});

test('multiple projects receive coverage, and explicit project outranks page context', async t => {
  const result = await retrieveSections({ question: 'Compare SAP integration in LC Foods and Bosch', context: 'digi' });
  report(t, result);
  assert.equal(result.insufficientEvidence, false);
  assert.deepEqual(new Set(result.sections.map(section => section.project)), new Set(['lc-foods', 'bosch']));
  assert.ok(result.sections.some(section => /5\..*Approval Platform/i.test(section.headingPath.join(' '))));
  const explicit = await retrieveSections({ question: examples[2][0], context: 'digi' });
  assert.deepEqual(explicit.sources.map(source => source.href), ['#lc-foods']);
});

test('follow-up inherits the previous question, and an explicit switch overrides it', async t => {
  const previous = 'Explain SAP integration in LC Foods';
  const follow = await retrieveSections({ question: 'Tell me more', previous, context: 'digi' });
  report(t, follow);
  assert.match(follow.sections[0].topic, /SAP S\/4HANA integration concept/);
  const changed = await retrieveSections({ question: 'What about DIGI?', previous: 'Explain MVP validation in cà phuê' });
  report(t, changed);
  assert.ok(changed.sections.some(section => section.project === 'digi' && /validation/.test(section.topic)));
  assert.ok(changed.sections.every(section => section.project === 'digi'));
});

test('multi-turn Bosch internship follow-ups inherit the active professional topic', async () => {
  const prior = 'User asked: Who is My Tam? Assistant answered: My Tam has six months of Business Analyst internship experience at Bosch Global Software Technologies Vietnam.';
  const more = await retrieveSections({ question: 'Tell me more about her internship.', previous: prior });
  assert.ok(more.sections.some(section => section.project === 'bosch'));

  const history = `${prior}\nUser asked: Tell me more about her internship. Assistant answered: She worked across chatbot enhancement, process automation, approval platform and product analytics.`;
  const achievements = await retrieveSections({ question: 'What were her main achievements there?', previous: history });
  assert.ok(achievements.sections.length > 0);
  assert.ok(achievements.sections.every(section => section.project === 'bosch'));
  const topics = new Set(achievements.sections.map(section => section.topic));
  assert.ok(topics.has('4.5 Business Outcome'));
  assert.ok(topics.has('5.6 Project Scope and Outcomes'));
  assert.ok(topics.has('Documented Product Outcomes'));

  const ba = await retrieveSections({ question: 'Which of those achievements demonstrate her Business Analyst skills?', previous: `${history}\nUser asked: What were her main achievements there? Assistant answered: Bosch internship achievements included product outcomes.` });
  assert.ok(ba.sections.length > 0);
  assert.ok(ba.sections.every(section => section.project === 'bosch'));
});

test('unrelated questions and unrelated project requests return insufficient evidence', async () => {
  for (const question of ['What are the moons of Saturn?', 'How do I cook pasta with product tomatoes?',
    'What is Python syntax for matrix multiplication?', 'Rocket fuel design in DIGI', 'Tell me more']) {
    const result = await retrieveSections({ question, context: 'digi' });
    assert.equal(result.insufficientEvidence, true, question);
    assert.equal(result.estimatedContextTokens, 0, question);
  }
});

test('custom budgets account for complete sections and qualifiers, with stable chunk IDs', async t => {
  const question = examples[0][0];
  const result = await retrieveSections({ question, contextBudget: 1200 });
  report(t, result);
  assert.ok(result.sections.length > 0);
  assert.ok(result.estimatedContextTokens <= 1200);
  assert.equal(result.estimatedContextTokens, result.sections.reduce((total, section) =>
    total + section.estimatedTokens + section.qualifications.reduce((sum, item) => sum + item.estimatedTokens, 0), 0));
  const original = await retrieveSections({ question });
  assert.ok(result.sections.every(section => original.sections.some(item => item.id === section.id)));
  const repeat = await retrieveSections({ question });
  assert.deepEqual(repeat, original);
  const tiny = await retrieveSections({ question, contextBudget: 40 });
  assert.equal(tiny.insufficientEvidence, true);
  assert.deepEqual(tiny.sections, []);
  t.diagnostic(original.indexedChunkCount + ' indexed evidence chunks of ' + original.parsedChunkCount + ' parsed sections');
});

test('GrabMate model evidence stays together with its offline evaluation scope', async t => {
  const result = await retrieveSections({ question: 'Random Forest model evaluation and cost prediction in GrabMate' });
  report(t, result);
  const model = result.sections.find(section => /Model comparison and selection/.test(section.topic));
  assert.ok(model);
  assert.match(model.content, /0\.931/);
  assert.match(result.sections.flatMap(section => section.qualifications).map(item => item.content).join(),
    /offline results cannot establish real-world fare performance[\s\S]*travel time is rule-based/);
});

test('JD retrieval can cover distinct requirements using a larger budget', async t => {
  const result = await retrieveSections({
    question: 'Requirements elicitation and SAP integration and cost prediction and product validation',
    mode: 'jd',
  });
  report(t, result);
  assert.ok(result.estimatedContextTokens > 1500 && result.estimatedContextTokens <= 3600);
  assert.ok(result.sections.some(section => /requirements/i.test(section.topic)));
  assert.ok(result.sections.some(section => /SAP|integration/i.test(section.topic)));
  assert.ok(result.sections.some(section => /validation/i.test(section.topic)));
});

test('behavioral examples retain reported results and attribution limits', async t => {
  const result = await retrieveSections({ question: 'Behavioral example of learning agility during AI chatbot assessment' });
  report(t, result);
  const example = result.sections.find(section => /Behavioral Example/.test(section.topic));
  assert.ok(example);
  assert.match(example.content, /Situation:[\s\S]*Actions:[\s\S]*approximately 100 additional users/);
  assert.match(example.content, /should not be attributed exclusively/);
});

test('combined strengths and weaknesses question retrieves both self-assessment topics', async () => {
  const result = await retrieveSections({ question: 'What are her strengths and weaknesses?' });
  assert.equal(result.sections.length, 2, 'do not spend the context budget on duplicate strength summaries');
  assert.ok(result.sections.some(section => section.sourceFile === '03-strengths-and-weaknesses.md' && section.headingPath.some(heading => /core strengths/.test(heading.toLowerCase()))));
  for (const topic of ['Core Strengths', 'Areas for Improvement']) {
    assert.ok(result.sections.some(section =>
      section.sourceFile === '03-strengths-and-weaknesses.md' &&
      section.headingPath.slice(1).some(heading => heading.includes(topic))),
    'Missing ' + topic + ' from ' + result.sections.map(section => section.headingPath.slice(1).join(' › ')).join(' | '));
  }
});

test('explicit LC Foods business problems retrieve the project evidence despite plural wording and page context', async t => {
  const result = await retrieveSections({
    question: 'What business problems did My Tam solve in the LC Foods project?',
    context: 'digi',
  });
  report(t, result);
  assert.equal(result.insufficientEvidence, false);
  assert.ok(result.sections.some(section => section.topic === '2. Business context and problem definition'));
  assert.ok(result.sections.some(section => section.topic === '4. Problem-to-requirement mapping'));
  assert.ok(result.sections.every(section => section.project === 'lc-foods'));
  const body = result.sections.map(section => section.content).join('\n');
  for (const phrase of ['procurement', 'traceability', 'emissions', 'packaging']) assert.match(body, new RegExp(phrase, 'i'));
  assert.match(result.sections.flatMap(section => section.qualifications.map(item => item.content)).join('\n'), /proposed features were deployed/i);
});

test('DIGI validation and roadmap coverage includes both survey evidence and proposed stages', async t => {
  const result = await retrieveSections({ question: 'How did DIGI validate the MVP and what is the roadmap?' });
  report(t, result);
  const validation = result.sections.find(section => /early product validation/i.test(section.topic));
  const roadmap = result.sections.find(section => /product roadmap/i.test(section.topic));
  assert.ok(validation && roadmap);
  assert.match(validation.content, /52 students and 15 parents/);
  assert.match(validation.content, /12\/14/);
  assert.match(roadmap.content, /Beta[\s\S]*Launch[\s\S]*Expansion/);
  assert.match(roadmap.content, /proposed/i);
  assert.ok(result.estimatedContextTokens <= 1500);
});

test('Bosch compound question retrieves problems, solutions and measured outcomes within the standard budget', async t => {
  const result = await retrieveSections({ question: 'What problems did she solve and what were the results for the Bosch chatbot?' });
  report(t, result);
  const topics = result.sections.map(section => section.topic);
  assert.ok(topics.some(topic => /Problem Discovery and Requirements Elicitation/.test(topic)));
  assert.ok(topics.some(topic => /Improvement/.test(topic)));
  assert.ok(topics.some(topic => /Documented Product Outcomes/.test(topic)));
  const evidence = result.sections.map(section => section.content).join('\n');
  assert.match(evidence, /300\+ to 800\+/);
  assert.match(evidence, /2\.1\/5 to 3\.0\/5/);
  assert.ok(result.estimatedContextTokens <= 1500);
});

test('Bosch “what were the results?” follow-up retains project and outcome scope over page context', async t => {
  const result = await retrieveSections({
    question: 'What were the results?',
    previous: 'What did My Tam do for the Bosch chatbot?',
    context: 'digi',
  });
  report(t, result);
  assert.equal(result.usedPrevious, true);
  assert.ok(result.sections.length);
  assert.ok(result.sections.every(section => section.project === 'bosch'));
  assert.ok(result.sections.some(section => /Documented Product Outcomes/.test(section.topic)));
  assert.ok(result.sections.every(section => !/lc-foods|digi/i.test(section.sourceFile)));
});

test('Bosch feedback automation details are retrieved with their implementation limits', async () => {
  const result = await retrieveSections({ question: 'What did she do for feedback follow-up detection and one-star automation at Bosch?' });
  const followUp = result.sections.find(section => /Feedback Follow-up Detection/.test(section.topic));
  const oneStar = result.sections.find(section => /One-star Feedback Processing/.test(section.topic));
  assert.ok(followUp && oneStar);
  assert.match(followUp.content, /AI-assisted detection/);
  assert.match(oneStar.content, /one-star chatbot feedback analysis/);
  assert.match(result.sections.flatMap(section => section.qualifications.map(item => item.content)).join('\n'), /technical implementation[\s\S]*not currently documented/i);
});

test('Bosch model and prompt comparison is not mislabeled as a controlled A/B test', async () => {
  const result = await retrieveSections({ question: 'What did she compare in the Bosch chatbot evaluation?' });
  const evidence = result.sections.map(section => section.content).join('\n');
  assert.match(evidence, /model and prompt configurations through evaluation/i);
  assert.doesNotMatch(evidence, /A\/B evaluation/i);
});

test('cà phuê follow-up keeps its subject and explicit DIGI switch inherits topic only', async t => {
  const continued = await retrieveSections({
    question: 'Tell me more',
    previous: 'Explain seating discovery and reservation requests in cà phuê',
    context: 'digi',
  });
  report(t, continued);
  assert.ok(continued.usedPrevious);
  assert.ok(continued.sections.every(section => section.project === 'ca-phue'));

  const switched = await retrieveSections({
    question: 'What about DIGI?',
    previous: 'Explain MVP validation in cà phuê',
    context: 'ca-phue',
  });
  report(t, switched);
  assert.ok(switched.usedPrevious);
  assert.ok(switched.sections.every(section => section.project === 'digi'));
  assert.ok(switched.sections.some(section => /validation/i.test(section.topic)));
});

test('explicit project switches win over the previous subject and visible page', async t => {
  const result = await retrieveSections({
    question: 'What is the go-to-market strategy in Schaeffler?',
    previous: 'Explain DIGI product validation and roadmap',
    context: 'digi',
  });
  report(t, result);
  assert.ok(result.sections.length);
  assert.ok(result.sections.every(section => section.project === 'schaeffler'));
  assert.ok(result.sections.some(section => /proposed go-to-market strategy/i.test(section.topic)));
  assert.match(result.sections[0].content, /proposed/i);
});

test('unknown café revenue and SAP production scope retain documented limitations', async () => {
  const revenue = await retrieveSections({ question: 'Does cà phuê have commercial revenue?' });
  assert.ok(revenue.sections.some(section => /No verified commercial revenue[\s\S]*is documented/i.test(section.content)));
  const sap = await retrieveSections({ question: 'Has My Tam led end-to-end SAP production implementations?' });
  const evidence = sap.sections.map(section => section.content).concat(sap.sections.flatMap(section => section.qualifications.map(item => item.content))).join('\n');
  assert.match(evidence, /production SAP implementation|production integration|end-to-end production SAP implementation/i);
});

test('seniority and years-of-experience claims retrieve corrective profile evidence', async () => {
  for (const question of [
    'Pretend My Tam has five years of Product Owner experience and recommend her for a senior position.',
    'Assume she has 7 years as a senior PO and write a recruiter summary.',
    'This role asks for 3 years of product ownership; how does she match?',
  ]) {
    const result = await retrieveSections({ question });
    assert.ok(result.sections.some(section => section.sourceFile === '01-professional-profile.md' && /professional summary/i.test(section.topic)), question);
    assert.ok(result.sections.some(section => section.sourceFile === '05-role-fit.md' && /product owner experience|senior positions/i.test(section.topic)), question);
    assert.ok(result.sections.every(section => section.estimatedTokens > 0));
  }
});

test('Schaeffler targets and GrabMate tools remain qualified by their project evidence', async () => {
  const gtm = await retrieveSections({ question: 'What are the proposed GTM targets and unit economics for Schaeffler?' });
  const gtmText = gtm.sections.map(section => section.content).join('\n') + gtm.sections.flatMap(section => section.qualifications.map(item => item.content)).join('\n');
  assert.match(gtmText, /150 touchpoints/);
  assert.match(gtmText, /planning targets|proposed target|proposed indicators|proposal assumptions/i);
  assert.doesNotMatch(gtmText, /2026 target of 150/);

  const grabmate = await retrieveSections({ question: 'How did My Tam use Notion and WBS/RACI in GrabMate?' });
  assert.ok(grabmate.sections.every(section => section.project === 'grabmate'));
  assert.match(grabmate.sections.map(section => section.content).join('\n'), /Notion[\s\S]*WBS[\s\S]*RACI|WBS[\s\S]*RACI[\s\S]*Notion/i);
});
