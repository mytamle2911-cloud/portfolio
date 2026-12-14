import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { extname } from 'node:path';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.endsWith('.ts') && specifier.startsWith('.') && !extname(specifier)) {
      return nextResolve(specifier + '.ts', context);
    }
    return nextResolve(specifier, context);
  },
});

const { renderAssistantMarkdown } = await import('../app/assistant-markdown.ts');
const render = text => renderToStaticMarkup(renderAssistantMarkdown(text));

test('renders supported formatting, lists, paragraphs, headings, inline code and tables', () => {
  const html = render('## Evidence\n\nA **strong** result with `SQL`.\n\n- First\n- Second\n\n| Metric | Value |\n| --- | --- |\n| DAU | 12 |');
  assert.match(html, /<h4>Evidence<\/h4>/);
  assert.match(html, /<strong>strong<\/strong>/);
  assert.match(html, /<code>SQL<\/code>/);
  assert.match(html, /<ul[^>]*class="assistantList"[^>]*><li>First<\/li><li>Second<\/li><\/ul>/);
  assert.match(html, /<table>/);
  assert.match(html, /<th>Metric<\/th>/);
  assert.match(html, /<td>12<\/td>/);
});

test('renders raw HTML as text and rejects unsafe link protocols', () => {
  const html = render('<img src=x onerror=alert(1)> [unsafe](javascript:alert(1)) [safe](https://example.com)');
  assert.doesNotMatch(html, /<img\b/i);
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /href="javascript:/i);
  assert.match(html, /href="https:\/\/example\.com"/);
  assert.match(html, /target="_blank"/);
});

test('keeps long unbroken content inside the responsive message container', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../app/portfolio-assistant.module.css', import.meta.url), 'utf8');
  assert.match(css, /\.markdown\s*\{[^}]*overflow-wrap:\s*anywhere/s);
  assert.match(css, /\.assistantTableWrap\s*\{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /\.markdown pre\s*\{[^}]*overflow-x:\s*auto/s);
});
