/**
 * 本地模板生成引擎
 *
 * 设计目标：在**没有 API Key、没有联网**的情况下，也能产出可用、可演示、可核验的阅读指南。
 * 真实性策略：
 *  1) 若匹配到内置教学档案（data/samples.ts），使用档案中的结构化信息，并标注“内置教学整理 · 未联网核验”；
 *  2) 若用户提供了原文，全部文本层结论（节奏、修辞、人称、意象、结构占比）来自 textAnalysis 的真实统计，
 *     证据为原文短引（中文 ≤40 字 / 英文 ≤16 词），不虚构页码与引文；
 *  3) 两者都没有时，只输出“待补充/待核验”的框架与问题，绝不编造情节、人物或评论。
 */
import type {
  ArchiveField,
  BackgroundItem,
  CharacterItem,
  ComparisonMatrix,
  Depth,
  Dimension,
  GenerateOptions,
  GuideResult,
  Lang,
  Level,
  ReadingMap,
  RhetoricItem,
  RubricRow,
  SourceRef,
  StrategyItem,
  WorkInput,
} from '../types';
import { LEVEL_LABEL } from '../types';
import { analyzeText, detectLanguage, detectRhetoric, lengthOf, paragraphOutline, splitSentences } from './textAnalysis';
import { findProfile, type WorkProfile } from '../data/samples';
import { pick } from './lang';

const TBD = '待核验';
const questionLimit: Record<Depth, number> = { brief: 3, standard: 4, deep: 6 };

function sliceDepth<T>(arr: T[], depth: Depth): T[] {
  const n = depth === 'brief' ? 3 : depth === 'standard' ? 5 : arr.length;
  return arr.slice(0, Math.min(n, arr.length));
}

/** 原文短引：中文 ≤36 字；英文 ≤16 词（保留词间空格，否则引文不可读） */
function shortQuote(text: string, max = 36): string | undefined {
  const lang = detectLanguage(text);
  const sentences = splitSentences(text, lang).filter((s) => lengthOf(s, lang) >= (lang === 'en' ? 4 : 6));
  if (!sentences.length) return undefined;
  if (lang === 'en') {
    const words = sentences[0].replace(/\s+/g, ' ').trim().split(' ');
    return words.length <= 16 ? words.join(' ') : `${words.slice(0, 16).join(' ')}…`;
  }
  const s = sentences[0].replace(/\s+/g, '');
  if (s.length <= max) return s;
  return `${s.slice(0, max)}…`;
}

/** 从对话提示语中猜测人物名（仅作线索，需人工确认） */
export function guessCharacters(text: string): CharacterItem[] {
  const lang = detectLanguage(text);
  if (lang === 'en') {
    const stop = new Set([
      'he', 'she', 'it', 'they', 'i', 'you', 'we', 'but', 'and', 'then', 'so', 'no', 'yes', 'what', 'who',
      'why', 'how', 'when', 'where', 'this', 'that', 'there', 'here', 'his', 'her', 'their', 'the',
    ]);
    const counter = new Map<string, number>();
    const re = /\b([A-Z][a-z]{2,})\s+(?:said|asked|replied|cried|whispered|answered|murmured|shouted)\b/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const name = m[1];
      if (stop.has(name.toLowerCase())) continue;
      counter.set(name, (counter.get(name) ?? 0) + 1);
    }
    if (!counter.size) {
      // 退一步：统计句中反复出现的首字母大写词（人名/地名的近似线索）
      const caps = text.match(/\b[A-Z][a-z]{2,}\b/g) ?? [];
      const skip = /^(The|And|But|She|Her|He|His|They|Their|It|Its|When|Then|There|This|That|What|Why|How|With|For|Not|All|Now|Some|One|But)$/;
      caps.forEach((w) => {
        if (!skip.test(w)) counter.set(w, (counter.get(w) ?? 0) + 1);
      });
    }
    return [...counter.entries()]
      .filter(([, c]) => c >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => ({
        name,
        traits: `文本中出现 ${count} 次（自动识别，需人工确认是人物名、地名还是普通名词）。`,
        relation: '关系待补充：请结合原文补全人物之间的关系与立场。',
        evidence: '由大写词与对话提示语的共现频率自动识别，仅作线索。',
      }));
  }
  const stop = new Set([
    '我', '你', '他', '她', '它', '我们', '你们', '他们', '她们', '大家', '有人', '别人', '自己',
    '这时', '后来', '于是', '但是', '可是', '然后', '所以', '如果', '因为', '一个', '那个', '什么',
    '没有', '已经', '还是', '就是', '这样', '那样', '时候', '地方', '声音',
  ]);
  const counter = new Map<string, number>();
  const re = /([\u4e00-\u9fa5]{2,3})(?=说|问|道|答|笑|喊|叫|低声|回答)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const name = m[1];
    if (stop.has(name)) continue;
    counter.set(name, (counter.get(name) ?? 0) + 1);
  }
  return [...counter.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, count]) => ({
      name,
      traits: `文本中出现 ${count} 次对话提示，人物语言是其主要刻画手段（自动识别，需人工确认是否为人名/称谓）。`,
      relation: '关系待补充：请结合原文补全人物之间的关系与立场。',
      evidence: '由对话提示语共现频率自动识别，仅作线索。',
    }));
}

function findModelSource(sources: SourceRef[]): SourceRef | undefined {
  return sources.find((s) => s.kind === 'model');
}

function workLabel(w: WorkInput): string {
  const t = w.title.trim() || '未命名作品';
  const p = w.piece.trim();
  return p ? `《${t}》· ${p}` : `《${t}》`;
}

/* ------------------------------------------------------------------ */
/* 作品档案与背景                                                       */
/* ------------------------------------------------------------------ */

function buildArchive(
  works: WorkInput[],
  profiles: (WorkProfile | undefined)[],
  opts: GenerateOptions,
  modelSource?: SourceRef,
): GuideResult['archive'] {
  const { lang, depth } = opts;
  return works.map((w, i) => {
    const p = profiles[i];
    const stats = w.text ? analyzeText(w.text) : undefined;
    const fields: ArchiveField[] = [
      {
        label: pick(lang, '作者', 'Author'),
        value: w.author.trim() || p?.author || TBD,
        kind: w.author.trim() ? 'primary' : 'model',
        sourceId: w.author.trim() ? undefined : modelSource?.id,
      },
      {
        label: pick(lang, '时代 / 语境', 'Period / context'),
        value: w.era.trim() || p?.era || TBD,
        kind: w.era.trim() ? 'primary' : 'model',
      },
      {
        label: pick(lang, '体裁', 'Genre'),
        value: w.genre.trim() || p?.genre || pick(lang, '待判断（建议补充体裁以启用体裁化分析）', 'To be determined (add a genre to enable genre-aware analysis)'),
        kind: w.genre.trim() ? 'primary' : 'model',
      },
      {
        label: pick(lang, '文本状态', 'Source text status'),
        value: w.text
          ? pick(
              lang,
              `已提供原文片段：${stats?.language === 'en' ? `${stats?.wordCount ?? 0} 词` : `${stats?.charCount ?? 0} 字`} / ${stats?.sentenceCount ?? 0} 句，可支撑文本层分析（${
                stats?.language === 'en' ? '英文按词统计' : '中文按字统计'
              }）。`,
              `Primary text provided: ${stats?.language === 'en' ? `${stats?.wordCount ?? 0} words` : `${stats?.charCount ?? 0} characters`} / ${stats?.sentenceCount ?? 0} sentences; text-level analysis is available.`,
            )
          : pick(lang, '未提供原文：仅能给出框架与问题，细读结论标为待核验。', 'No primary text: only framework and questions can be produced; close-reading claims are marked unverified.'),
        kind: w.text ? 'primary' : 'model',
      },
      {
        label: pick(lang, '版本 / 翻译', 'Edition / translation'),
        value:
          w.notes.trim() ||
          pick(
            lang,
            '待核验：请补充出版社、版次、译者或教材册次，避免不同版本差异导致误读。',
            'Unverified: add publisher, edition, translator or textbook volume; versions differ and affect reading.',
          ),
        kind: 'model',
      },
    ];
    if (p) {
      fields.push({
        label: pick(lang, '内置档案许可', 'Built-in profile licence'),
        value: p.license === 'public-domain'
          ? p.includesText
            ? pick(
                lang,
                '公版作品：本项目已收录全文，细读统计与短引可逐条对照原文复核。',
                'Public-domain work: the full text is bundled, so every statistic and short quotation can be checked against it.',
              )
            : pick(lang, '公版作品；本项目仅使用元信息与教学整理，不含原文。', 'Public-domain work; only metadata and teaching notes are used. No primary text is bundled.')
          : pick(lang, '项目原创示例文本，随仓库以 MIT 许可发布。', 'Original sample text written for this project, released under MIT.'),
        kind: 'primary',
      });
    }
    return { work: workLabel(w), fields: depth === 'brief' ? fields.slice(0, 4) : fields };
  });
}

function buildBackground(
  works: WorkInput[],
  profiles: (WorkProfile | undefined)[],
  opts: GenerateOptions,
  modelSource?: SourceRef,
): BackgroundItem[] {
  const { lang, depth, userReferences, webFindings } = opts;
  const items: BackgroundItem[] = [];

  works.forEach((w, i) => {
    const p = profiles[i];
    if (p) {
      p.background.forEach((b) => {
        items.push({
          title: `${p.title} · ${b.title}`,
          body: b.body,
          kind: 'model',
          sourceId: modelSource?.id,
        });
      });
    } else {
      items.push({
        title: pick(lang, `${w.title || '该作品'} · 背景信息缺口`, `Background gaps for ${w.title || 'the work'}`),
        body: pick(
          lang,
          '内置档案未收录该作品。请在生成前补充三类信息：①作者生平与创作年代；②所属流派与文学史位置；③版本/译本源流。缺少这些信息时，本指南不会凭猜测补写背景。',
          'This work is not in the built-in profiles. Add three kinds of information before generating: (1) author life and date of composition; (2) movement and literary-historical position; (3) edition/translation history. Without them this guide will not invent background.',
        ),
        kind: 'model',
        sourceId: modelSource?.id,
      });
    }
  });

  if (userReferences.trim()) {
    const preview = userReferences.trim().slice(0, 160).replace(/\s+/g, ' ');
    items.push({
      title: pick(lang, '用户提供的参考资料（摘录）', 'User-supplied references (excerpt)'),
      body: pick(
        lang,
        `已接收用户资料 ${userReferences.trim().length} 字，摘录：“${preview}${userReferences.trim().length > 160 ? '…' : ''}”。此类内容属于“二手解读”，需与原文互证后使用。`,
        `Received ${userReferences.trim().length} characters of user material. Excerpt: “${preview}${userReferences.trim().length > 160 ? '…' : ''}”. Treat as secondary interpretation; cross-check against the primary text.`,
      ),
      kind: 'secondary',
      sourceId: 'S-user-ref',
    });
  }

  if (webFindings?.length) {
    webFindings.slice(0, 4).forEach((f, idx) => {
      items.push({
        title: `${pick(lang, '检索结果', 'Search result')} ${idx + 1} · ${f.title}`,
        body: `${f.snippet}（${pick(lang, '来源', 'source')}: ${f.url}）`,
        kind: 'secondary',
        sourceId: `S-web-${idx + 1}`,
      });
    });
  }

  return depth === 'brief' ? items.slice(0, 3) : items;
}

/* ------------------------------------------------------------------ */
/* 阅读地图                                                            */
/* ------------------------------------------------------------------ */

function deriveStrategies(w: WorkInput): StrategyItem[] {
  if (!w.text) {
    return [
      {
        label: pick('zh', '待补充：写作策略', 'To add: writing strategies'),
        desc: '提供原文片段后，本工具会依据句长分布、人称选择、对话比例与意象密度推断写作策略；当前仅能给出体裁通用项。',
      },
    ];
  }
  const stats = analyzeText(w.text);
  const unit = stats.unit;
  const out: StrategyItem[] = [];
  if (stats.longSentenceRatio >= 0.25) {
    out.push({
      label: '长句推进',
      desc: `长句占比 ${Math.round(stats.longSentenceRatio * 100)}%（≥30 ${unit}），信息在句末才收束，读者被要求“悬置理解”，常用于压缩时间或叠加情绪。`,
    });
  }
  if (stats.shortSentenceRatio >= 0.3) {
    out.push({
      label: '短句断奏',
      desc: `短句占比 ${Math.round(stats.shortSentenceRatio * 100)}%（≤8 ${unit}），以句号切出停顿，形成顿挫与克制感。`,
    });
  }
  if (stats.dialogueRatio >= 0.02) {
    out.push({
      label: '对话承担叙事',
      desc: '引号/对话标记密度较高，人物关系与信息主要靠人物语言交代，叙述者退到背景。',
    });
  }
  if (stats.topImagery.length >= 3) {
    out.push({
      label: '意象驱动',
      desc: `高频意象：${stats.topImagery.slice(0, 4).map((i) => `${i.image}(${i.occurrences})`).join('、')}。作品以物象组织情绪，而非直接陈述。`,
    });
  }
  if (stats.repeatedPhrases.length) {
    out.push({
      label: '复沓结构',
      desc: `重复短语：${stats.repeatedPhrases.map((p) => `“${p.phrase}”×${p.count}`).join('、')}。重复处往往是主题的着力点。`,
    });
  }
  if (stats.questionCount >= 2 && stats.questionCount / Math.max(1, stats.sentenceCount) >= 0.04) {
    out.push({ label: '疑问句式', desc: `全文 ${stats.questionCount} 处问句（约占句数 ${Math.round((stats.questionCount / Math.max(1, stats.sentenceCount)) * 100)}%），以提问替代陈述，留出判断空间。` });
  }
  if (!out.length) {
    out.push({ label: '平实推进', desc: '统计未见明显的句长/意象/对话偏向，文本以平实推进为主，需结合具体段落判断。' });
  }
  return out;
}

function deriveTone(w: WorkInput): string {
  if (!w.text) return '未提供原文，语气判断待核验。';
  const stats = analyzeText(w.text);
  const parts: string[] = [];
  // 用“每句感叹率”而不是绝对次数，避免长文被判定为“情绪外显”
  const exRate = stats.exclamationCount / Math.max(1, stats.sentenceCount);
  parts.push(
    exRate >= 0.15
      ? `感叹句偏多（${stats.exclamationCount} 处），情绪外显`
      : `感叹句少（${stats.exclamationCount} 处），情绪多由叙述与细节承担`,
  );
  if (stats.questionCount >= 2) parts.push(`问句 ${stats.questionCount} 处，多出现在人物自我质询的位置`);
  if (stats.dialogueRatio >= 0.02) parts.push('对话与叙述交替，语气随人物切换');
  if (stats.shortSentenceRatio >= 0.3) parts.push('短句带来克制的顿挫');
  return `${parts.join('；')}。`;
}

function buildWholeMap(works: WorkInput[], profiles: (WorkProfile | undefined)[], opts: GenerateOptions): ReadingMap {
  const w = works[0];
  const p = profiles[0];
  const stats = w.text ? analyzeText(w.text) : undefined;
  const structure = p?.structure.map((s) => ({ label: s.label, share: '—', desc: s.desc })) ??
    (w.text ? paragraphOutline(w.text) : [{ label: '结构待核验', share: '—', desc: '未提供原文或内置档案，无法判断结构；请补充原文片段。' }]);

  const timeline = p?.timeline ?? (w.text ? paragraphOutline(w.text).map((seg, i) => ({
    order: `段落 ${i + 1}`,
    label: seg.label,
    desc: seg.desc,
    narrative: '顺序推进（程序按段落切分推断，需人工核验是否为倒叙/插叙）',
  })) : []);

  const turningPoints = p?.turningPoints ?? (w.text ? paragraphOutline(w.text).slice(1, 3).map((seg) => ({
    label: seg.label,
    desc: seg.desc,
    significance: '由段落占比与语义位置推断为结构性节点，具体是否构成“转折”需人工判断。',
  })) : []);

  const characters = p?.characters ?? (w.text ? guessCharacters(w.text) : []);

  return {
    kind: 'whole',
    headline: p
      ? p.summary
      : pick(opts.lang, `对《${w.title || '该作品'}》的总体阅读框架：先建立时间线与结构骨架，再定位转折与人物关系。`, `Whole-work framework for ${w.title || 'the work'}: build a timeline and structural skeleton first, then locate turning points and character relations.`),
    timeline: opts.depth === 'brief' ? timeline.slice(0, 3) : timeline,
    turningPoints: sliceDepth(turningPoints, opts.depth),
    characters: sliceDepth(characters, opts.depth === 'brief' ? 'brief' : 'standard'),
    structure: opts.depth === 'brief' ? structure.slice(0, 3) : structure,
    themes: p?.themes ?? [pick(opts.lang, '主题待核验：需结合原文与可靠评论确定，本工具不代为断言。', 'Themes unverified: determine with the primary text and reliable criticism.')],
    conflict: p?.conflict,
    ending: p?.ending,
    voice: stats ? analyzeText(w.text!).rhythmNote.split('。')[0] + '。' : undefined,
    stats,
  };
}

function buildCloseMap(works: WorkInput[], profiles: (WorkProfile | undefined)[], opts: GenerateOptions): ReadingMap {
  const w = works[0];
  const p = profiles[0];
  const stats = w.text ? analyzeText(w.text) : undefined;

  // 真实检出的修辞（来自用户提供的文本）
  const auto: RhetoricItem[] = w.text ? detectRhetoric(w.text).map((r) => ({ ...r, example: `原文短引：${r.example}` })) : [];
  const curated: RhetoricItem[] = (p?.rhetoric ?? []).map((r) => ({ ...r, detected: false }));
  const merged: RhetoricItem[] = [...auto];
  curated.forEach((c) => {
    if (!merged.some((m) => m.device === c.device)) merged.push(c);
  });

  const strategies = deriveStrategies(w);

  return {
    kind: 'close',
    headline: p
      ? p.summary
      : pick(opts.lang, `《${w.title || '该作品'}》的细读入口：从句长与修辞形态入手，再回到语气与结构。`, `Close-reading entry for ${w.title || 'the work'}: start from sentence length and figuration, then move to tone and structure.`),
    rhetoric: opts.depth === 'brief' ? merged.slice(0, 3) : merged,
    strategies: opts.depth === 'brief' ? strategies.slice(0, 2) : strategies,
    structure: p?.structure.map((s) => ({ label: s.label, share: '—', desc: s.desc })) ??
      (w.text ? paragraphOutline(w.text) : [{ label: '结构待核验', share: '—', desc: '未提供原文，无法切分结构。' }]),
    imagery: stats?.topImagery ?? [],
    voice: stats ? stats.rhythmNote.split('。')[0] + '。' : pick(opts.lang, '未提供原文，叙述视角待核验。', 'No primary text; point of view unverified.'),
    tone: deriveTone(w),
    rhythmNote: stats?.rhythmNote ?? pick(opts.lang, '未提供原文，节奏分析待核验。', 'No primary text; rhythm analysis unverified.'),
    themes: p?.themes ?? [pick(opts.lang, '主题待核验。', 'Themes unverified.')],
    stats,
  };
}

// 说明：修辞检出统一由 textAnalysis.detectRhetoric 完成（见文件顶部导入）

/* ------------------------------------------------------------------ */
/* 比较矩阵                                                            */
/* ------------------------------------------------------------------ */

const COMPARE_DIMENSIONS = ['主题', '叙事手法', '体裁', '人物塑造', '视角', '结构', '语言风格', '文化语境', '价值取向'];

function cellFor(work: WorkInput, profile: WorkProfile | undefined, dimension: string): { note: string; evidence: string } {
  if (profile?.comparison?.[dimension]) {
    return {
      note: profile.comparison[dimension],
      evidence: profile.includesText
        ? '据本项目收录的公版全文核对（可逐字复核）'
        : profile.license === 'public-domain'
          ? '转述自公版作品的情节/结构（未引用原文，未联网核验）'
          : '转述自本项目原创示例文本（可核对全文）',
    };
  }
  const stats = work.text ? analyzeText(work.text) : undefined;
  if (dimension === '语言风格' && stats) {
    return {
      note: stats.rhythmNote,
      evidence: `文本统计：句均 ${stats.avgSentenceLength} ${stats.unit}，短句占比 ${Math.round(stats.shortSentenceRatio * 100)}%`,
    };
  }
  if (dimension === '视角' && stats) {
    return { note: stats.rhythmNote.split('。')[0] + '。', evidence: '人称代词频次统计' };
  }
  if (dimension === '结构' && work.text) {
    const outline = paragraphOutline(work.text);
    return {
      note: outline.map((o) => `${o.label}（${o.share}）`).join(' → '),
      evidence: '按段落字数占比自动切分，需人工核验',
    };
  }
  if (dimension === '人物塑造' && work.text) {
    const chars = guessCharacters(work.text);
    return chars.length
      ? { note: `自动识别的人物/称谓：${chars.map((c) => c.name).join('、')}；性格判断需人工补充。`, evidence: '对话提示语共现统计' }
      : { note: '未从对话提示语中识别出稳定人物名，需人工补充。', evidence: '无' };
  }
  if (dimension === '主题') {
    if (work.text) {
      const q = shortQuote(work.text);
      return {
        note: `待确认主题：请用一句话概括，并以开篇（或关键段）的一处细节为据。候选线索：${q ? `“${q}”` : '（文本过短，暂无可引片段）'}`,
        evidence: q ? `原文短引：${q}` : '证据缺口',
      };
    }
    return { note: `待核验：请为《${work.title || '该作品'}》补充一句主题陈述，并附一处原文依据。`, evidence: '证据缺口' };
  }
  return { note: `待核验：该维度暂无《${work.title || '该作品'}》的结构化资料。`, evidence: '证据缺口' };
}

const DIMENSION_INSIGHTS: Record<string, string> = {
  主题: '先让学生各自用一句话概括主题，再看两人的概括是否可互相套用；能被套用的部分就是“共同主题”，不能套用的部分才是差异所在。',
  叙事手法: '关注“谁在讲、讲到哪里停、哪些被省略”。省略处往往比描写处更能区分两种叙事策略。',
  体裁: '体裁决定读者的阅读期待：虚构叙事允许“补白”，散文则被默认为可信的自述。期待不同，同一细节的重量也不同。',
  人物塑造: '比较人物被“看见”的方式：是靠对话自陈，还是靠他人的目光与动作细节。',
  视角: '画出“看”与“被看”的位置图：谁有权力观看，谁只能被观看，这常常直接对应主题。',
  结构: '比较时间的处理方式：是减速放大一个场景，还是用反复场面制造递减。',
  语言风格: '朗读同一长度的一段，比较停顿的位置。停顿差异即风格差异。',
  文化语境: '把作品放回它自己的问题现场：作者在回应什么？今天的读者又会误置什么？',
  价值取向: '区分“作品呈现的立场”与“叙述者的立场”，两者在反讽文本中往往相反。',
};

function buildComparison(works: WorkInput[], profiles: (WorkProfile | undefined)[], opts: GenerateOptions): ComparisonMatrix {
  const names = works.map((w) => workLabel(w));
  const dims = COMPARE_DIMENSIONS.map((dimension) => {
    const cells = works.map((w, i) => cellFor(w, profiles[i], dimension));
    return { dimension, cells, insight: DIMENSION_INSIGHTS[dimension] ?? '' };
  });
  const gaps = dims.flatMap((d) => d.cells).filter((c) => c.evidence === '证据缺口').length;
  return {
    works: names,
    dimensions: opts.depth === 'brief' ? dims.slice(0, 6) : dims,
    balanceNote: pick(
      opts.lang,
      `本矩阵为 ${names.length} 部作品 × ${dims.length} 个维度，每格独立取证；当前有 ${gaps} 个单元格缺少证据（标记为“证据缺口”）。请勿用一部作品的证据代替另一部，缺口处应补充原文或可靠资料后再下结论。`,
      `Matrix: ${names.length} works × ${dims.length} dimensions, one evidence slot per cell; ${gaps} cell(s) currently lack evidence. Do not substitute one work's evidence for another's — fill the gaps with primary text or reliable sources first.`,
    ),
  };
}

/* ------------------------------------------------------------------ */
/* 自动补充维度                                                        */
/* ------------------------------------------------------------------ */

const DIMENSION_POOL: Record<string, Omit<Dimension, 'questions'> & { questionsZh: string[]; questionsEn: string[] }> = {
  历史语境: {
    name: '历史语境',
    reason: '作品所处的制度、事件与日常生活条件会直接改变细节的重量，脱离语境容易把“当时的选择”读成“作者的失误”。',
    questionsZh: ['作品中哪些细节只有放回当时的制度/事件才能解释？', '作者在写作时最想回应的现实问题是什么？'],
    questionsEn: ['Which details only make sense against the institutions or events of the time?', 'What contemporary problem was the author responding to?'],
  },
  文化背景: {
    name: '文化背景',
    reason: '礼仪、称谓、家庭结构与信仰体系决定了人物的行为逻辑，跨文化阅读时需要显性化这些默认规则。',
    questionsZh: ['人物的哪些举动是“守礼”，哪些是“越界”？', '文本预设了读者共享哪些常识？'],
    questionsEn: ['Which gestures count as propriety, and which as transgression?', 'What common knowledge does the text assume readers share?'],
  },
  象征系统: {
    name: '象征系统',
    reason: '同一意象在不同段落反复出现并改变含义时，往往构成一套独立的象征系统，是主题的结构性证据。',
    questionsZh: ['同一意象在开头与结尾的含义是否发生了变化？', '哪些意象只在关键时刻出现？'],
    questionsEn: ['Does the same image change meaning between opening and ending?', 'Which images appear only at pivotal moments?'],
  },
  人物关系网: {
    name: '人物关系网',
    reason: '人物的性格往往由“他如何对待不同的人”定义，单看主角容易遗漏环境施加的压力。',
    questionsZh: ['画出三方关系（谁依赖谁、谁评判谁）。', '谁在这个关系网中始终没有被正面描写？'],
    questionsEn: ['Map the triangle: who depends on whom, who judges whom?', 'Who is never described directly in this network?'],
  },
  叙事视角: {
    name: '叙事视角',
    reason: '视角决定了信息的边界：叙述者看不见的地方，正是作者留给读者判断的地方。',
    questionsZh: ['叙述者知道什么、不知道什么？', '如果换一个视角重述同一场景，读者同情会转向谁？'],
    questionsEn: ['What does the narrator know and not know?', 'If another character narrated the same scene, whose side would the reader take?'],
  },
  '空间/环境': {
    name: '空间/环境',
    reason: '空间的等级与视线关系常常是社会结构的微缩模型，也是情绪的物质载体。',
    questionsZh: ['人物在空间中站在哪里？位置说明了什么？', '环境描写出现在哪些段落，承担什么功能？'],
    questionsEn: ['Where do characters stand in the space, and what does position imply?', 'Where does setting description appear, and what does it do?'],
  },
  互文性: {
    name: '互文性',
    reason: '典故、引语与体裁惯例构成文本的“回声”，辨识回声能解释某些语句为何显得熟悉。',
    questionsZh: ['文本中哪些说法让你想起别的作品？', '作者是在沿用传统，还是在改写/反讽传统？'],
    questionsEn: ['Which phrases echo other works you know?', 'Is the author inheriting the tradition, or rewriting and ironising it?'],
  },
  '版本/翻译问题': {
    name: '版本 / 翻译问题',
    reason: '教材删改、译本选择会直接改变语气与细节，比较阅读时若不统一版本，结论可能不成立。',
    questionsZh: ['你手上的版本与常见版本有何差异？', '若为译作，关键意象在原语言中可能是什么？'],
    questionsEn: ['How does your edition differ from common ones?', 'If translated, what might the key image be in the source language?'],
  },
  批评争议: {
    name: '批评争议',
    reason: '经典文本的解读史本身是教学资源：把争议摆出来，比给出单一结论更能训练判断力。',
    questionsZh: ['关于这部作品，最主要的两种相反解读是什么？', '你更接受哪一种，理由是哪一处文本证据？'],
    questionsEn: ['What are the two main rival readings of this work?', 'Which do you accept, and which textual evidence supports you?'],
  },
  伦理议题: {
    name: '伦理议题',
    reason: '文本中的旁观、羞辱、隐瞒等行为涉及可讨论的伦理判断，适合作为课堂辩论的切口。',
    questionsZh: ['谁在旁观？旁观者需要承担什么责任？', '如果把处境换到今天，行为是否仍然“可以理解”？'],
    questionsEn: ['Who is watching, and what does the bystander owe?', 'If transposed to today, would the behaviour still be “understandable”?'],
  },
  跨文化比较: {
    name: '跨文化比较',
    reason: '当比较对象来自不同文化圈时，需显性化“可比性”的前提，避免用一方的标准评判另一方。',
    questionsZh: ['两个文本中哪些概念看似对应、实则不可直译？', '比较的基准是什么？谁定的？'],
    questionsEn: ['Which concepts look equivalent but are not translatable?', 'What is the basis of comparison, and who set it?'],
  },
  声音与朗读: {
    name: '声音与朗读',
    reason: '诗歌与抒情散文的意义部分存在于声音里：停顿、重音与语速是文本的物质层。',
    questionsZh: ['跨行处应该停还是连？停多久？', '哪些音被重复，产生了什么效果？'],
    questionsEn: ['At line breaks, pause or run on? For how long?', 'Which sounds recur, and to what effect?'],
  },
};

function buildDimensions(works: WorkInput[], profiles: (WorkProfile | undefined)[], opts: GenerateOptions): Dimension[] {
  const genres = works.map((w) => w.genre || profiles[works.indexOf(w)]?.genre || '').join(' ');
  const eras = works.map((w) => w.era || '').join(' ');
  const chosen: string[] = [];
  const add = (k: string) => {
    if (!chosen.includes(k)) chosen.push(k);
  };

  // 时代距离优先：先给出“只有放回历史语境才能解释”的切口，再按体裁补充
  if (/古典|清|明|唐|宋|清末|民国|18\d\d|19[0-3]\d|Jazz|Victorian|Gilded|Edwardian/i.test(eras)) add('历史语境');
  if (/诗|poem|verse/i.test(genres)) {
    add('声音与朗读');
    add('象征系统');
  }
  if (/小说|故事|novel|fiction|short story|短篇|novella/i.test(genres)) {
    add('人物关系网');
    add('叙事视角');
    add('空间/环境');
  }
  if (/散文|essay|随笔/i.test(genres)) {
    add('空间/环境');
    add('伦理议题');
  }
  if (/译|translat/i.test(works.map((w) => w.notes).join(' '))) add('版本/翻译问题');
  if (opts.mode === 'compare') add('跨文化比较');
  add('批评争议');

  const count = opts.depth === 'brief' ? 2 : opts.depth === 'standard' ? 3 : 4;
  return chosen.slice(0, count).map((key) => {
    const d = DIMENSION_POOL[key];
    return {
      name: d.name,
      reason: d.reason,
      questions: opts.lang === 'en' ? d.questionsEn : opts.lang === 'bilingual' ? [...d.questionsZh, ...d.questionsEn] : d.questionsZh,
    };
  });
}

/* ------------------------------------------------------------------ */
/* 阅读支持与量规                                                       */
/* ------------------------------------------------------------------ */

function buildSupport(
  works: WorkInput[],
  profiles: (WorkProfile | undefined)[],
  opts: GenerateOptions,
): GuideResult['support'] {
  const { lang, level, depth, mode } = opts;
  const w = works[0];
  const p = profiles[0];
  const title = w?.title || '该作品';
  const n = questionLimit[depth];
  const pre = p?.title ? `《${p.title}》` : `《${title}》`;

  const before: string[] = [];
  const whileReading: string[] = [];
  const after: string[] = [];

  const basic = level === 'junior';
  const academic = level === 'undergrad' || level === 'teacher';

  // 读前
  before.push(
    basic
      ? pick(lang, `只看题目${pre}，写下两个猜测：它会写谁、会发生什么；读完回来对照，看看你猜错了哪里。`, `From the title ${pre} alone, write two predictions about who it is about and what happens; check them after reading.`)
      : pick(lang, `在阅读前写下你对${pre}的三个预期（主题、人物、结局），读完后逐条标注“被证实/被推翻/被复杂化”。`, `Before reading, write three expectations about ${pre} (theme, character, ending); afterwards mark each as confirmed, refuted, or complicated.`),
  );
  before.push(
    pick(lang, `先读背景卡，用一句话回答：作者写这部作品时，最想回应的是什么问题？`, `Read the background card and answer in one sentence: what problem was the author responding to?`),
  );
  before.push(
    pick(lang, `只读开头两段与结尾两段，写下你的第一印象；两者之间的落差，就是这次阅读要解决的问题。`, `Read only the first two and last two paragraphs, then write your first impression; the gap between them is the problem this reading must solve.`),
  );
  before.push(
    pick(lang, `准备一张“疑问卡”：阅读过程中至少记下三个“我不明白”，读完后挑一个最想弄清的。`, `Prepare a question card: note at least three “I don't understand” moments; afterwards pick the one you most want resolved.`),
  );
  if (p) {
    before.push(pick(lang, `留意这个提示（读完再判断是否成立）：${p.themes[0]}。`, `Keep this hypothesis in mind and test it after reading: ${p.themes[0]}.`));
  }
  if (mode === 'compare') {
    before.push(
      pick(lang, `比较阅读前先各自读一遍：为每部作品单独写一句“如果只能保留一个细节，我保留哪一个”。不要先看另一部。`, `Read each work separately first: for each, write “if only one detail could survive, which one?” Do not look at the other work yet.`),
    );
  }

  // 读中
  whileReading.push(
    pick(lang, `用“——”画出让你停顿的一处；在旁边写：这里改变了我的什么预期？`, `Underline one passage that made you pause; note beside it: which expectation did it change?`),
  );
  whileReading.push(
    pick(lang, `每读完一节/一段，用一句话概括“发生了什么”与“我知道了什么新信息”，两栏分开写。`, `After each section, write two one-line notes: what happened, and what new information you gained.`),
  );
  if (mode === 'close') {
    whileReading.push(
      pick(lang, `数一数这一段的句子长度：最长一句多少字？最短一句多少字？长短交替处通常在做什么？`, `Count sentence lengths in this passage: longest and shortest. What happens where long and short alternate?`),
    );
    whileReading.push(
      pick(lang, `标出所有比喻词（像/仿佛/如同），删掉其中一处再读，比较表达效果差在哪里。`, `Mark every simile marker; delete one and reread — what is lost?`),
    );
  } else {
    whileReading.push(
      pick(lang, `画出时间标记（季节、天色、“后来”“那年”），排出一条故事时间线，标出叙述顺序与故事顺序不一致的地方。`, `Mark time signals (season, light, “later”, “that year”), build a story timeline, and flag where narration order differs from story order.`),
    );
  }
  if (mode === 'compare') {
    whileReading.push(
      pick(lang, `为每部作品各准备一张“证据卡”：主题、视角、语言各一条，必须能指向具体位置。`, `Prepare one evidence card per work: one item each for theme, point of view, language, each pointing to a specific location.`),
    );
  }

  // 读后
  after.push(
    basic
      ? pick(lang, `用 100 字复述${pre}，必须包含：开始—转折—结束。`, `Retell ${pre} in 100 words: beginning, turn, ending.`)
      : pick(lang, `用 200 字概括${pre}的结构：哪一部分承担“转”？依据是什么？`, `Summarise the structure of ${pre} in 200 words: which part carries the turn, and on what evidence?`),
  );
  after.push(
    pick(lang, `找出全文最“不公平”的一处描写（对某人过多/过少的关注），说明作者为何这样分配笔墨。`, `Find the most “unfair” passage — where attention is given too much or too little — and explain the author's allocation of attention.`),
  );
  after.push(
    pick(lang, `如果删掉结尾最后一句，主题会变成什么？据此判断结尾的功能。`, `If the final sentence were deleted, how would the theme change? Use this to define the ending's function.`),
  );
  if (academic) {
    after.push(
      pick(lang, `用你熟悉的三种批评视角（如形式主义、文化研究、接受美学）各提一个问题，比较哪一个更能打开这篇文本。`, `Pose one question from each of three critical lenses (formalism, cultural studies, reception theory) and judge which opens the text most.`),
    );
  }

  const classroomTasks = [
    basic
      ? pick(lang, `【角色朗读】分角色朗读对话段，读完后问：谁的声音最大？谁一直没有说话？`, `[Readers' theatre] Assign roles for a dialogue passage, then ask: whose voice is loudest, and who never speaks?`)
      : pick(lang, `【结构板演】把全文切为 4 块写在便签上，小组讨论后贴到黑板上并说明切分依据。`, `[Structure on the board] Cut the text into four blocks on sticky notes; groups justify their divisions.`),
    pick(lang, `【证据接力】每人找一处原文证据支持同一观点，重复的证据要换角度。`, `[Evidence relay] Each student finds one piece of textual evidence for the same claim; duplicates must change angle.`),
    mode === 'compare'
      ? pick(lang, `【矩阵填空】发下空白比较矩阵，小组只填其中一行，再横向比对各组填法。`, `[Matrix fill] Hand out a blank comparison matrix; each group fills one row, then compare across groups.`)
      : pick(lang, `【改写实验】把一段改为第一人称/第三人称，比较信息与同情的转移。`, `[Rewriting experiment] Convert a passage to another person; compare how information and sympathy shift.`),
  ];

  const groupDiscussion = [
    pick(lang, `作者是否希望我们喜欢主人公？如果不希望，为什么还要写他？`, `Does the author want us to like the protagonist? If not, why write about him?`),
    pick(lang, `文中谁的判断最不可靠？我们能察觉到，是因为哪一处细节？`, `Whose judgement is least reliable, and which detail lets us notice?`),
    pick(lang, `如果把故事搬到今天的城市，哪一处会最先“失效”？`, `If relocated to a city today, which element would stop working first?`),
  ];

  const writingPrompts = [
    basic
      ? pick(lang, `写一封 300 字的信给文中一个人物，必须引用一处原文。`, `Write a 300-word letter to a character, quoting one passage.`)
      : pick(lang, `以“一个被误读的细节”为题写 600 字，要求：提出观点—给出两处证据—处理一个反例。`, `Write 600 words on “a misread detail”: claim, two pieces of evidence, one counterexample.`),
    pick(lang, `模仿本篇的句长节奏，写 200 字你自己的场景，并附 100 字说明你模仿了什么。`, `Imitate the sentence rhythm in 200 words of your own scene, plus 100 words on what you imitated.`),
    mode === 'compare'
      ? pick(lang, `写一篇比较短文：先给出一个“共同点”，再用两处差异推翻它的绝对性。`, `Write a short comparative essay: state one similarity, then use two differences to qualify it.`)
      : pick(lang, `为本文拟一个替代标题，并说明它改变了什么。`, `Propose an alternative title and explain what it changes.`),
  ];

  const differentiation = buildDifferentiation(level, lang, title);

  return {
    before: before.slice(0, n),
    whileReading: whileReading.slice(0, n),
    after: after.slice(0, n),
    classroomTasks,
    groupDiscussion,
    writingPrompts,
    differentiation,
  };
}

function buildDifferentiation(level: Level, lang: Lang, title: string): { level: string; suggestion: string }[] {
  void level;
  return [
    {
      level: pick(lang, '阅读困难学生', 'Struggling readers'),
      suggestion: pick(
        lang,
        `提供 5 句情节卡与人物关系图，先完成“谁—做了什么—结果”的三列表格，再进入分析；允许用口语录音代替书面回答。`,
        `Provide five plot cards and a character map; complete a who–did what–result table before analysis; allow oral recording instead of writing.`,
      ),
    },
    {
      level: pick(lang, '中等学生', 'On-level students'),
      suggestion: pick(
        lang,
        `要求每个判断必须配一处原文位置（段落号即可），训练“先证据后结论”的顺序。`,
        `Require one textual location per claim (paragraph number is enough) to train evidence-before-conclusion.`,
      ),
    },
    {
      level: pick(lang, '学有余力学生', 'Advanced students'),
      suggestion: pick(
        lang,
        `提供一篇与《${title}》观点相反的评论，要求找出该评论最有力与最薄弱之处各一处。`,
        `Give one review that argues against the common reading of ${title}; identify its strongest and weakest point.`,
      ),
    },
  ];
}

function buildRubric(level: Level, lang: Lang, mode: GenerateOptions['mode']): RubricRow[] {
  const crit4 = mode === 'compare'
    ? pick(lang, '比较分析（Cross-text comparison）', 'Cross-text comparison')
    : pick(lang, '结构与手法分析（Structure & technique）', 'Structure and technique');
  const head = pick(lang, `（${LEVEL_LABEL[level]}）`, ` (${LEVEL_LABEL[level]})`);
  return [
    {
      criterion: pick(lang, `理解与复述${head}`, `Comprehension and retelling${head}`),
      novice: pick(lang, '只能复述零散情节，时间与人物的关系混乱。', 'Retells scattered events; confuses time and character relations.'),
      developing: pick(lang, '能按顺序复述主要情节，但遗漏转折点。', 'Retells the main plot in order but misses the turning point.'),
      proficient: pick(lang, '准确复述并指出关键转折，能区分故事时间与叙述顺序。', 'Retells accurately, identifies the turn, distinguishes story time from narration order.'),
      exemplary: pick(lang, '复述中已含判断：能说明为何某个细节是“必要”的。', 'Retelling already carries judgement: explains why a detail is necessary.'),
    },
    {
      criterion: pick(lang, '证据使用（Use of evidence）', 'Use of evidence'),
      novice: pick(lang, '观点无文本依据，或依据为印象式概括。', 'Claims lack textual support or rely on impressions.'),
      developing: pick(lang, '能引用一处原文，但与观点的连接不明确。', 'Cites one passage but the link to the claim is unclear.'),
      proficient: pick(lang, '每个主要观点有独立证据，能指出证据在文中的位置。', 'Each main claim has its own evidence with a locatable position.'),
      exemplary: pick(lang, '能处理反例：指出与自身观点冲突的文本并作出回应。', 'Handles counter-evidence: names conflicting passages and responds.'),
    },
    {
      criterion: crit4,
      novice: pick(lang, '只能罗列手法名称，无法说明效果。', 'Lists device names without explaining effects.'),
      developing: pick(lang, '能说明手法效果，但停留在“更生动”一类套话。', 'Explains effects but stops at stock phrases like “more vivid”.'),
      proficient: pick(lang, '能把手法与主题、读者感受联系起来，并给出机制。', 'Links technique to theme and reader response with a mechanism.'),
      exemplary: pick(lang, '能比较不同手法的取舍：为何此处用 A 而非 B。', 'Compares choices: why A rather than B at this point.'),
    },
    {
      criterion: pick(lang, '批判性思考（Critical thinking）', 'Critical thinking'),
      novice: pick(lang, '接受单一解读，不区分作者、叙述者与读者。', 'Accepts a single reading; conflates author, narrator, reader.'),
      developing: pick(lang, '能提出一个替代解读，但缺证据或自相矛盾。', 'Offers an alternative reading but lacks evidence or is inconsistent.'),
      proficient: pick(lang, '能说明不同解读各自的证据与代价。', 'Explains the evidence and the cost of rival readings.'),
      exemplary: pick(lang, '能把文本放回语境，指出解读本身的历史性。', 'Situates the text historically and notes the historicity of reading itself.'),
    },
  ];
}

/* ------------------------------------------------------------------ */
/* 主入口                                                              */
/* ------------------------------------------------------------------ */

export function generateGuide(opts: GenerateOptions): GuideResult {
  const { mode, works, lang, depth, sources, searchUsed, engine } = opts;
  const profiles = works.map((w) => findProfile(w.title));
  const modelSource = findModelSource(sources);

  const notices: string[] = [];
  if (engine === 'local') {
    notices.push(
      pick(
        lang,
        '本地模板模式：解读由内置分析框架 + 你提供的原文统计生成，覆盖面与深度有限。配置 DeepSeek API 可增强“维度扩展、比较矩阵、讨论问题生成”。',
        'Local template mode: analysis comes from the built-in framework plus statistics over your own text. Configure a DeepSeek API key to enhance dimension expansion, comparison matrices and discussion questions.',
      ),
    );
  }
  if (!searchUsed) {
    notices.push(
      pick(
        lang,
        '未联网核验：以下内容基于你提供的资料与模型内置知识，不代表权威版本；标注“待核验”的条目请自行核实后再用于教学。',
        'Not verified online: content relies on your materials and built-in knowledge, not an authoritative edition. Verify every item marked “unverified” before classroom use.',
      ),
    );
  }
  notices.push(
    pick(
      lang,
      '版权提醒：仅可上传你拥有使用权的材料；本工具不输出长段受版权保护的原文，引文均为短引并标注位置。',
      'Copyright: upload only material you have the right to use. The tool never outputs long copyrighted passages; quotations are short and located.',
    ),
  );
  if (lang !== 'zh') {
    notices.push(
      pick(
        lang,
        '语言说明：本地模板模式下，英文覆盖任务、问题、量规与提示语；作品专有内容（人物、结构、背景条目）保留中文源文本，以便与原文对照。配置 DeepSeek 可获得全英文输出。',
        'Language note: in local mode, English covers tasks, questions, rubrics and prompts; work-specific content stays in the Chinese source for cross-checking. Configure DeepSeek for fully English output.',
      ),
    );
  }

  const hasPrimaryText = works.some((w) => lengthOf(w.text) > 60);
  if (!hasPrimaryText && mode !== 'compare') {
    notices.push(
      pick(
        lang,
        '未提供原文：修辞、节奏、句式等“文本层”结论无法由统计支撑，已相应标注为待核验，不做推测性断言。',
        'No primary text: text-level claims (figuration, rhythm, syntax) cannot be statistically supported and are marked unverified rather than guessed.',
      ),
    );
  }

  const readingMap = mode === 'whole' ? buildWholeMap(works, profiles, opts) : mode === 'close' ? buildCloseMap(works, profiles, opts) : {
    kind: 'whole' as const,
    headline: pick(
      lang,
      `比较阅读：${works.map((w) => `《${w.title || '未命名'}》`).join(' × ')}。先各自成篇，再逐维对照，最后回到“可比性”本身。`,
      `Comparative reading: ${works.map((w) => w.title || 'untitled').join(' × ')}. Read each on its own terms, compare dimension by dimension, then question comparability itself.`,
    ),
    structure: [
      { label: pick(lang, '第一步：各自成篇', 'Step 1: read separately'), share: '—', desc: pick(lang, '每部作品单独写一句主题、一处最难忘的细节，禁止交叉引用。', 'For each work, one theme sentence and one unforgettable detail — no cross-referencing yet.') },
      { label: pick(lang, '第二步：确定可比维度', 'Step 2: choose dimensions'), share: '—', desc: pick(lang, '从矩阵中挑 3 个维度，说明为什么它们对这批文本最有解释力。', 'Pick three dimensions from the matrix and justify their explanatory power here.') },
      { label: pick(lang, '第三步：逐格取证', 'Step 3: evidence per cell'), share: '—', desc: pick(lang, '每格必须有独立证据；无证据的格子留空，不许用另一部作品代填。', 'Every cell needs its own evidence; leave gaps empty rather than substituting another work.') },
      { label: pick(lang, '第四步：回到可比性', 'Step 4: question comparability'), share: '—', desc: pick(lang, '哪些差异来自作品，哪些来自体裁或时代？比较本身是否公平？', 'Which differences are textual and which come from genre or period? Is the comparison fair?') },
    ],
    themes: works.map((w) => `${workLabel(w)}：${profiles[works.indexOf(w)]?.themes?.[0] ?? '主题待核验'}`),
    voice: undefined,
    tone: undefined,
  };

  const uncertainties: string[] = [];
  if (!searchUsed) {
    uncertainties.push(pick(lang, `全部背景信息未联网核验（生成时间：${new Date().toLocaleString('zh-CN')}）。若用于公开发表或考试命题，请核对出版社版本与学术来源。`, `No online verification was performed (generated at ${new Date().toISOString()}). For publication or exam use, verify against a publisher's edition and academic sources.`));
  }
  profiles.forEach((p, i) => {
    if (p) {
      uncertainties.push(
        pick(
          lang,
          `《${p.title}》的背景与解读来自本项目内置教学整理（${p.note}），不含页码与直接引文；具体表述请以权威版本与教材核验。`,
          `Background and interpretation for ${p.title} come from this project's built-in teaching notes (${p.note}); no page numbers or direct quotations are given. Verify against an authoritative edition.`,
        ),
      );
    } else if (works[i]) {
      uncertainties.push(
        pick(
          lang,
          `《${works[i].title || '未命名作品'}》未收录于内置档案：作者生平、创作年代、流派定位均待补充，本指南未作推断。`,
          `${works[i].title || 'Untitled'} is not in the built-in profiles: author biography, date and movement are missing, and no inference has been made.`,
        ),
      );
    }
  });
  works.forEach((w) => {
    if (w.text && lengthOf(w.text) < 200) {
      const unit = detectLanguage(w.text) === 'en' ? '词' : '字';
      uncertainties.push(
        pick(lang, `《${w.title || '该作品'}》提供的文本仅 ${lengthOf(w.text)} ${unit}，句长/意象统计的代表性有限，结论应视为倾向而非定论。`, `Only ${lengthOf(w.text)} ${unit === '词' ? 'words' : 'characters'} were provided for ${w.title || 'the work'}; sentence and imagery statistics are indicative, not conclusive.`),
      );
    }
    if (!w.author.trim() || !w.era.trim()) {
      uncertainties.push(pick(lang, `《${w.title || '该作品'}》缺少作者或时代信息，人物与主题判断的可信度下降。`, `${w.title || 'The work'} lacks author or period information, weakening character and theme claims.`));
    }
  });
  if (mode === 'compare') {
    uncertainties.push(
      pick(
        lang,
        '比较结论依赖所选版本。若两篇作品的版本/译本不同（例如教材删改本与全集本），请先统一版本，否则语气与细节差异可能来自版本而非作者。',
        'Comparative conclusions depend on editions. If the two works come from different editions or translations (e.g. an abridged textbook version vs a complete works edition), align editions first — differences may be editorial, not authorial.',
      ),
    );
  }

  const alternativeReadings: string[] = [];
  profiles.forEach((p) => {
    if (p) p.debates.forEach((d) => alternativeReadings.push(`《${p.title}》：${d}`));
  });
  if (!alternativeReadings.length || depth === 'deep') {
    alternativeReadings.push(
      pick(lang, '替代解读 A：把叙述者的冷漠读作“叙述策略”而非“人物性格”，则全文的批判对象从个人转向读者自身。', 'Reading A: treat the narrator\'s coldness as strategy rather than character — the critique then shifts from a person to the reader.'),
      pick(lang, '替代解读 B：把结尾的不确定措辞读作“无法确认的愧疚”，而非简单的同情。', 'Reading B: treat the uncertain ending as unacknowledged guilt rather than simple sympathy.'),
    );
  }

  if (engine === 'deepseek') {
    notices.unshift(pick(lang, 'DeepSeek 增强模式：分析维度扩展、比较矩阵与讨论问题由模型在你的资料与原文证据基础上生成；来源仍以“已核验/待核验”标注。', 'DeepSeek-enhanced mode: dimension expansion, matrices and discussion questions are model-generated from your materials and textual evidence; sources remain marked verified/unverified.'));
  }

  return {
    meta: {
      mode,
      lang,
      level: opts.level,
      depth,
      engine,
      searchUsed,
      generatedAt: new Date().toISOString(),
      titles: works.map(workLabel),
    },
    archive: buildArchive(works, profiles, opts, modelSource),
    background: buildBackground(works, profiles, opts, modelSource),
    readingMap,
    comparison: mode === 'compare' ? buildComparison(works, profiles, opts) : undefined,
    extensionDimensions: buildDimensions(works, profiles, opts),
    support: buildSupport(works, profiles, opts),
    rubric: buildRubric(opts.level, lang, mode),
    sources,
    uncertainties,
    alternativeReadings,
    notices,
  };
}
