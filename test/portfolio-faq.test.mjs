import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { test } from 'node:test';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') return { url: 'data:text/javascript,export%20%7B%7D', shortCircuit: true };
    if (context.parentURL?.split('?')[0].endsWith('.ts') && specifier.startsWith('.') && !extname(specifier)) return nextResolve(specifier + '.ts', context);
    return nextResolve(specifier, context);
  },
});

const { getKnowledgeBase, loadKnowledgeBase, matchFAQ, normalizeQuestion, parseFAQBank } = await import('../app/api/portfolio-assistant/knowledge-base.ts');
const { vietnamese } = await import('../data/assistant-links.ts');
const { POST } = await import('../app/api/portfolio-assistant/route.ts');
const knowledge = await getKnowledgeBase();
const match = (question, options = {}, base = knowledge) => matchFAQ(base, { question, jd: false, vietnamese, ...options });

test('loads the validated 60-entry bilingual bank with unique IDs and migrated aliases', async () => {
  assert.equal(await getKnowledgeBase(), knowledge);
  assert.equal(knowledge.faqBank.entries.length, 60);
  assert.equal(knowledge.faqBank.compositions.length, 1);
  assert.equal(knowledge.documents.size, 13);
  const ids = knowledge.faqBank.entries.map(entry => entry.id);
  assert.equal(new Set(ids).size, 60);
  for (const entry of knowledge.faqBank.entries) {
    assert.ok(entry.questions.en.canonical && entry.questions.vi.canonical);
    assert.ok(entry.answers.en && entry.answers.vi && entry.sources.length);
    for (const lang of ['en', 'vi']) {
      const canonicalMatch = match(entry.questions[lang].canonical);
      assert.equal(canonicalMatch?.id, entry.id, `${entry.id} ${lang} canonical should match exactly`);
      assert.equal(canonicalMatch?.text, entry.answers[lang], `${entry.id} ${lang} answer should remain verbatim`);
    }
  }
  const count = language => knowledge.faqBank.entries.reduce((total, entry) => total + 1 + entry.questions[language].aliases.length, 0);
  assert.ok(count('en') >= 189 && count('vi') >= 364);
  assert.ok(knowledge.faqBank.entries.some(entry => entry.questions.en.aliases.includes('What did she do at Bosch?')));
});

test('matches exact aliases, unaccented Vietnamese, case, punctuation and whitespace', () => {
  assert.equal(match('  WHO   IS MY TAM?! ').id, 'FAQ-001');
  assert.equal(match('Tâm là ai?').id, 'FAQ-001');
  assert.equal(match('TAM LA AI !!!').id, 'FAQ-001');
  assert.equal(match('DINH HUONG NGHE NGHIEP').id, 'FAQ-003');
  assert.equal(match('TAM BIET SQL KHONG').id, 'FAQ-019');
  assert.equal(match('Does she know SQL?').id, 'FAQ-019');
  const sql = match('Does she know SQL?');
  for (const term of ['SQL for Data Analysis and Business Insights — Coursera', 'cà phuê', 'PostgreSQL', 'Supabase', 'ERD']) assert.ok(sql.text.includes(term));
});

test('approved composition handles strengths and weaknesses without a provider', () => {
  for (const question of ['What are her strengths and weaknesses?', 'Diem manh va diem yeu cua Tam la gi?']) {
    const result = match(question);
    assert.equal(result.id, 'COMPOSE-STRENGTHS-WEAKNESSES');
    assert.match(result.text, /learning agility|fast learning|học nhanh/i);
    assert.match(result.text, /development areas|cần cải thiện|development areas/i);
    assert.deepEqual(result.sources, ['cv']);
  }
});

test('analytical requests, generic follow-ups, ambiguous aliases and JD mode bypass direct FAQ', async () => {
  for (const question of ['Is her SQL experience sufficient for this JD?', 'Compare DIGI and GrabMate for a Product Owner role.',
    'What about that?', 'Tell me more', 'Who is My Tam and what is her GPA?']) assert.equal(match(question), undefined, question);
  assert.equal(match('Does she know SQL?', { jd: true }), undefined);
  const clone = JSON.parse(await readFile('knowledge-base/approved-faq-bank.json', 'utf8'));
  clone.faqs[0].questions.en.aliases.push('shared ambiguous alias');
  clone.faqs[1].questions.en.aliases.push('shared ambiguous alias');
  const bank = parseFAQBank(JSON.stringify(clone));
  const ambiguousKB = { ...knowledge, faqBank: bank };
  assert.equal(match('shared ambiguous alias', {}, ambiguousKB), undefined);
});

test('missing or malformed FAQ JSON disables deterministic matching without exposing paths', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-faq-'));
  t.after(() => rm(dir, { force: true, recursive: true }));
  assert.equal((await loadKnowledgeBase(dir)).faqBank.entries.length, 0);
  await cp('knowledge-base', dir, { recursive: true });
  await rm(join(dir, 'projects/cap-hue.md'));
  const missingSource = await loadKnowledgeBase(dir);
  assert.equal(match('How did My Tam apply SQL in cà phuê?', {}, missingSource), undefined);
  await writeFile(join(dir, 'approved-faq-bank.json'), '{invalid json');
  assert.equal((await loadKnowledgeBase(dir)).faqBank.entries.length, 0);
});

function configureProvider(t, limit = 20) {
  const config = { PORTFOLIO_AI_ENABLED: 'true', OPENAI_API_KEY: 'test-key', OPENAI_MODEL: 'test-model', PORTFOLIO_AI_DAILY_LIMIT: String(limit) };
  const original = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => { for (const [key, value] of Object.entries(original)) value === undefined ? delete process.env[key] : process.env[key] = value; });
}

test('API returns exact approved FAQ and composition without provider calls; JD bypasses FAQ', async t => {
  configureProvider(t);
  const provider = t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const payload = JSON.parse(init.body);
    const output = payload.text.format.name === 'portfolio_jd_assessment'
      ? { requirements: [], strengths: [], gaps: [], relevantProjects: [], summary: 'No meaningful requirements extracted.', sourceIds: ['cv'] }
      : { answer: 'Grounded analytical answer', sourceIds: ['cv'] };
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify(output) }] }], usage: { input_tokens: 100, output_tokens: 20, total_tokens: 120 } });
  });
  const post = (question, mode = 'question', address = Math.random().toString()) => POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': address }, body: JSON.stringify({ question, mode }),
  }));
  for (const [question, id, lang] of [['Who is My Tam?', 'FAQ-001', 'en'], ['Tâm là ai?', 'FAQ-001', 'vi'],
    ['Does she know SQL?', 'FAQ-019', 'en'], ['Tam biet SQL khong', 'FAQ-019', 'vi'],
    ['What are her strengths and weaknesses?', 'COMPOSE-STRENGTHS-WEAKNESSES', 'en']]) {
    const result = await post(question);
    const payload = await result.json();
    const expected = id.startsWith('COMPOSE')
      ? knowledge.faqBank.compositions[0].faq_ids.map(component => knowledge.faqBank.entries.find(entry => entry.id === component).answers[lang]).join('\n\n')
      : knowledge.faqBank.entries.find(entry => entry.id === id).answers[lang];
    assert.equal(payload.text, expected);
    assert.ok(payload.sources.every(source => source.href.startsWith('#')));
  }
  assert.equal(provider.mock.callCount(), 0);
  const result = await post('Give me a match percentage.', 'jd');
  assert.match((await result.json()).text, /paste the job description|gửi mô tả công việc/i);
  assert.equal(provider.mock.callCount(), 0);
});

test('approved FAQ remains available when generative AI is disabled', async t => {
  const keys = ['PORTFOLIO_AI_ENABLED', 'PORTFOLIO_AI_DAILY_LIMIT', 'OPENAI_API_KEY', 'OPENAI_MODEL'];
  const original = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  process.env.PORTFOLIO_AI_ENABLED = 'false';
  process.env.PORTFOLIO_AI_DAILY_LIMIT = '0';
  delete process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_MODEL;
  t.after(() => { for (const [key, value] of Object.entries(original)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  const provider = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Provider must not be called'); });
  const post = question => POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': `ai-disabled-${question.length}` }, body: JSON.stringify({ question }),
  }));

  const faq = await post('Who is My Tam?');
  const faqBody = await faq.json();
  assert.equal(faq.status, 200);
  assert.equal(faqBody.text, knowledge.faqBank.entries.find(entry => entry.id === 'FAQ-001').answers.en);

  const generative = await post('Which measures are displayed in the Bosch product metrics dashboard?');
  const generativeBody = await generative.json();
  assert.equal(generative.status, 200);
  assert.match(generativeBody.text, /AI-generated answers are temporarily paused/i);
  assert.ok(generativeBody.sources.length > 0);
  assert.equal(provider.mock.callCount(), 0);
});
