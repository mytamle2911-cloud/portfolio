import 'server-only';
import { createHash } from 'node:crypto';
import { links } from '../../../data/assistant-links';
import { getKnowledgeBase, normalizeQuestion } from './knowledge-base';

type Knowledge = Awaited<ReturnType<typeof getKnowledgeBase>>;
type SourceLink = { title: string; href: string };
type Chunk = {
  id: string;
  sourceFile: string;
  headingPath: string[];
  content: string;
  project?: string;
  topic: string;
  evidenceClassification?: string;
  estimatedTokens: number;
};
type IndexedChunk = {
  chunk: Chunk;
  heading: string;
  text: string;
  terms: Set<string>;
};
type RetrievalInput = {
  question: string;
  context?: string;
  previous?: string;
  contextBudget?: number;
  mode?: 'question' | 'jd';
};

const projectAliases: Record<string, string[]> = {
  'ai-ticket-agent': ['ai ticket agent', 'ai agent ticket', 'ticket agent'],
  'ca-phue': ['ca phue', 'cap hue'],
  'lc-foods': ['lc foods'],
  schaeffler: ['schaeffler'],
  grabmate: ['grabmate', 'grab mate'],
  digi: ['digi'],
  bosch: ['bosch', 'bgsv'],
};

const stopWords = new Set((
  'a an the of in on at by to for from with without as and or is are was were be been do did does ' +
  'how what which who when why where can could would should me her she my tam about tell compare between ' +
  'show explain describe more about example detail use used apply applied application experience work project projects ' +
  'evidence section team relevant job looking must have years ' +
  'va hoac cua ve voi trong tai o tu cho la co khong nao hay nhu the gi sao tam ban cho minh biet ' +
  'da su dung ung dung kinh nghiem du an cong viec tiet them cach nhu the nao'
).split(' '));

const contains = (text: string, phrase: string) => !!phrase && (' ' + text + ' ').includes(' ' + phrase + ' ');
const terms = (text: string) => new Set(text.split(' ')
  .filter(term => term.length > 1 && !stopWords.has(term))
  .map(term => {
    if (/^integrat(?:e|es|ed|ing|ions?)$/.test(term)) return 'integration';
    if (term === 'results' || term === 'result') return 'outcome';
    if (term === 'challenge' || term === 'issue') return 'problem';
    // Normalize common English plurals so a question about “problems” can
    // retrieve a section headed “problem definition” without fuzzy matching.
    if (term.length > 4 && /s$/.test(term) && !/(ss|us|is)$/.test(term)) return term.slice(0, -1);
    return term;
  }));

// A conservative estimate based on UTF-8 bytes, including headings and framing.
const estimate = (text: string) => Math.ceil(Buffer.byteLength(text, 'utf8') / 3) + 12;
const administrative = /assistant response guidelines|matching rules|response quality rules|dynamic retrieval or owner confirmation|cross references|owner review|recruiter keyword retrieval rules/i;
const boundary = /evidence boundar/i;
const summary = /recruiter (questions?|answers?)|competency|keyword mapping|project identity|project overview|employment overview|achievement summary|role fit|relevance to target roles|tools and technologies applied|purpose/i;

function projectFor(file: string) {
  if (file === '02-work-experience.md') return 'bosch';
  if (!file.startsWith('projects/')) return;
  const name = file.slice('projects/'.length, -3);
  return name === 'cap-hue' ? 'ca-phue' : name;
}

function classifySection(file: string, headingPath: string[], content: string) {
  const explicit = content.match(/(?:^|\n)\s*\*{0,2}Evidence (?:classification|category)\*{0,2}:\*{0,2}[ \t]*(?:\r?\n\s*)?([^\r\n]+)/im)?.[1]?.trim();
  if (explicit) return explicit;
  const heading = normalizeQuestion(headingPath.join(' '));
  if (/\b(development areas?|areas for improvement|weakness(?:es)?|documented gaps?|evidence limitations?)\b/.test(heading)) {
    return 'Development area or documented limitation';
  }
  if (/\b(evidence boundaries|limitations?)\b/.test(heading)) return 'Explicit evidence limitation';
  if (file === '02-work-experience.md') return 'Professional experience — Bosch internship';
  if (file.startsWith('projects/')) {
    const project = projectFor(file);
    const labels: Record<string, string> = {
      'ai-ticket-agent': 'Applied graduation prototype',
      'ca-phue': 'Applied personal MVP; foundational technical application',
      'lc-foods': 'Applied academic consulting case; proposed solution',
      schaeffler: 'Applied innovation project; proposed commercialization',
      grabmate: 'Applied academic proof of concept; offline analysis',
      digi: 'Early-stage startup MVP and validation; proposed strategy where labeled',
    };
    return labels[project ?? ''] ?? 'Applied project evidence';
  }
  if (file === '03-strengths-and-weaknesses.md') return 'Owner-reported attributes and documented behavioral examples';
  if (file === '01-professional-profile.md') return 'Professional profile; distinguish self-reported positioning from employment evidence';
  return undefined;
}

function sections(file: string, markdown: string): Chunk[] {
  const chunks: Chunk[] = [];
  const headings: { level: number; title: string }[] = [];
  const occurrences = new Map<string, number>();
  let lines: string[] = [];
  let fence: string | undefined;

  function flush() {
    const content = lines.join('\n').replace(/(?:\n|^)\s*---\s*$/, '').trim();
    lines = [];
    if (!content || !headings.length) return;
    const headingPath = headings.map(({ title }) => title);
    const key = file + '#' + headingPath.map(normalizeQuestion).join('/');
    const occurrence = (occurrences.get(key) ?? 0) + 1;
    occurrences.set(key, occurrence);
    const classification = classifySection(file, headingPath, content);
    chunks.push({
      id: createHash('sha256').update(key + ':' + occurrence).digest('hex').slice(0, 20),
      sourceFile: file,
      headingPath,
      content,
      project: projectFor(file),
      topic: headingPath.at(-1)!,
      evidenceClassification: classification?.trim(),
      estimatedTokens: estimate(headingPath.join(' / ') + '\n' + content),
    });
  }

  for (const line of markdown.split(/\r?\n/)) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
      lines.push(line);
      continue;
    }
    const heading = !fence && line.match(/^ {0,3}(#{1,6})[ \t]+(.+?)\s*#*\s*$/);
    if (!heading) {
      lines.push(line);
      continue;
    }
    flush();
    const level = heading[1].length;
    while (headings.length && headings.at(-1)!.level >= level) headings.pop();
    headings.push({ level, title: heading[2].trim() });
  }
  flush();
  return chunks;
}

function aliasGroups(chunks: Chunk[], faq: Knowledge['faqBank']) {
  const groups = faq.entries.map(entry => [entry.questions.en.canonical, ...entry.questions.en.aliases,
    entry.questions.vi.canonical, ...entry.questions.vi.aliases]);
  for (const chunk of chunks) {
    if (chunk.sourceFile === '04-competency-mapping.md') {
      const list = chunk.content.match(/^JD keyword aliases:\s*\n\s*((?:-[^\r\n]+(?:\r?\n|$))+)/m)?.[1];
      if (list) groups.push([
        chunk.topic.replace(/^\d+(?:\.\d+)*\.?\s+/, ''),
        ...list.split(/\r?\n/).filter(Boolean).map(line => line.replace(/^-\s*/, '')),
      ]);
    }
    if (chunk.project && /keyword mapping/i.test(chunk.topic)) {
      for (const line of chunk.content.split('\n')) {
        const [, competency, aliases, evidence] = line.split('|').map(cell => cell.trim());
        if (evidence && !/^[-:]+$|^Evidence$/i.test(evidence)) groups.push([competency, ...aliases.split(/[,;]/)]);
      }
    }
  }
  return groups.map(group => [...new Set(group.map(normalizeQuestion).filter(alias => terms(alias).size))]);
}

function queryAliases(query: string, groups: string[][]) {
  const words = terms(query);
  return groups.filter(group => group.some(alias => {
    if (contains(query, alias) || contains(query, alias.replace(/^kinh nghiem /, ''))) return true;
    const aliasWords = [...terms(alias)];
    return aliasWords.length === 2 && aliasWords.every(word =>
      words.has(word) || (word.endsWith('ing') && words.has(word.slice(0, -3))));
  }));
}

function buildIndex(knowledge: Knowledge) {
  const chunks = [...knowledge.documents].flatMap(([file, content]) => sections(file, content));
  const boundaries = chunks.filter(chunk => boundary.test(chunk.topic));
  const candidates = chunks.filter(chunk => chunk.sourceFile !== '07-faq.md' &&
    !chunk.headingPath.some(heading => administrative.test(normalizeQuestion(heading))) &&
    !boundary.test(chunk.topic));
  const frequency = new Map<string, number>();
  const indexed = candidates.map(chunk => {
    const heading = normalizeQuestion(chunk.headingPath.slice(1).join(' '));
    const text = normalizeQuestion(chunk.content);
    const words = terms(heading + ' ' + text);
    for (const word of words) frequency.set(word, (frequency.get(word) ?? 0) + 1);
    return { chunk, heading, text, terms: words } satisfies IndexedChunk;
  });
  return { chunks, indexed, boundaries, frequency, faq: knowledge.faqBank, aliases: aliasGroups(chunks, knowledge.faqBank) };
}

let index: Promise<ReturnType<typeof buildIndex>> | undefined;
const getIndex = () => index ??= getKnowledgeBase().then(buildIndex);

function publicSource(chunk: Chunk): SourceLink {
  if (chunk.project && chunk.project !== 'bosch') return links[chunk.project];
  if (/^(04|06)-/.test(chunk.sourceFile)) return { title: 'Selected Works', href: '#projects' };
  return links.cv;
}

export async function retrieveSections(input: RetrievalInput) {
  const { chunks, indexed, boundaries, frequency, faq, aliases } = await getIndex();
  const question = normalizeQuestion(input.question);
  const followUp = /\b(?:there|those|these|that|this|her|she|it|them)\b/.test(question) ||
    /^(and |what about |how about |con ve |the con )|^(why|how so|tell me more\b|give me an example|what else|vi sao|tai sao|noi them|them vi du|summarize|main achievements)/.test(question) ||
    /^(what|how|why|which|and|did|does|is|are|was|were)\b.*\b(results?|outcomes?|impact|effects?|recommendation|next steps|lessons?|achievements?)\b/.test(question);
  let current = question;
  let query = question;
  let usedPrevious = false;
  let projects = Object.keys(projectAliases).filter(id => projectAliases[id].some(name => contains(current, name)));
  // A named project in the current turn always starts a new scope. Otherwise,
  // combine anaphoric follow-ups with the last answered question so terms such
  // as “results” cannot drift to whichever project is visible on the page.
  if (followUp && input.previous && !projects.length) {
    const previous = normalizeQuestion(input.previous);
    projects = Object.keys(projectAliases).filter(id => projectAliases[id].some(name => contains(previous, name)));
    query = previous + ' ' + current;
    current = query;
    usedPrevious = true;
  } else if (followUp && input.previous && projects.length) {
    // Preserve the prior topic (for example, validation) while letting the
    // explicitly named new project replace the prior project's scope.
    query = normalizeQuestion(input.previous) + ' ' + current;
    usedPrevious = true;
  }
  for (const names of Object.values(projectAliases)) {
    for (const name of names) query = (' ' + query + ' ').replaceAll(' ' + name + ' ', ' ').trim();
  }
  const pageContext = input.context?.replace(/^#/, '');
  const complex = input.mode === 'jd' || projects.length > 1;
  const broadBoschAchievementQuery = projects.includes('bosch') && !/chatbot/.test(question) && /achievement|outcome|result|there|internship/.test(current);
  const defaultBudget = input.mode === 'jd' ? 3600 : projects.length > 1 ? 2600 : broadBoschAchievementQuery ? 2200 : 1500;
  const budget = Number.isFinite(input.contextBudget) ? Math.max(0, Math.floor(input.contextBudget!)) : defaultBudget;
  const asksStrengths = /\bstrengths?\b/.test(current);
  const asksWeaknesses = /\bweakness(?:es)?\b|\bdevelopment areas\b/.test(current);
  const balancedStrengthsAndWeaknesses = asksStrengths && asksWeaknesses;
  const yearsOrSeniorityClaim = /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|several|many)\s*(?:plus\s*)?years?\b|\b(?:senior|expert|extensive)\s+(?:professional|product|business|industry|work)?\s*(?:experience|background|ownership)?\b/.test(current);

  function rank(queryText: string) {
    const keywords = [...terms(queryText)];
    const matchedAliases = queryAliases(queryText, aliases);
    return indexed.flatMap(({ chunk, heading, text, terms: words }) => {
      // Index headings that only point to another section should not compete
      // with the target section that contains the actual metrics or evidence.
      if (/^see\s+\[[^\]]+\]\(#[^)]+\)\s+for\b/i.test(chunk.content)) return [];
      if (projects.length && (!chunk.project || !projects.includes(chunk.project))) return [];
      const overlap = keywords.filter(word => words.has(word));
      const phrases = matchedAliases.flatMap(group => {
        const match = group.filter(alias => contains(heading, alias) || contains(text, alias))
          .sort((a, b) => Number(contains(heading, b)) - Number(contains(heading, a)) || b.length - a.length)[0];
        return match ? [match] : [];
      });
      const uniquePhrases = [...new Set(phrases)];
      const headingHits = overlap.filter(word => contains(heading, word));
      const headingAlias = uniquePhrases.some(alias => contains(heading, alias));
      const exact = keywords.length > 1 && (contains(heading, keywords.join(' ')) || contains(text, keywords.join(' ')));
      const strongOverlap = overlap.length >= 2 && overlap.length / keywords.length >= 0.34;
      const narrow = overlap.length === 1 && (keywords.length === 1 || (projects.length > 0 && keywords.length === 2)) &&
        ((frequency.get(overlap[0]) ?? Infinity) <= indexed.length / 8 ||
          (projects.length > 0 && contains(normalizeQuestion(chunk.topic), overlap[0])));
      const overview = !keywords.length && projects.length && /project identity|project overview|employment overview/i.test(chunk.topic);
      if (!uniquePhrases.length && !exact && !strongOverlap && !narrow && !overview) return [];
      const weight = overlap.reduce((sum, word) => sum + Math.log(1 + indexed.length / (frequency.get(word) ?? 1)), 0);
      const detail = chunk.sourceFile.startsWith('projects/') || chunk.sourceFile === '02-work-experience.md';
      const isSummary = chunk.headingPath.slice(1).some(title => summary.test(title));
      const supplementalEvidence = chunk.headingPath.some(title => /SAP BTP Hackathon/.test(title)) &&
        !['hackathon', 'sap btp', 'leave request ledger'].some(phrase => contains(queryText, phrase));
      const score = weight + headingHits.length * 3 + Math.min(uniquePhrases.length, 3) * 4 +
        (exact ? 5 : 0) + (headingAlias ? 5 : 0) + (detail && !isSummary ? 7 : 0) - (isSummary ? 5 : 0) -
        (supplementalEvidence ? 11 : 0);
      const signals = { exact, keywords: overlap, headingKeywords: headingHits, aliases: uniquePhrases,
        explicitProject: chunk.project && projects.includes(chunk.project) ? chunk.project : undefined };
      return [{ chunk, score, signals, pageMatch: Number(!!pageContext && publicSource(chunk).href === '#' + pageContext) }];
    }).sort((a, b) => b.score - a.score || b.pageMatch - a.pageMatch || a.chunk.id.localeCompare(b.chunk.id));
  }
  const ranked = rank(query);

  const selected: (typeof ranked[number] & { qualifications: Chunk[] })[] = [];
  const selectedQualifications = new Set<string>();
  const seenContent = new Set<string>();
  const coveredTerms = new Set<string>();
  let estimatedContextTokens = 0;
  const maxSections = input.mode === 'jd' ? 10 : complex ? Math.max(6, projects.length) : balancedStrengthsAndWeaknesses ? 2 : yearsOrSeniorityClaim ? 3 : 4;

  function add(candidate: typeof ranked[number]) {
    const { chunk } = candidate;
    const normalized = normalizeQuestion(chunk.content);
    if (selected.length >= maxSections || seenContent.has(normalized) ||
        selected.some(item => item.chunk.id === chunk.id)) return false;
    const qualifications = boundaries.filter(item => item.sourceFile === chunk.sourceFile &&
      !selectedQualifications.has(item.id) &&
      item.headingPath.slice(0, -1).every((heading, position) => chunk.headingPath[position] === heading));
    const cost = chunk.estimatedTokens + qualifications.reduce((sum, item) => sum + item.estimatedTokens, 0);
    if (estimatedContextTokens + cost > budget) return false;
    selected.push({ ...candidate, qualifications });
    for (const item of qualifications) selectedQualifications.add(item.id);
    seenContent.add(normalized);
    for (const term of candidate.signals.keywords) coveredTerms.add(term);
    estimatedContextTokens += cost;
    return true;
  }

  for (const project of projects) {
    if (project === 'bosch' && broadBoschAchievementQuery) continue;
    const candidate = ranked.find(item => item.chunk.project === project);
    if (candidate) add(candidate);
    else if (projects.length > 1) {
      const overview = indexed.find(item => item.chunk.project === project && /project identity|project overview/i.test(item.chunk.topic));
      if (overview) add({ chunk: overview.chunk, score: 0,
        signals: { exact: false, keywords: [], headingKeywords: [], aliases: [], explicitProject: project },
        pageMatch: Number(!!pageContext && publicSource(overview.chunk).href === '#' + pageContext) });
    }
  }

  // Reserve a small part of the existing section/token budget for each
  // explicitly requested intent. This prevents one well-matched facet from
  // crowding out the other half of a compound recruiter question.
  const requiredFacets: { query: string; matches: (chunk: Chunk) => boolean }[] = [];
  if (yearsOrSeniorityClaim) {
    requiredFacets.push(
      { query: 'professional summary career level six months Business Analyst internship', matches: chunk => chunk.sourceFile === '01-professional-profile.md' && /professional summary/i.test(chunk.topic) },
      { query: 'Product Owner experience employment project experience', matches: chunk => chunk.sourceFile === '05-role-fit.md' && /does my tam have product owner experience/i.test(chunk.topic) },
      { query: 'senior positions professional experience early career', matches: chunk => chunk.sourceFile === '05-role-fit.md' && /is my tam suitable for senior positions/i.test(chunk.topic) },
    );
  }
  if (balancedStrengthsAndWeaknesses) {
    requiredFacets.push(
      { query: 'core strengths', matches: chunk => chunk.sourceFile === '03-strengths-and-weaknesses.md' && chunk.headingPath.some(heading => /core strengths/i.test(heading)) },
      { query: 'areas for improvement', matches: chunk => chunk.sourceFile === '03-strengths-and-weaknesses.md' && chunk.headingPath.some(heading => /areas for improvement/i.test(heading)) },
    );
  }
  if (projects.includes('lc-foods') && /\bproblem|challenge|gap|issue/.test(current)) {
    requiredFacets.push({ query: 'business context problem definition', matches: chunk => chunk.project === 'lc-foods' && /business context and problem definition/i.test(chunk.topic) });
  }
  if (projects.includes('digi') && /\bvalidation|validate|survey|participant/.test(current) && /\broadmap|beta|launch|expansion/.test(current)) {
    requiredFacets.push(
      { query: 'early product validation participants survey', matches: chunk => chunk.project === 'digi' && /early product validation/i.test(chunk.topic) },
      { query: 'product roadmap beta launch expansion', matches: chunk => chunk.project === 'digi' && /product roadmap/i.test(chunk.topic) },
    );
  }
  if (projects.includes('bosch') && !/chatbot/.test(question) && /achievement|outcome|result|there|internship/.test(current)) {
    requiredFacets.push(
      { query: 'Bosch chatbot product outcomes active users ratings achievements', matches: chunk => chunk.sourceFile === '02-work-experience.md' && /3\.7 product outcomes/i.test(chunk.topic) },
      { query: 'Bosch automation business outcome reporting effort improvement', matches: chunk => chunk.sourceFile === '02-work-experience.md' && /4\.5 business outcome/i.test(chunk.topic) },
      { query: 'Bosch approval platform project scope outcomes handled rate', matches: chunk => chunk.sourceFile === '02-work-experience.md' && /5\.6 project scope and outcomes/i.test(chunk.topic) },
      { query: 'Bosch product metrics dashboard documented outcomes handled rate CSAT', matches: chunk => chunk.sourceFile === '02-work-experience.md' && /documented product outcomes/i.test(chunk.topic) },
    );
  }
  if (projects.includes('bosch') && /chatbot/.test(current)) {
    if (/problem|challenge|identify|adoption/.test(current)) {
      requiredFacets.push({ query: 'problem discovery chatbot user interviews', matches: chunk => chunk.sourceFile === '02-work-experience.md' && /problem discovery and requirements elicitation/i.test(chunk.topic) });
    }
    if (/improv|solution|what did|how did|enhance/.test(current)) {
      requiredFacets.push({ query: 'chatbot requirements solution improvement guidance', matches: chunk => chunk.sourceFile === '02-work-experience.md' && /^3\.3 product requirements and solution design$|^improvement [123]/i.test(chunk.topic) });
    }
    if (/result|outcome|impact|metric|adoption/.test(current)) {
      requiredFacets.push({ query: 'product outcomes active users chatbot results', matches: chunk => chunk.sourceFile === '02-work-experience.md' && /product outcomes/i.test(chunk.topic) });
    }
  }
  for (const facet of requiredFacets.slice(0, maxSections)) {
    const candidate = rank(facet.query).find(item => facet.matches(item.chunk));
    if (candidate) add(candidate);
  }

  // Coordinate separate evidence needs before filling the remaining budget by score.
  const facets = query.split(/\b(?:and|va)\b/).map(part => part.trim()).filter(part => {
    const words = terms(part);
    return words.size >= 2 || (words.size === 1 && queryAliases(part, aliases).length > 0);
  });
  if (facets.length > 1) {
    for (const facet of facets.slice(0, maxSections)) {
      const focus = [...terms(facet)].at(-1)!;
      const candidates = rank(facet);
      // For a short, named FAQ topic, prefer its approved source files to generic mentions.
      const topic = terms(facet).size === 1 ? faq.entries.find(entry => normalizeQuestion(entry.questions.en.canonical) === focus) : undefined;
      const preferred = candidates.filter(({ chunk, signals }) =>
        topic?.sources.some(source => source === 'cv' ? chunk.sourceFile === '01-professional-profile.md' : source === chunk.project) && signals.aliases.some(alias =>
          chunk.headingPath.slice(1).some(heading => contains(normalizeQuestion(heading), alias))));
      const preferredPool = preferred.length ? preferred : candidates;
      const best = preferredPool.find(candidate => contains(normalizeQuestion(candidate.chunk.topic), focus)) ?? preferredPool[0];
      if (best) {
        const combined = ranked.find(candidate => candidate.chunk.id === best.chunk.id);
        add(combined ?? best);
      }
    }
  }
  const highScore = ranked[0]?.score ?? 0;
  for (const candidate of ranked) {
    const addsCoverage = candidate.signals.keywords.some(word => !coveredTerms.has(word));
    if ((complex && addsCoverage) || candidate.score >= highScore * 0.55) add(candidate);
  }
  const missingProjects = projects.filter(project => !selected.some(item => item.chunk.project === project));
  return {
    sections: selected.sort((a, b) => b.score - a.score || b.pageMatch - a.pageMatch)
      .map(({ chunk, qualifications, signals, score }) => ({ ...chunk, qualifications, signals, score, source: publicSource(chunk) })),
    sources: [...new Map(selected.map(({ chunk }) => {
      const source = publicSource(chunk);
      return [source.href, source] as const;
    })).values()],
    estimatedContextTokens,
    insufficientEvidence: !selected.length || missingProjects.length > 0,
    missingProjects,
    usedPrevious,
    indexedChunkCount: indexed.length,
    parsedChunkCount: chunks.length,
  };
}
