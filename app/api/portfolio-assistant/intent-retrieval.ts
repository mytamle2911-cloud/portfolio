import { retrieveSections } from './retrieval';
import { listJDRequirements, type AnalyticalIntent } from './analysis';

const projectIds = ['ai-ticket-agent', 'ca-phue', 'lc-foods', 'schaeffler', 'grabmate', 'digi'];
const names: Record<string, string> = {
  'ai-ticket-agent': 'AI Ticket Agent', 'ca-phue': 'cà phuê', 'lc-foods': 'LC Foods',
  schaeffler: 'Schaeffler', grabmate: 'GrabMate', digi: 'DIGI',
};

function comparisonQuery(question: string) {
  const q = question.toLowerCase();
  const expansions = [
    [/data analysis|data analytics|analytics/, 'quantitative analysis survey metrics model evaluation'],
    [/business analysis|requirements|process mapping/, 'problem discovery requirements workflow business rules'],
    [/product owner|product ownership|product manager/, 'product discovery MVP validation roadmap product decisions'],
    [/project management|delivery/, 'planning team coordination WBS RACI deliverables'],
    [/technical|technology|implementation/, 'system architecture APIs data model prototype technology'],
    [/product strategy|go to market|gtm/, 'market positioning business model commercialization'],
  ];
  return question + ' ' + expansions.filter(([pattern]) => (pattern as RegExp).test(q)).map(([, text]) => text).join(' ');
}

function jdEvidenceQuery(requirement: string) {
  const q = requirement.toLowerCase();
  const expansions = [
    [/\b(?:professional|employment|internship|years?|months?)\b/, 'employment overview Bosch Business Analyst Intern duration early-career professional experience'],
    [/\broadmap|lifecycle|release\b/, 'DIGI proposed roadmap MVP Beta Launch Expansion project roadmap not commercial releases'],
    [/\banalytics?|metrics?|kpi|data\b/, 'product performance dashboard adoption engagement user satisfaction DAU WAU MAU Stickiness Handled Rate CSAT'],
    [/\bbacklog|user stor|sprint\b/, 'Bosch user stories tasks Azure DevOps delivery coordination end-to-end commercial backlog limitation'],
    [/\bcommercial|ownership|owner\b/, 'professional commercial product ownership end-to-end product backlog development areas limitations not established'],
    [/\bai\b|artificial intelligence|machine learning/, 'AI artificial intelligence chatbot enhancement Python OpenAI API automation AI-related project AI learning credential'],
  ];
  return `${requirement} ${expansions.filter(([pattern]) => (pattern as RegExp).test(q)).map(([, terms]) => terms).join(' ')}`;
}

export async function retrieveForIntent(input: { question: string; context?: string; previous?: string; jdMode: boolean }, intent?: AnalyticalIntent) {
  if (intent === 'role-project-matching') {
    const candidates = await Promise.all(projectIds.map(async project => {
      const result = await retrieveSections({ question: `${input.question} evidence in ${names[project]}`, context: input.context, contextBudget: 520 });
      const section = result.sections.find(item => item.project === project);
      return section ? { section, project, score: section.score, tokenCost: section.estimatedTokens + section.qualifications.reduce((sum, item) => sum + item.estimatedTokens, 0) } : undefined;
    }));
    const selected = candidates.filter((item): item is NonNullable<typeof item> => !!item)
      .sort((a, b) => b.score - a.score || projectIds.indexOf(a.project) - projectIds.indexOf(b.project)).slice(0, 3);
    let tokens = 0;
    const sections = selected.filter(item => {
      if (tokens + item.tokenCost > 2600) return false;
      tokens += item.tokenCost;
      return true;
    }).map(item => item.section);
    return { sections, sources: [...new Map(sections.map(section => [section.source.href, section.source])).values()],
      estimatedContextTokens: tokens, insufficientEvidence: !sections.length, missingProjects: [], usedPrevious: false,
      indexedChunkCount: candidates.length, parsedChunkCount: candidates.length };
  }
  if (intent === 'jd-matching' || input.jdMode) {
    const retrieved = await retrieveSections({ question: input.question, context: input.context, previous: input.previous, mode: 'jd' });
    // Example assessments contain requirements from sample job descriptions, not candidate evidence.
    // Supplying them to a new JD can cause the model to copy an unrelated threshold into its assessment.
    const isIndexOnly = (section: typeof retrieved.sections[number]) => section.headingPath.some(heading =>
      /job fit evaluation examples|relevant jd keywords|source audit and exact website labels|exact cv skill groups|exact assistant competency labels|project-to-competency index|competencies demonstrated/i.test(heading));
    const baseSections = retrieved.sections.filter(section => !isIndexOnly(section));
    const sectionCost = (section: typeof baseSections[number]) => section.estimatedTokens +
      section.qualifications.reduce((sum, item) => sum + item.estimatedTokens, 0);
    const requirements = listJDRequirements(input.question);
    // When the JD lists criteria, retrieve each criterion separately before
    // filling context. A single broad query can otherwise spend the whole
    // existing budget on repeated Product Owner summaries and miss a distinct
    // skill such as AI knowledge.
    const sections = requirements.length ? [] : [...baseSections];
    const protectedEvidenceIds = new Set<string>();
    const addEvidence = (section: typeof baseSections[number], protect = false) => {
      if (sections.some(item => item.id === section.id)) {
        if (protect) protectedEvidenceIds.add(section.id);
        return;
      }
      let total = sections.reduce((sum, item) => sum + sectionCost(item), 0);
      while (sections.length && total + sectionCost(section) > 3600) {
        let removable = -1;
        for (let index = sections.length - 1; index >= 0; index--) {
          if (!protectedEvidenceIds.has(sections[index].id)) { removable = index; break; }
        }
        if (removable < 0) return;
        total -= sectionCost(sections.splice(removable, 1)[0]);
      }
      if (total + sectionCost(section) <= 3600) {
        sections.push(section);
        if (protect) protectedEvidenceIds.add(section.id);
      }
    };
    const evidenceBudget = () => sections.reduce((sum, section) => sum + sectionCost(section), 0);
    const updateBase = () => ({
      ...retrieved,
      sections,
      sources: [...new Map(sections.map(section => [section.source.href, section.source])).values()],
      estimatedContextTokens: evidenceBudget(),
      insufficientEvidence: !sections.length,
    });

    if (requirements.length) {
      const facets = await Promise.all(requirements.map(requirement => retrieveSections({
        question: jdEvidenceQuery(requirement), context: input.context, contextBudget: 900,
      })));
      for (let index = 0; index < requirements.length; index++) {
        const candidates = facets[index].sections.filter(section => !isIndexOnly(section));
        const substantive = candidates.filter(section =>
          !/competencies demonstrated|exact cv skill groups|exact assistant competency labels|project-to-competency index/i.test(section.topic));
        // Employment overview is retrieved as a dedicated evidence section
        // below so that the broad role summary cannot crowd out distinct criteria.
        const employmentThreshold = /\b(?:professional|employment|internship|years?|months?)\b/i.test(requirements[index]);
        const backlogRequirement = /\bbacklog\b/i.test(requirements[index]);
        const sqlRequirement = /\bsql\b/i.test(requirements[index]);
        const detailedBoschRequirement = /requirements?|srs|user stor|uat|user acceptance|agile|scrum|sprint/i.test(requirements[index]);
        const backlogEvidence = backlogRequirement
          ? substantive.find(section => /Product Backlog & Delivery Support/i.test(section.headingPath.join(' ')))
          : undefined;
        const candidate = employmentThreshold || sqlRequirement ? undefined : backlogRequirement ? backlogEvidence :
          detailedBoschRequirement && substantive[0]?.sourceFile === '04-competency-mapping.md' ? undefined :
          substantive.find(section => !/02-work-experience\.md$/i.test(section.sourceFile) || !/Employment Overview.*Role Overview/i.test(section.headingPath.join(' '))) ?? candidates[0];
        if (candidate) addEvidence(candidate, true);

        // Keep an explicit development-area section when ownership or
        // professional-experience requirements need a documented gap check.
        if (/\b(?:commercial|ownership|professional|employment|years?)\b/i.test(requirements[index])) {
          const gap = candidates.find(section => /development area|explicit evidence limitation/i.test(section.evidenceClassification ?? ''));
          if (gap) addEvidence(gap, true);
        }
      }
    }

    // Add concrete Bosch examples only when a requirement asks for them.
    const requirementsText = requirements.join(' ');
    const needsBoschRequirements = !requirements.length || /requirements?|srs|user stor|uat|user acceptance/i.test(requirementsText);
    const needsAgileDelivery = !requirements.length || /agile|scrum|sprint|delivery/i.test(requirementsText);
    const focusedBosch = await Promise.all([
      ...(needsBoschRequirements ? [retrieveSections({
        question: 'Bosch Workstream 01 problem discovery requirements elicitation user interviews SRS user stories functional documentation UAT implementation test scenarios',
        contextBudget: 1400,
      })] : []),
      ...(needsAgileDelivery ? [retrieveSections({
        question: 'Bosch Workstream 03 Agile Scrum sprint delivery coordination Azure DevOps user stories tasks',
        contextBudget: 900,
      })] : []),
    ]);
    for (const result of focusedBosch) for (const section of result.sections) {
      if (!/02-work-experience\.md$/i.test(section.sourceFile) || isIndexOnly(section)) continue;
      addEvidence(section, true);
    }

    if (/\b(?:internship|intern|months?|years?)\b/i.test(input.question)) {
      const employmentEvidence = await retrieveSections({
        question: 'Bosch Business Analyst internship duration six months employment overview',
        contextBudget: 700,
      });
      const employment = employmentEvidence.sections.find(section =>
        /02-work-experience\.md$/i.test(section.sourceFile) && /Employment Overview/i.test(section.topic));
      if (employment) addEvidence(employment, true);
    }
    if (/\bsql\b/i.test(input.question)) {
      const [sqlEvidence, sqlCertification] = await Promise.all([
        retrieveSections({
          question: 'cà phuê SQL practical project application PostgreSQL Supabase relational database modeling ERD',
          contextBudget: 1500,
        }),
        retrieveSections({
          question: 'SQL for Data Analysis and Business Insights Coursera certification credential',
          contextBudget: 700,
        }),
      ]);
      const projectSection = sqlEvidence.sections.find(section => section.project === 'ca-phue');
      if (projectSection) addEvidence(projectSection, true);
      const certificationSection = sqlCertification.sections.find(section => section.sourceFile === '01-professional-profile.md' && /Certifications/i.test(section.headingPath.join(' ')));
      if (certificationSection) addEvidence(certificationSection, true);
    }
    if (/\bai\b|artificial intelligence/i.test(requirementsText || input.question)) {
      const aiEvidence = await Promise.all([
        retrieveSections({
          question: 'product development AI requirements competency map AI knowledge evidence',
          contextBudget: 1500,
        }),
        retrieveSections({
          question: 'Google AI Professional Certificate applied AI knowledge credential',
          contextBudget: 700,
        }),
        retrieveSections({
          question: 'AI Ticket Agent Problem-to-Requirement Mapping graduation prototype AI assisted ticket analysis',
          contextBudget: 1200,
        }),
        retrieveSections({
          question: 'Google AI Professional Certificate Coursera education certification AI learning',
          contextBudget: 700,
        }),
      ]);
      const selectedAI = [
        aiEvidence[0].sections.find(section => section.sourceFile === '04-competency-mapping.md' && /9\.1 AI Product Development/i.test(section.headingPath.join(' '))),
        aiEvidence[2].sections.find(section => section.project === 'ai-ticket-agent' && /3\. Personal Contribution/i.test(section.headingPath.join(' '))),
        aiEvidence[3].sections.find(section => section.sourceFile === '01-professional-profile.md' && /Certifications/i.test(section.headingPath.join(' '))),
      ];
      for (const section of selectedAI) if (section && !isIndexOnly(section)) addEvidence(section, true);
    }
    return updateBase();
  }
  if (intent === 'cross-project-comparison') {
    return retrieveSections({ question: comparisonQuery(input.question), context: input.context, previous: input.previous, contextBudget: 2600 });
  }
  if (intent === 'usp-identification' || intent === 'transferable-skills' || intent === 'contextual-assessment') {
    const themes = intent === 'usp-identification' ? [
      'business and technology bridge requirements stakeholder collaboration',
      'AI enabled Business Analysis automation chatbot evidence',
      'data driven product decisions product metrics analysis',
      'MVP development product discovery cross industry adaptability',
    ] : intent === 'transferable-skills' ? [
      'documented transferable competencies business technology product problem solving adaptability',
      'requirements elicitation product discovery cross functional project delivery',
      'relevant professional experience and domain knowledge development gaps',
    ] : [
      'professional profile core competencies business technology product delivery',
      'requirements analysis product discovery user validation stakeholder collaboration',
      'documented achievements projects potential contributions and relevant development gaps',
    ];
    const parts = await Promise.all(themes.map(theme => retrieveSections({
      question: `${input.question} ${theme}`, context: input.context, previous: input.previous, contextBudget: 650,
    })));
    const seen = new Set<string>();
    const sections = [] as typeof parts[number]['sections'];
    let tokens = 0;
    for (const result of parts) for (const section of result.sections) {
      const cost = section.estimatedTokens + section.qualifications.reduce((sum, item) => sum + item.estimatedTokens, 0);
      if (seen.has(section.id) || tokens + cost > 1500) continue;
      seen.add(section.id); sections.push(section); tokens += cost;
    }
    return { sections, sources: [...new Map(sections.map(section => [section.source.href, section.source])).values()],
      estimatedContextTokens: tokens, insufficientEvidence: !sections.length, missingProjects: [], usedPrevious: parts.some(part => part.usedPrevious),
      indexedChunkCount: Math.max(...parts.map(part => part.indexedChunkCount)), parsedChunkCount: Math.max(...parts.map(part => part.parsedChunkCount)) };
  }
  return retrieveSections({ question: input.question, context: input.context, previous: input.previous, mode: 'question' });
}
