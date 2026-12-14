import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const documentFiles = [
  '01-professional-profile.md', '02-work-experience.md', '03-strengths-and-weaknesses.md',
  '04-competency-mapping.md', '05-role-fit.md', '06-research-and-achievements.md', '07-faq.md',
  'projects/ai-ticket-agent.md', 'projects/cap-hue.md', 'projects/lc-foods.md',
  'projects/schaeffler.md', 'projects/grabmate.md', 'projects/digi.md',
] as const;
const publicSourceIds = ['cv', 'ai-ticket-agent', 'cap-hue', 'lc-foods', 'schaeffler', 'grabmate', 'digi'];

export type FAQEntry = {
  id: string;
  category: string;
  questions: Record<'en' | 'vi', { canonical: string; aliases: string[] }>;
  answers: Record<'en' | 'vi', string>;
  sources: string[];
};
type Composition = {
  id: string;
  faq_ids: string[];
  questions: Record<'en' | 'vi', { canonical: string; aliases: string[] }>;
  answer_strategy: 'concatenate_approved_answers_in_order';
  provider_required: false;
};
type IndexHit = { entry: FAQEntry; language: 'en' | 'vi' };
type CompositionHit = { composition: Composition; language: 'en' | 'vi' };
type FAQBank = { entries: FAQEntry[]; compositions: Composition[]; aliases: Map<string, IndexHit[]>; compositionAliases: Map<string, CompositionHit[]> };
type KnowledgeBase = { documents: ReadonlyMap<string, string>; faqBank: FAQBank };
type FAQQuestion = { question: string; previous?: string; jd: boolean; analytical?: boolean; vietnamese: (text: string) => boolean };

export function normalizeQuestion(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

function parseQuestions(value: unknown): value is Record<'en' | 'vi', { canonical: string; aliases: string[] }> {
  if (!value || typeof value !== 'object') return false;
  return (['en', 'vi'] as const).every(language => {
    const q = (value as Record<string, unknown>)[language];
    return !!q && typeof q === 'object' && typeof (q as any).canonical === 'string' &&
      !!(q as any).canonical.trim() && Array.isArray((q as any).aliases) &&
      (q as any).aliases.every((alias: unknown) => typeof alias === 'string' && !!alias.trim());
  });
}

export function parseFAQBank(raw: string): FAQBank {
  const data = JSON.parse(raw);
  if (!data || data.schema_version !== '1.0' || !Array.isArray(data.languages) ||
      !data.languages.includes('en') || !data.languages.includes('vi') ||
      !Array.isArray(data.faqs) || data.faq_count !== 60 || data.faqs.length !== 60 ||
      !Array.isArray(data.compositions)) throw new Error('Invalid FAQ bank schema.');

  const ids = new Set<string>();
  const expectedIds = new Set(Array.from({ length: 60 }, (_, index) => `FAQ-${String(index + 1).padStart(3, '0')}`));
  const entries: FAQEntry[] = data.faqs.map((entry: any) => {
    if (!entry || typeof entry.id !== 'string' || !/^FAQ-\d{3}$/.test(entry.id) || ids.has(entry.id) ||
        typeof entry.category !== 'string' || !parseQuestions(entry.questions) ||
        !entry.answers || !['en', 'vi'].every(language => typeof entry.answers[language] === 'string' && entry.answers[language].trim()) ||
        !Array.isArray(entry.sources) || !entry.sources.length ||
        entry.sources.some((source: unknown) => typeof source !== 'string' || !publicSourceIds.includes(source)) ||
        entry.status !== 'approved' || !entry.review || typeof entry.review !== 'object') {
      throw new Error('Invalid FAQ entry.');
    }
    if (!expectedIds.delete(entry.id)) throw new Error('Unexpected FAQ ID.');
    ids.add(entry.id);
    return entry as FAQEntry;
  });
  if (ids.size !== data.faq_count || expectedIds.size) throw new Error('Missing or duplicate FAQ IDs.');

  const compositions: Composition[] = data.compositions.map((composition: any) => {
    if (!composition || typeof composition.id !== 'string' || !Array.isArray(composition.faq_ids) ||
        composition.faq_ids.length < 2 || composition.faq_ids.some((id: string) => !ids.has(id)) ||
        !parseQuestions(composition.questions) || composition.answer_strategy !== 'concatenate_approved_answers_in_order' ||
        composition.provider_required !== false) throw new Error('Invalid FAQ composition.');
    return composition as Composition;
  });

  const aliases = new Map<string, IndexHit[]>();
  for (const entry of entries) for (const language of ['en', 'vi'] as const) {
    const q = entry.questions[language];
    for (const text of [q.canonical, ...q.aliases]) {
      const key = normalizeQuestion(text);
      if (!key) throw new Error('Empty FAQ alias.');
      const hits = aliases.get(key) ?? [];
      hits.push({ entry, language });
      aliases.set(key, hits);
    }
  }
  const compositionAliases = new Map<string, CompositionHit[]>();
  for (const composition of compositions) for (const language of ['en', 'vi'] as const) {
    const q = composition.questions[language];
    for (const text of [q.canonical, ...q.aliases]) {
      const key = normalizeQuestion(text);
      const hits = compositionAliases.get(key) ?? [];
      hits.push({ composition, language });
      compositionAliases.set(key, hits);
    }
  }
  return { entries, compositions, aliases, compositionAliases };
}

export async function loadKnowledgeBase(directory: string): Promise<KnowledgeBase> {
  const loaded = await Promise.all(documentFiles.map(async file => {
    try {
      const path = join(/*turbopackIgnore: true*/ directory, file);
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(/*turbopackIgnore: true*/ path));
      const lines = text.trim().split(/\r?\n/);
      if (/^#\s+\S/.test(lines[0]) && lines.length > 1) return [file, text] as const;
    } catch { /* An unavailable document must not break the assistant. */ }
    return null;
  }));
  const documents = new Map<string, string>(loaded.filter(item => item !== null));
  let faqBank: FAQBank = { entries: [], compositions: [], aliases: new Map(), compositionAliases: new Map() };
  try {
    const raw = new TextDecoder('utf-8', { fatal: true }).decode(
      await readFile(join(/*turbopackIgnore: true*/ directory, 'approved-faq-bank.json')),
    );
    faqBank = parseFAQBank(raw);
  } catch { /* Invalid or missing bank: deterministic answers are disabled. */ }
  return { documents, faqBank };
}

let cached: Promise<KnowledgeBase> | undefined;
export function getKnowledgeBase() {
  return cached ??= loadKnowledgeBase(join(process.cwd(), 'knowledge-base'));
}

function isFollowUp(question: string) {
  return /^(why|how so|tell me more|what else|and|what about|how about|vì sao|tại sao|nói thêm|còn về|thế còn)\b/.test(question);
}

function chooseLanguage(hits: { language: 'en' | 'vi' }[], question: string, previous: string, detect: (s: string) => boolean) {
  const languages = new Set(hits.map(hit => hit.language));
  if (languages.size === 1) return hits[0].language;
  return detect(question) || (previous ? detect(previous) : false) ? 'vi' : 'en';
}

export function matchFAQ(knowledge: KnowledgeBase, input: FAQQuestion) {
  if (input.jd || input.analytical) return;
  const question = normalizeQuestion(input.question);
  if (!question || isFollowUp(question)) return;

  const composedHits = knowledge.faqBank.compositionAliases.get(question);
  if (composedHits?.length) {
    const ids = new Set(composedHits.map(hit => hit.composition.id));
    if (ids.size !== 1) return;
    const composition = composedHits[0].composition;
    if (composition.faq_ids.some(id => !knowledge.faqBank.entries.some(entry => entry.id === id))) return;
    const language = chooseLanguage(composedHits, input.question, input.previous ?? '', input.vietnamese);
    const entries = composition.faq_ids.map(id => knowledge.faqBank.entries.find(entry => entry.id === id)!);
    return { id: composition.id, text: entries.map(entry => entry.answers[language]).join('\n\n'), sources: [...new Set(entries.flatMap(entry => entry.sources))] };
  }

  const hits = knowledge.faqBank.aliases.get(question);
  if (!hits?.length || new Set(hits.map(hit => hit.entry.id)).size !== 1) return;
  const entry = hits[0].entry;
  if (entry.sources.some(source => source === 'cv' ? !knowledge.documents.has('01-professional-profile.md') :
    !knowledge.documents.has(`projects/${source === 'cap-hue' ? 'cap-hue' : source}.md`))) return;
  const language = chooseLanguage(hits, input.question, input.previous ?? '', input.vietnamese);
  return { id: entry.id, text: entry.answers[language], sources: entry.sources };
}
