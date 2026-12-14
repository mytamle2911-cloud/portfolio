import { normalizeQuestion } from './knowledge-base';
import type { JDAssessmentView } from '../../../data/assistant-links';

export const analyticalIntents = [
  'jd-matching', 'role-project-matching', 'usp-identification',
  'cross-project-comparison', 'transferable-skills', 'contextual-assessment',
] as const;
export type AnalyticalIntent = typeof analyticalIntents[number];

const projectNames = ['ai ticket agent', 'ca phue', 'cap hue', 'lc foods', 'schaeffler', 'grabmate', 'digi'];
const projectIds = new Set(['ai-ticket-agent', 'ca-phue', 'lc-foods', 'schaeffler', 'grabmate', 'digi']);

export function requestsMatchPercentage(question: string) {
  const q = normalizeQuestion(question);
  return /\bmatch (?:percentage|percent|score)|\bpercentage match|\bscore (?:her|the candidate|my tam|their) fit|\bcalculate (?:a )?(?:match|fit) (?:percentage|score)|\bhow well .* fit .* percentage\b/.test(q);
}

export function hasMeaningfulJDRequirements(text: string) {
  const q = normalizeQuestion(text);
  if (!q) return false;
  if (/^\s*(?:[-*•]|\d+[.)])\s*\S/m.test(text)) {
    const items = text.split(/\r?\n/).filter(line => /^\s*(?:[-*•]|\d+[.)])\s*\S/.test(line));
    if (items.some(line => normalizeQuestion(line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '')).split(' ').length >= 1)) return true;
  }
  return /\b(?:must|required|mandatory|minimum|at least|no less than|years? (?:of )?(?:professional )?experience|experience|proficiency|proficient|qualification|qualifications|degree|certification|certificate|requirements?|skills?|knowledge of|ability to|internship experience|basic sql|sql|python|tableau|agile|scrum|uat|user stories|stakeholder|product discovery|business analysis|api integration|project management)\b/.test(q);
}

export function detectAnalyticalIntent(question: string, jdMode = false): AnalyticalIntent | undefined {
  const q = normalizeQuestion(question);
  if (jdMode || /\b(job description|job posting|job requirements|\bjd\b)\b/.test(q) ||
      requestsMatchPercentage(question)) return 'jd-matching';

  const namedProjects = projectNames.filter(name => q.includes(name)).length;
  const mentionsRole = /\b(role|position|job|business analyst|product owner|product manager|product analyst|apm|po)\b/.test(q);
  if (namedProjects >= 2 && mentionsRole && /\b(compare|comparison|versus|vs|contrast|difference|differ|match|fit|suitable|recommend)\b/.test(q)) return 'role-project-matching';
  if (mentionsRole &&
      /\b(which|what|recommend|match|best|relevant|suitable|fit)\b/.test(q) &&
      /\b(project|projects|case study|portfolio)\b/.test(q)) return 'role-project-matching';
  if (/\b(unique selling proposition|unique value proposition|unique selling point|\busp\b|what sets .* apart|differentiator|differentiates?|stand out|distinctive strength)\b/.test(q)) return 'usp-identification';
  if (/\b(transferable|transfer.*skill|apply .* skill|new industry|different industry|new domain)\b/.test(q)) return 'transferable-skills';
  if (namedProjects >= 2 && /\b(compare|comparison|versus|vs|contrast|difference|differ)\b/.test(q)) return 'cross-project-comparison';

  const evaluatesRequirements = /\b(assess|evaluate|compare|match|fit|meet|score|review)\b/.test(q);
  const jobContext = /\b(this role|the role|this position|the position|this job|the job|company|candidate|following requirements|role requirements|position requirements)\b/.test(q);
  if (evaluatesRequirements && jobContext && hasMeaningfulJDRequirements(question)) return 'jd-matching';
  if (/\b(how (?:could|can) .* contribute|contribute to .* (?:company|team|product)|(?:would|could) .* fit .* (?:company|team|role)|specific company|company .* role|assess .* candidate|candidate assessment)\b/.test(q)) return 'contextual-assessment';
  return undefined;
}

export type RequirementAssessment = {
  requirement: string;
  importance: 'mandatory' | 'core' | 'preferred' | 'unclear';
  assessment: 'demonstrated' | 'partially demonstrated' | 'foundational' | 'not documented' | 'not met';
  evidence: string[];
  sourceIds: string[];
};
export type JDStructured = {
  requirements: RequirementAssessment[];
  relevantProjects: string[];
};
export type JDEvidenceSection = {
  sourceId: string;
  content: string;
  qualifications?: Array<{ content: string }>;
  headings?: string[];
  classification?: string;
  sourceFile?: string;
};

const scoreValue: Record<RequirementAssessment['assessment'], number> = {
  demonstrated: 1, 'partially demonstrated': 0.75, foundational: 0.5,
  'not documented': 0, 'not met': 0,
};
const weightValue: Record<RequirementAssessment['importance'], number> = {
  mandatory: 3, core: 2, preferred: 1, unclear: 1,
};
const assessmentValues = new Set(Object.keys(scoreValue));
const importanceValues = new Set(Object.keys(weightValue));

function containsNormalized(source: string, phrase: string) {
  const sourceText = ` ${normalizeQuestion(source)} `;
  const target = normalizeQuestion(phrase);
  return !!target && sourceText.includes(` ${target} `);
}

// GPT may join facts that appear on adjacent lines (for example, a role title
// and internship duration). Accept that only when every material word and all
// numeric quantities in its evidence can be verified in the cited section.
function evidenceSupported(source: string, evidence: string) {
  const sourceTokens = new Set(normalizeQuestion(source).split(' '));
  const evidenceTokens = normalizeQuestion(evidence).split(' ').filter(token =>
    token && !new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with', 'was', 'were']).has(token));
  const tokenForms = (token: string) => {
    if (token === 'intern' || token === 'internship') return ['intern', 'internship'];
    if (token.endsWith('ies') && token.length > 4) return [token, `${token.slice(0, -3)}y`];
    if (token.endsWith('s') && token.length > 3) return [token, token.slice(0, -1)];
    return [token];
  };
  const sourceQuantities = quantitySignature(source);
  return evidenceTokens.length > 0 && evidenceTokens.every(token => tokenForms(token).some(form => sourceTokens.has(form))) &&
    quantitySignature(evidence).every(quantity => sourceQuantities.includes(quantity));
}

export function listJDRequirements(source: string) {
  const lineItems = source.split(/\r?\n/)
    .filter(line => /^\s*(?:[-*•]|\d+[.)])\s*\S/.test(line))
    .map(line => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);
  if (lineItems.length) return lineItems;

  // Recruiters often paste a whole JD on one line: "Requirements: - X. - Y.".
  const inline = source.match(/\b(?:requirements?|criteria)\s*:\s*([\s\S]*)$/i)?.[1];
  if (!inline) return [];
  return inline.replace(/^\s*[-*•]\s*/, '')
    .split(/(?<=[.!?])\s+[-*•]\s+(?=[A-Z0-9])/)
    .map(item => item.trim())
    .filter(Boolean);
}

const requirementStopWords = new Set(['and', 'or', 'the', 'of', 'to', 'for', 'with', 'in', 'a', 'an', 'experience', 'knowledge', 'skill', 'skills', 'method', 'methods', 'proficiency']);
const writtenNumbers: Record<string, string> = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12',
};

function requirementTokens(text: string) {
  const normalized = normalizeQuestion(text)
    .replace(/\buser acceptance test(?:ing|s)?\b/g, 'uat')
    .replace(/\belicitation\b/g, 'gathering')
    .replace(/\b(stories|story)\b/g, 'story')
    .replace(/\b(document|documentation|docs?|writing|authoring)\b/g, 'documentation')
    .replace(/\b(foundational|fundamental|beginner|basic)\b/g, 'basic')
    .replace(/\bmonths\b/g, 'month')
    .replace(/\b(years)\b/g, 'year')
    .replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, value => writtenNumbers[value]);
  const tokens = normalized.split(' ').filter(token => token && !requirementStopWords.has(token));
  return new Set(tokens);
}

function quantitySignature(text: string) {
  const normalized = normalizeQuestion(text)
    .replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, value => writtenNumbers[value]);
  return [...normalized.matchAll(/\b\d+(?:\.\d+)?\b/g)].map(match => {
    const after = normalized.slice((match.index ?? 0) + match[0].length).match(/^\s*(years?|months?|weeks?|days?|hours?)/);
    return `${match[0]}${after ? ` ${after[1].replace(/s$/, '')}` : ''}`;
  }).sort();
}

function mapRequirementToOriginal(requirement: string, originalItems: string[]) {
  const candidateTokens = requirementTokens(requirement);
  if (!candidateTokens.size) return [];
  const candidateQuantities = quantitySignature(requirement);
  if (!candidateQuantities.length && /\d|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i.test(requirement)) return [];
  const matches = originalItems.filter(original => {
    if (JSON.stringify(quantitySignature(original)) !== JSON.stringify(candidateQuantities)) return false;
    const sourceTokens = requirementTokens(original);
    if (!sourceTokens.size) return false;
    const overlap = [...sourceTokens].filter(token => candidateTokens.has(token)).length;
    // A single meaningful token can be one fragment of a combined source bullet;
    // aggregate coverage below still requires the provider to account for the whole bullet.
    return overlap / sourceTokens.size >= 0.65 || candidateTokens.size === 1 && overlap === 1;
  });
  if (!matches.length) return [];
  const mappedTokens = new Set(matches.flatMap(item => [...requirementTokens(item)]));
  const candidateCoverage = [...candidateTokens].filter(token => mappedTokens.has(token)).length / candidateTokens.size;
  return candidateCoverage >= 0.75 ? matches : [];
}

function sectionText(section: JDEvidenceSection) {
  return [section.content, ...(section.qualifications ?? []).map(item => item.content)].join('\n');
}

function isLimitationEvidence(section: JDEvidenceSection, quote: string) {
  const context = [section.classification ?? '', ...(section.headings ?? [])].join(' ');
  if (/development areas?|areas for improvement|weakness(?:es)?|documented gaps?|explicit evidence limitation|evidence boundaries/i.test(context)) return true;
  const text = sectionText(section);
  const quoteIndex = text.indexOf(quote);
  if (quoteIndex < 0) return false;
  const preceding = text.slice(0, quoteIndex);
  const lastMarker = (pattern: RegExp) => [...preceding.matchAll(pattern)].at(-1)?.index ?? -1;
  const limitationMarker = lastMarker(/(?:^|\n)\s*(?:\*{0,2})(?:limitations?|development areas?|documented gaps?|areas for improvement|not established|not documented)(?:\*{0,2})\s*:?\s*(?:\n|$)/gim);
  const positiveMarker = lastMarker(/(?:^|\n)\s*(?:\*{0,2})(?:primary evidence|supporting evidence|documented outcomes|competencies demonstrated)(?:\*{0,2})\s*:?\s*(?:\n|$)/gim);
  return limitationMarker > positiveMarker;
}

function isKeywordAliasEvidence(section: JDEvidenceSection, quote: string) {
  const text = sectionText(section);
  const quoteIndex = text.indexOf(quote);
  if (quoteIndex < 0) return false;
  const preceding = text.slice(0, quoteIndex);
  const last = (pattern: RegExp) => [...preceding.matchAll(pattern)].at(-1)?.index ?? -1;
  const aliasMarker = last(/(?:^|\n)\s*(?:\*{0,2})JD keyword aliases(?:\*{0,2})\s*:?\s*(?:\n|$)/gim);
  const affirmativeMarker = last(/(?:^|\n)\s*(?:\*{0,2})(?:primary evidence|supporting evidence|documented outcomes|competencies demonstrated)(?:\*{0,2})\s*:?\s*(?:\n|$)/gim);
  return aliasMarker > affirmativeMarker;
}

function findQuote(sections: JDEvidenceSection[], pattern: RegExp, allowedSources?: Set<string>) {
  for (const section of sections) {
    if (allowedSources && !allowedSources.has(section.sourceId)) continue;
    for (const line of sectionText(section).split(/\r?\n/)) {
      if (pattern.test(line.trim())) return { quote: line.trim(), sourceId: section.sourceId };
      pattern.lastIndex = 0;
    }
  }
  return undefined;
}

function requiredProfessionalYears(requirement: string) {
  const q = normalizeQuestion(requirement).replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, value => writtenNumbers[value]);
  const years = q.match(/\b(\d+(?:\.\d+)?)\s+years?\b/);
  if (!years || !/\b(?:professional|work|industry|experience|business analyst|product owner|product management)\b/.test(q)) return undefined;
  const threshold = Number(years[1]);
  return Number.isFinite(threshold) && threshold > 0.5 ? threshold : undefined;
}

/** Validates model output against the supplied JD and retrieved evidence before it can be scored. */
export function validateJDResponse(
  value: unknown,
  jobDescription: string,
  validSourceIds: Set<string>,
  evidenceSections: JDEvidenceSection[],
  onFailure?: (reason: string) => void,
): JDStructured | undefined {
  const reject = (reason: string) => { onFailure?.(reason); return undefined; };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return reject('invalid_output_shape');
  const data = value as Record<string, unknown>;
  if (!Array.isArray(data.requirements) || data.requirements.length < 1 || data.requirements.length > 80) return reject('invalid_output_fields');

  const explicitItems = listJDRequirements(jobDescription);
  const validatedByRequirement = new Map<string, RequirementAssessment>();
  const mappedRequirementTokens = new Map<string, Set<string>>();
  const seenProviderRequirements = new Set<string>();
  for (const raw of data.requirements) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return reject('invalid_requirement_shape');
    const item = raw as Record<string, unknown>;
    if (typeof item.requirement !== 'string' || !item.requirement.trim()) return reject('missing_requirement_text');
    const requirement = item.requirement.trim();
    const normalized = normalizeQuestion(requirement);
    if (seenProviderRequirements.has(normalized)) continue;
    seenProviderRequirements.add(normalized);
    const mappedItems = explicitItems.length ? mapRequirementToOriginal(requirement, explicitItems) :
      containsNormalized(jobDescription, requirement) ? [requirement] : [];
    if (!mappedItems.length) return reject('requirement_does_not_match_original_jd');
    if (typeof item.importance !== 'string' || !importanceValues.has(item.importance) ||
        typeof item.assessment !== 'string' || !assessmentValues.has(item.assessment) ||
        !Array.isArray(item.evidence) || item.evidence.some(quote => typeof quote !== 'string' || !quote.trim() || quote.length > 400) ||
        !Array.isArray(item.sourceIds) || item.sourceIds.some(id => typeof id !== 'string' || !validSourceIds.has(id))) return reject('invalid_assessment_or_source_fields');

    const baseImportance = item.importance as RequirementAssessment['importance'];
    const baseAssessment = item.assessment as RequirementAssessment['assessment'];
    const baseEvidence = [...new Set(item.evidence as string[])];
    const baseSourceIds = [...new Set(item.sourceIds as string[])];

    for (const originalItem of mappedItems) {
      const originalNormalized = normalizeQuestion(originalItem);
      const mappedTokens = mappedRequirementTokens.get(originalNormalized) ?? new Set<string>();
      for (const token of requirementTokens(requirement)) mappedTokens.add(token);
      mappedRequirementTokens.set(originalNormalized, mappedTokens);
      const mandatoryCue = /\b(must|required|mandatory|minimum|at least|no less than)\b/.test(originalNormalized);
      const preferredCue = /\b(preferred|nice to have|desirable|bonus)\b/.test(originalNormalized);
      let importance: RequirementAssessment['importance'] = mandatoryCue && !preferredCue ? 'mandatory' : preferredCue ? 'preferred' : 'core';
      let assessment = baseAssessment;
      let evidence = [...baseEvidence];
      let sourceIds = [...baseSourceIds];

      const basicSqlRequirement = /\bbasic sql\b|\bsql proficiency at basic level\b|\bbasic proficiency in sql\b/.test(originalNormalized);
      if (basicSqlRequirement) {
        const prioritizedSqlSections = [...evidenceSections].sort((a, b) => Number(b.sourceId === 'ca-phue') - Number(a.sourceId === 'ca-phue'));
        const sqlProof = findQuote(prioritizedSqlSections, /\b(?:SQL\s*\(basic\)|basic SQL|SQL for Data Analysis and Business Insights|\bSQL\b.*(?:PostgreSQL|Supabase|ERD|relational database)|(?:PostgreSQL|Supabase|ERD|relational database).*\bSQL\b)/i,
          new Set(['cv', 'ca-phue']));
        if (sqlProof) {
          assessment = 'demonstrated';
          evidence = [sqlProof.quote];
          sourceIds = [sqlProof.sourceId];
        }
      }

      const experienceYears = requiredProfessionalYears(originalItem);
      if (experienceYears !== undefined) {
        const sixMonthProof = findQuote(evidenceSections, /six months/i, new Set(['cv']));
        if (!sixMonthProof || !validSourceIds.has(sixMonthProof.sourceId)) return reject('missing_experience_threshold_evidence');
        assessment = 'not met';
        evidence = [sixMonthProof.quote];
        sourceIds = [sixMonthProof.sourceId];
      }

      if (['demonstrated', 'partially demonstrated', 'foundational'].includes(assessment)) {
        const independentlySupportive = evidence.filter(quote => sourceIds.some(id => evidenceSections.some(section =>
          section.sourceId === id && evidenceSupported(sectionText(section), quote) &&
          !isLimitationEvidence(section, quote) && !isKeywordAliasEvidence(section, quote))));
        if (independentlySupportive.length) {
          evidence = independentlySupportive;
          sourceIds = sourceIds.filter(id => evidence.some(quote => evidenceSections.some(section =>
            section.sourceId === id && evidenceSupported(sectionText(section), quote) &&
            !isLimitationEvidence(section, quote) && !isKeywordAliasEvidence(section, quote))));
        } else if (evidence.some(quote => sourceIds.some(id => evidenceSections.some(section =>
          section.sourceId === id && evidenceSupported(sectionText(section), quote) && isLimitationEvidence(section, quote))))) {
          // A documented development area can establish a gap, not competence.
          // Unknown capability remains "not documented", never "not met".
          assessment = 'not documented';
        } else if (evidence.length && evidence.every(quote => sourceIds.some(id => evidenceSections.some(section =>
          section.sourceId === id && evidenceSupported(sectionText(section), quote) && isKeywordAliasEvidence(section, quote))))) {
          // Retrieval aliases identify where to look; they are not evidence of
          // candidate experience. Preserve the requirement as undocumented.
          assessment = 'not documented';
          evidence = [];
          sourceIds = [];
        }
      }

      if (assessment === 'not met' && evidence.length && evidence.every(quote => sourceIds.some(id => evidenceSections.some(section =>
        section.sourceId === id && evidenceSupported(sectionText(section), quote) && isLimitationEvidence(section, quote))))) {
        // A development area documents an evidence gap, not confirmed absence.
        // The dedicated professional-years rule above remains Not met because
        // its six-month employment evidence is affirmative and not a limitation.
        assessment = 'not documented';
      }

      if (['demonstrated', 'partially demonstrated', 'foundational'].includes(assessment) && (!evidence.length || !sourceIds.length)) return reject('positive_assessment_missing_evidence');
      if (evidence.some(quote => !sourceIds.some(id => evidenceSections.some(section =>
        section.sourceId === id && evidenceSupported(sectionText(section), quote))))) return reject('evidence_quote_not_in_cited_source');

      const key = normalizeQuestion(originalItem);
      const existing = validatedByRequirement.get(key);
      if (existing && existing.assessment !== assessment) return reject('conflicting_assessments_for_combined_requirement');
      validatedByRequirement.set(key, existing ? {
        ...existing,
        importance: existing.importance === 'mandatory' || importance === 'mandatory' ? 'mandatory' : existing.importance,
        evidence: [...new Set([...existing.evidence, ...evidence])],
        sourceIds: [...new Set([...existing.sourceIds, ...sourceIds])],
      } : { requirement: explicitItems.length ? originalItem : requirement, importance, assessment, evidence, sourceIds });
    }
  }
  const requirements = [...validatedByRequirement.values()];
  if (!requirements.length) return reject('no_requirements_validated');

  if (explicitItems.length) {
    if (explicitItems.some(item => {
      const key = normalizeQuestion(item);
      const originalTokens = requirementTokens(item);
      const mappedTokens = mappedRequirementTokens.get(key);
      const coverage = mappedTokens && originalTokens.size
        ? [...originalTokens].filter(token => mappedTokens.has(token)).length / originalTokens.size
        : 0;
      return !validatedByRequirement.has(key) || coverage < 0.75;
    })) return reject('incomplete_original_requirement_coverage');
  }

  // Project suggestions are optional presentation metadata. Keep only unique,
  // known project IDs with retrieved evidence; malformed or unsupported entries
  // must not invalidate an otherwise fully validated assessment.
  const relevantProjects = Array.isArray(data.relevantProjects) ? data.relevantProjects : [];
  const supportedProjects = [...new Set(relevantProjects.filter((id): id is string =>
    typeof id === 'string' && projectIds.has(id) && validSourceIds.has(id)))].slice(0, 3);
  return { requirements, relevantProjects: supportedProjects };
}

export function calculateJDScore(data: JDStructured, _validSourceIds?: Set<string>) {
  const seen = new Set<string>();
  const requirements = data.requirements.filter(item => {
    const key = normalizeQuestion(item.requirement);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (!requirements.length) return {
    requirements, score: null, label: 'No score: no meaningful requirements were extracted.',
    mandatoryStatus: 'No mandatory requirements assessed.', weightedPoints: 0, totalWeight: 0,
  };
  const totalWeight = requirements.reduce((sum, item) => sum + weightValue[item.importance], 0);
  const weightedPoints = requirements.reduce((sum, item) => sum + weightValue[item.importance] * scoreValue[item.assessment], 0);
  const score = totalWeight > 0 ? Math.round(1000 * weightedPoints / totalWeight) / 10 : null;
  const label = score === null ? 'No score available.' : score >= 80 ? 'Strong match' : score >= 60 ? 'Moderate match' : score >= 40 ? 'Partial match' : 'Limited match';
  const mandatory = requirements.filter(item => item.importance === 'mandatory');
  const mandatoryStatus = !mandatory.length ? 'No mandatory requirements were identified.' :
    mandatory.some(item => item.assessment === 'not met') ? 'At least one mandatory requirement is not met.' :
    mandatory.some(item => item.assessment === 'not documented') ? 'At least one mandatory requirement could not be verified.' :
    mandatory.some(item => item.assessment === 'foundational' || item.assessment === 'partially demonstrated') ? 'At least one mandatory requirement has partial evidence.' :
    'All identified mandatory requirements are demonstrated with supporting evidence.';
  return { requirements, score, label, mandatoryStatus, weightedPoints, totalWeight };
}

export function formatJDResult(data: JDStructured, _validSourceIds?: Set<string>, sourceLabels: Record<string, string> = {}) {
  const result = calculateJDScore(data);
  const total = result.requirements.length;
  const demonstrated = result.requirements.filter(item => item.assessment === 'demonstrated').length;
  const statusLabel: Record<RequirementAssessment['assessment'], string> = {
    demonstrated: '✓ Demonstrated', 'partially demonstrated': '◷ Partially demonstrated',
    foundational: '◦ Foundational', 'not documented': '— Not documented', 'not met': '× Not met',
  };
  const number = result.score === null ? 'Not calculated' : `${Number.isInteger(result.score) ? result.score.toFixed(0) : result.score.toFixed(1)}%`;
  const lines = [
    '## JD matching review',
    `# ${number}`,
    `**${result.score === null ? 'Insufficient criteria' : result.label}** · ${demonstrated}/${total} requirements demonstrated`,
    '**Portfolio evidence-based match score** — not an official ATS score or hiring probability.',
    '',
    `**Calculation:** 100 × ${result.weightedPoints.toFixed(2)} / ${result.totalWeight} = ${number}`,
    '**Assessment values:** Demonstrated 1.00 · Partially demonstrated 0.75 · Foundational 0.50 · Not documented / Not met 0.00.',
    '**Requirement weights:** Mandatory 3 · Core 2 · Preferred 1 · Unclear 1 (treated as preferred).',
    `**Mandatory requirements:** ${result.mandatoryStatus}`,
  ];
  if (total) {
    lines.push('', '### Requirement-by-requirement assessment');
    for (const item of result.requirements) {
      const weight = weightValue[item.importance];
      const assumption = item.importance === 'unclear' ? ' · importance unclear, treated as preferred' : '';
      lines.push(`- **${item.requirement}** — ${statusLabel[item.assessment]} · ${item.importance} (weight ${weight}${assumption ? '; unclear weight' : ''}).`);
      for (const quote of item.evidence) {
        const labels = item.sourceIds.map(id => sourceLabels[id] ?? id).join(', ');
        lines.push(`  - Evidence: “${quote}”${labels ? ` — ${labels}` : ''}`);
      }
    }
  }
  const gaps = result.requirements.filter(item => ['partially demonstrated', 'foundational', 'not documented', 'not met'].includes(item.assessment));
  if (gaps.length) lines.push('', '### Relevant gaps', ...gaps.map(item => `- **${item.requirement}** — ${item.assessment}.`));
  if (data.relevantProjects.length) {
    const names: Record<string, string> = { 'ai-ticket-agent': 'AI Ticket Agent', 'ca-phue': 'cà phuê', 'lc-foods': 'LC Foods', schaeffler: 'Schaeffler', grabmate: 'GrabMate', digi: 'DIGI' };
    lines.push('', '### Relevant projects', ...data.relevantProjects.map(id => `- ${names[id]}`));
  }
  const sourceIds = [...new Set([...result.requirements.flatMap(item => item.sourceIds), ...data.relevantProjects])];
  const structured: JDAssessmentView = {
    score: result.score,
    label: result.label,
    demonstratedCount: demonstrated,
    totalRequirements: total,
    mandatoryStatus: result.mandatoryStatus,
    requirements: result.requirements.map(item => ({ ...item })),
    relevantProjects: [...data.relevantProjects],
    scoring: {
      weightedPoints: result.weightedPoints,
      totalWeight: result.totalWeight,
      calculation: result.score === null
        ? 'No score calculated because no meaningful requirements were assessed.'
        : `100 × ${result.weightedPoints.toFixed(2)} / ${result.totalWeight} = ${Number.isInteger(result.score) ? result.score.toFixed(0) : result.score.toFixed(1)}%`,
      requirementWeights: { ...weightValue },
      assessmentValues: { ...scoreValue },
    },
  };
  return { text: lines.join('\n'), sourceIds, structured };
}
