import { createElement, Fragment, type ReactNode } from 'react';

const element = createElement;
const keyProps = (key: number | string) => ({ key });

function inline(text: string, prefix: string): ReactNode[] {
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (start > cursor) nodes.push(text.slice(cursor, start));
    let node: ReactNode = value;
    const link = value.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const href = link[2].trim();
      if (/^(https?:\/\/|mailto:|#[a-z0-9_-]+$)/i.test(href)) {
        node = element('a', { href, ...(href.startsWith('#') ? {} : { target: '_blank', rel: 'noreferrer noopener' }) }, link[1]);
      } else {
        node = value;
      }
    } else if ((value.startsWith('**') && value.endsWith('**')) || (value.startsWith('__') && value.endsWith('__'))) {
      node = element('strong', null, value.slice(2, -2));
    } else if (value.startsWith('`')) {
      node = element('code', null, value.slice(1, -1));
    } else if ((value.startsWith('*') && value.endsWith('*')) || (value.startsWith('_') && value.endsWith('_'))) {
      node = element('em', null, value.slice(1, -1));
    }
    nodes.push(element(Fragment, keyProps(`${prefix}-${index++}`), node));
    cursor = start + value.length;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

function tableCells(line: string) {
  return line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
}

function isTableRule(line: string) {
  const cells = tableCells(line);
  return line.includes('|') && cells.length > 0 && cells.every(cell => /^:?-{3,}:?$/.test(cell));
}

/** Render the assistant's limited Markdown safely; raw HTML is always text. */
export function renderAssistantMarkdown(source: string): ReactNode[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const result: ReactNode[] = [];
  let i = 0;
  let key = 0;
  const nextKey = () => `block-${key++}`;
  const blank = (line: string | undefined) => !line?.trim();

  while (i < lines.length) {
    const line = lines[i];
    if (blank(line)) { i++; continue; }
    const blockKey = nextKey();

    if (/^\s*```/.test(line)) {
      i++;
      const code: string[] = [];
      while (i < lines.length && !/^\s*```/.test(lines[i])) code.push(lines[i++]);
      if (i < lines.length) i++;
      result.push(element('pre', keyProps(blockKey), element('code', null, code.join('\n'))));
      continue;
    }

    const heading = line.match(/^ {0,3}(#{1,4})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = heading[1].length;
      result.push(element(`h${level + 2}`, keyProps(blockKey), inline(heading[2], blockKey)));
      i++;
      continue;
    }

    if (i + 1 < lines.length && line.includes('|') && isTableRule(lines[i + 1])) {
      const headers = tableCells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && !blank(lines[i])) rows.push(tableCells(lines[i++]));
      result.push(element('div', { ...keyProps(blockKey), className: 'assistantTableWrap' },
        element('table', null,
          element('thead', null, element('tr', null, headers.map((cell, column) => element('th', keyProps(column), inline(cell, `${blockKey}-h${column}`))))),
          element('tbody', null, rows.map((row, rowIndex) => element('tr', keyProps(rowIndex), headers.map((_, column) => element('td', keyProps(column), inline(row[column] ?? '', `${blockKey}-${rowIndex}-${column}`))))))
        )
      ));
      continue;
    }

    const list = line.match(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/);
    if (list) {
      const ordered = /^\s*\d/.test(line);
      const items: ReactNode[] = [];
      while (i < lines.length) {
        const item = lines[i].match(/^\s*(?:[-*+]\s+|\d+[.)]\s+)(.+)$/);
        if (!item || /^\s*\d/.test(lines[i]) !== ordered) break;
        items.push(element('li', keyProps(items.length), inline(item[1], `${blockKey}-li-${items.length}`)));
        i++;
      }
      result.push(element(ordered ? 'ol' : 'ul', { ...keyProps(blockKey), className: 'assistantList' }, items));
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''));
      result.push(element('blockquote', keyProps(blockKey), element('p', null, inline(quote.join(' '), blockKey))));
      continue;
    }

    if (/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)) {
      result.push(element('hr', keyProps(blockKey)));
      i++;
      continue;
    }

    const paragraph = [line];
    i++;
    while (i < lines.length && !blank(lines[i]) && !/^\s*(?:```|#{1,4}\s|[-*+]\s+|\d+[.)]\s+|>)/.test(lines[i])) {
      if (i + 1 < lines.length && lines[i].includes('|') && isTableRule(lines[i + 1])) break;
      paragraph.push(lines[i++]);
    }
    result.push(element('p', keyProps(blockKey), inline(paragraph.join(' '), blockKey)));
  }
  return result;
}
