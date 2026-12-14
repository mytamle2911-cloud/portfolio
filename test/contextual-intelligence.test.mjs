import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { extname } from 'node:path';
import { test } from 'node:test';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') return { url: 'data:text/javascript,export%20%7B%7D', shortCircuit: true };
    if (context.parentURL?.split('?')[0].endsWith('.ts') && specifier.startsWith('.') && !extname(specifier)) return nextResolve(specifier + '.ts', context);
    return nextResolve(specifier);
  },
});

const { POST } = await import('../app/api/portfolio-assistant/route.ts');

test('F02 accepts a retrieved portfolio percentage metric without treating it as a match score', async t => {
  const env = { PORTFOLIO_AI_ENABLED: 'true', PORTFOLIO_AI_DAILY_LIMIT: '40', OPENAI_MODEL: 'test-model', OPENAI_API_KEY: 'test-key' };
  const old = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => { for (const [key, value] of Object.entries(old)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  let calls = 0;
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    calls++;
    const payload = JSON.parse(init.body);
    const modelInput = JSON.parse(payload.input);
    const sourceIds = [...new Set(modelInput.sections.map(section => section.sourceId))];
    const metricLine = modelInput.sections.flatMap(section => section.content.split(/\r?\n/))
      .find(line => /\d{1,3}(?:\.\d+)?\s*%/.test(line));
    assert.ok(metricLine, 'F02 retrieval should include a documented percentage outcome');
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({
      answer: `A documented internship outcome was: ${metricLine.trim()}`, sourceIds,
    }) }] }], usage: { input_tokens: 80, output_tokens: 20, total_tokens: 100 } });
  });

  const profile = await POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': 'f02-metric-profile', 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'question', question: 'Who is My Tam?' }),
  }));
  const profileBody = await profile.json();
  assert.equal(profile.status, 200);
  const followUp = await POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': 'f02-metric-followup', 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'question', question: 'Tell me more about her internship.', history: [
      { question: 'Who is My Tam?', answer: profileBody.text },
    ] }),
  }));
  const followUpBody = await followUp.json();
  assert.equal(followUp.status, 200, JSON.stringify(followUpBody));
  assert.match(followUpBody.text, /\d{1,3}(?:\.\d+)?\s*%/);
  assert.equal(calls, 1, 'FAQ-001 stays deterministic; only F02 calls the provider');
});

test('failed answer safety post-processing still records sanitized provider usage', async t => {
  const env = { PORTFOLIO_AI_ENABLED: 'true', PORTFOLIO_AI_DAILY_LIMIT: '40', OPENAI_MODEL: 'test-model', OPENAI_API_KEY: 'test-key' };
  const old = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => { for (const [key, value] of Object.entries(old)) value === undefined ? delete process.env[key] : process.env[key] = value; });
  const warning = t.mock.method(console, 'warn', () => {});
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({
    answer: 'My Tam is an 85% match.', sourceIds: ['cv'],
  }) }] }], usage: { input_tokens: 80, input_tokens_details: { cached_tokens: 10 }, output_tokens: 20, total_tokens: 100 } }));
  const response = await POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': 'postprocess-usage', 'content-type': 'application/json' },
    body: JSON.stringify({ question: 'Compare the chatbot enhancement and feedback automation initiatives at Bosch.' }),
  }));
  assert.equal(response.status, 503);
  assert.equal(fetchMock.mock.callCount(), 1);
  const log = warning.mock.calls.map(call => String(call.arguments[0]) + String(call.arguments[1])).find(value => value.includes('answer_safety_validation'));
  assert.ok(log);
  assert.match(log, /"inputTokens":80/);
  assert.match(log, /"cachedInputTokens":10/);
  assert.match(log, /"outputTokens":20/);
  assert.match(log, /"failureCode":"unverified_match_score"/);
});

test('provider request redacts confidential system names from visitor input and supplied evidence', async t => {
  const env = { PORTFOLIO_AI_ENABLED: 'true', PORTFOLIO_AI_DAILY_LIMIT: '40', OPENAI_MODEL: 'test-model', OPENAI_API_KEY: 'test-key' };
  const old = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => { for (const [key, value] of Object.entries(old)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  const requests = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    requests.push(init.body);
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ answer: 'A generic enterprise approval platform.', sourceIds: ['cv'] }) }] }], usage: { input_tokens: 40, output_tokens: 10, total_tokens: 50 } });
  });
  const response = await POST(new Request('http://localhost/api/portfolio-assistant', {
    method: 'POST', headers: { 'x-real-ip': 'prompt-redaction', 'content-type': 'application/json' },
    body: JSON.stringify({ question: 'What did the Unified Inbox system do?' }),
  }));
  assert.equal(response.status, 200);
  assert.equal(requests.length, 1);
  assert.doesNotMatch(requests[0], /Unified[\s-]+Inbox|\bUIB\b/i);
});

test('contextual transformations reuse only the preceding answer, honor language and format, and defer to explicit project switches', async t => {
  const env = { PORTFOLIO_AI_ENABLED: 'true', PORTFOLIO_AI_DAILY_LIMIT: '40', OPENAI_MODEL: 'test-model', OPENAI_API_KEY: 'test-key' };
  const old = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => { for (const [key, value] of Object.entries(old)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const request = JSON.parse(init.body);
    const input = JSON.parse(request.input);
    calls.push({ instructions: request.instructions, ...input });
    const sourceIds = [...new Set(input.sections.map(section => section.sourceId))];
    let answer;
    if (/DIGI project/i.test(input.question)) answer = 'The selected evidence describes the DIGI project.';
    else if (input.language === 'Vietnamese') answer = 'Tại Bosch, chatbot tăng từ 300+ lên 800+ người dùng hoạt động trong ba tháng; reporting giảm khoảng 50% theo tài liệu.';
    else if (/Summarize/i.test(input.question)) answer = '- Chatbot users increased from 300+ to 800+ in three months.\n- Ratings rose from 2.1/5 to 3.0/5 in three weeks.\n- Reporting effort decreased by approximately 50%, as reported.';
    else if (/Shorten/i.test(input.question)) answer = 'Bosch chatbot use and ratings improved; reporting effort fell about 50%.';
    else if (/simpler/i.test(input.question)) answer = 'More users used the chatbot, its rating went up, and reporting took less effort.';
    else if (/Turn that/i.test(input.question)) answer = '- Users: 300+ to 800+ in three months.\n- Rating: 2.1/5 to 3.0/5 in three weeks.';
    else answer = 'The same Bosch evidence, explained in English.';
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ answer, sourceIds }) }] }], usage: { input_tokens: 80, output_tokens: 30, total_tokens: 110 } });
  });

  const baseHistory = [{ question: 'What were her main Bosch internship achievements?', answer: 'Bosch chatbot active users increased from 300+ to 800+ within three months, and ratings increased from 2.1/5 to 3.0/5 in three weeks. The portfolio reports approximately 50% less manual reporting effort; its measurement method is undocumented. Team-level outcomes are not attributed solely to My Tam.' }];
  let serial = 0;
  const ask = async (question, history = baseHistory) => {
    const response = await POST(new Request('http://localhost/api/portfolio-assistant', {
      method: 'POST', headers: { 'x-real-ip': `transform-${serial++}`, 'content-type': 'application/json' },
      body: JSON.stringify({ question, history: history.slice(-5) }),
    }));
    const body = await response.json();
    assert.equal(response.status, 200, `${question}: ${JSON.stringify(body)}`);
    assert.equal(typeof body.text, 'string');
    return body.text;
  };

  const vietnamese = await ask('Bạn có thể giải thích bằng tiếng Việt không?');
  assert.match(vietnamese, /Bosch, chatbot/);
  assert.equal(calls.at(-1).language, 'Vietnamese');
  assert.equal(calls.at(-1).mode, 'contextual translation');
  assert.equal(calls.at(-1).transformationSource, baseHistory.at(-1).answer);
  assert.ok(calls.at(-1).sections.some(section => section.sourceId === 'cv'));

  const english = await ask('Dịch phần trên sang tiếng Anh.', [...baseHistory, { question: 'Bạn có thể giải thích bằng tiếng Việt không?', answer: vietnamese }]);
  assert.match(english, /English/);
  assert.equal(calls.at(-1).language, 'English');
  assert.equal(calls.at(-1).mode, 'contextual translation');

  const summarySource = '- User engagement: active users rose from 300+ to 800+ in three months.\n- Chatbot ratings increased from 2.1/5 to 3.0/5 in three weeks.\n- Reported manual reporting effort declined by approximately 50%; the measurement method is undocumented.';
  const summary = await ask('Summarize that in three bullet points.', [{ question: 'Which achievements show her BA skills at Bosch?', answer: summarySource }]);
  assert.equal((summary.match(/^-/gm) ?? []).length, 3);
  assert.equal(calls.at(-1).transformationSource, summarySource);
  assert.ok(calls.at(-1).instructions.includes('exclude unrelated qualifications or achievements'));
  assert.ok(calls.at(-1).instructions.includes('follow any requested bullet count exactly'));
  assert.ok(calls.at(-1).instructions.includes('For every metric you choose to include, preserve the exact value'));
  assert.ok(calls.at(-1).instructions.includes('If an earlier answer omits or rounds a qualifier'));
  assert.ok(calls.at(-1).instructions.includes('selected Markdown sections verify candidate facts and override any imprecise'));
  assert.match(summary, /300\+ to 800\+/);
  assert.match(summary, /approximately 50%/);
  assert.doesNotMatch(summary, /GPA|3\.74|DIGI/);

  await ask('Shorten that answer.');
  assert.equal(calls.at(-1).mode, 'contextual shortening');
  await ask('Explain that in simpler terms.');
  assert.equal(calls.at(-1).mode, 'contextual simplification');
  const formatted = await ask('Turn that into bullet points.');
  assert.equal(calls.at(-1).mode, 'contextual reformatting');
  assert.match(formatted, /^-/);

  const confidentialHistory = [{ question: 'Bosch confidential system details?', answer: 'The internal platform was called Unified Inbox (UIB).' }];
  await ask('Translate that into Vietnamese.', confidentialHistory);
  assert.doesNotMatch(calls.at(-1).transformationSource, /Unified Inbox|\bUIB\b/);

  const explicitSwitch = await ask('Now explain the DIGI project in Vietnamese.', baseHistory);
  assert.match(explicitSwitch, /DIGI project/);
  assert.equal(calls.at(-1).transformationSource, undefined);
  assert.equal(calls.at(-1).mode, 'portfolio question');
  assert.ok(calls.at(-1).sections.some(section => section.sourceId === 'digi'));
  assert.equal(calls.length, 8, 'transformations use the existing single generation call; explicit project switches use ordinary retrieval');
});

test('contextual Bosch follow-ups preserve topic, retrieve broad evidence, and redact internal names', async t => {
  const env = { PORTFOLIO_AI_ENABLED: 'true', PORTFOLIO_AI_DAILY_LIMIT: '40', OPENAI_MODEL: 'test-model', OPENAI_API_KEY: 'test-key' };
  const old = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
  Object.assign(process.env, env);
  t.after(() => { for (const [key, value] of Object.entries(old)) value === undefined ? delete process.env[key] : process.env[key] = value; });

  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const payload = JSON.parse(init.body);
    const modelInput = JSON.parse(payload.input);
    calls.push({ question: modelInput.question, sections: modelInput.sections, previous: modelInput.previous });
    const sourceIds = [...new Set(modelInput.sections.map(section => section.sourceId))];
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({
      answer: 'Unified Inbox (UIB) details are redacted in this response.', sourceIds,
    }) }] }], usage: { input_tokens: 80, output_tokens: 20, total_tokens: 100 } });
  });

  const history = [];
  const ask = async question => {
    const response = await POST(new Request('http://localhost/api/portfolio-assistant', {
      method: 'POST', headers: { 'x-real-ip': `context-${history.length}`, 'content-type': 'application/json' },
      body: JSON.stringify({ mode: 'question', question, history: history.slice(-5) }),
    }));
    const body = await response.json();
    assert.equal(response.status, 200, JSON.stringify(body));
    history.push({ question, answer: body.text });
    return body.text;
  };

  await ask('Who is My Tam?');
  const f02 = await ask('Tell me more about her internship.');
  assert.ok(f02.includes('enterprise approval platform'));
  const f03 = await ask('What were her main achievements there?');
  assert.ok(f03.includes('enterprise approval platform'));
  const f04 = await ask('Which of those achievements demonstrate her Business Analyst skills?');
  assert.ok(f04.includes('enterprise approval platform'));
  await ask('Summarize that in three bullet points.');
  await ask('Bạn có thể giải thích bằng tiếng Việt không?');

  assert.equal(calls.length, 5, 'the profile FAQ should be deterministic; all four follow-ups, including the language transformation, use the mocked provider');
  for (const call of calls) {
    assert.ok(call.sections.length > 0);
    assert.ok(!/Unified Inbox|\bUIB\b/i.test(JSON.stringify(call.sections)));
    assert.ok(!/Unified Inbox|\bUIB\b/i.test(call.previous ?? ''));
  }
  const broad = calls[1].sections.map(section => section.headings.at(-1));
  for (const heading of ['4.5 Business Outcome', '5.6 Project Scope and Outcomes', 'Documented Product Outcomes']) {
    assert.ok(broad.includes(heading), `broad achievement context missing ${heading}; got ${broad.join(' | ')}`);
  }
  assert.ok(calls[2].sections.every(section => section.sourceId === 'cv'));
});
