/**
 * 文本分析引擎（纯函数，无副作用，可单测）
 *
 * 本地模板模式的“真实性”来源：所有关于节奏、句式、人称、意象、修辞的结论，
 * 都由本模块对**用户自己提供的文本**做统计后生成，并附带原文短引作为证据。
 * 没有原文时不会伪造统计结论。
 */
import type { ImageryItem, RhetoricItem, TextStats } from '../types';

/** 中文/英文混排的断句：以句末标点与换行为界，保留标点前的句子主体 */
export function splitSentences(text: string): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n+/)
    .flatMap((line) => line.match(/[^。！？!?…；;]+[。！？!?…；;]*/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** 只统计实义字符（汉字、字母、数字），排除空白与标点 */
export function countContentChars(text: string): number {
  const m = text.match(/[\u4e00-\u9fa5A-Za-z0-9]/g);
  return m ? m.length : 0;
}

export function sentenceLength(sentence: string): number {
  return countContentChars(sentence);
}

export function detectPerson(text: string): { label: string; person: TextStats['person'] } {
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  const person = {
    first: count(/我|我们|咱们/g),
    second: count(/你|你们|您/g),
    third: count(/他|她|它|他们|她们/g),
  };
  let label = '第三人称叙述';
  if (person.first >= positionMax(person)) label = '第一人称叙述';
  else if (person.second >= positionMax(person) && person.second > 2) label = '第二人称叙述';
  if (person.first > 2 && person.third > 2) label = '第一人称与第三人称交织';
  return { label, person };
}

function positionMax(p: TextStats['person']): number {
  return Math.max(p.first, p.second, p.third);
}

/** 意象词典：按主题分组，用于统计文本中的意象密度 */
export const IMAGERY_LEXICON: Record<string, string[]> = {
  自然天象: ['月', '月光', '风', '雨', '雪', '云', '霜', '太阳', '黄昏', '夜', '晨', '星'],
  空间建筑: ['窗', '门', '屋', '街', '站台', '桥', '走廊', '院子', '屋顶', '楼梯', '灯'],
  植物动物: ['树', '花', '草', '叶', '鸟', '燕子', '狗', '鱼', '蝉', '麦'],
  器物身体: ['手', '眼睛', '脸', '背影', '钟', '钟表', '表盘', '钥匙', '碗', '布', '信', '车'],
  色彩: ['白', '黑', '灰', '青', '红', '黄', '蓝', '绿'],
};

const IMAGE_READINGS: Record<string, string> = {
  月: '时间流逝与思念的公共符号，需结合具体语境判断是抒情还是反讽',
  月光: '常承担“冷—静—远”的情绪基调，可注意它出现在段落的哪个位置',
  风: '多为氛围调节器，也常是人物的心理外化',
  雨: '在叙事中常与“阻滞、等待、清洗”三类语义相关',
  雪: '覆盖与遗忘的意象，注意它与“白”的色彩同构',
  夜: '视线受限 → 听觉与心理活动被放大，常带来视角的收束',
  窗: '内外分界，人物“看”的位置往往决定读者“看”的位置',
  门: '进出与许可的隐喻，开合动作常对应关系变化',
  屋: '庇护与囚禁的双义结构',
  街: '公共空间，提供“旁观看客”的视角',
  站台: '聚散与过渡的现代空间意象，天然带有时间性',
  灯: '人造光源，常与“孤独中的一点暖”或“被注视”相关',
  树: '生长与扎根，常作时间跨度的标记物',
  鸟: '自由与迁徙，在抒情文本中高频承担“离开”的语义',
  燕子: '归来与旧巢，古典诗歌传统的互文标记',
  背影: '可见而不对视，天然携带“离别”与“不可知”的双重性',
  钟: '机械时间与身体时间的冲突点，钟表意象常直指主题',
  钟表: '机械时间与身体时间的冲突点，钟表意象常直指主题',
  表盘: '循环与不可逆的并置',
  手: '劳动、技艺与衰老最直接的承载部位',
  白: '在汉语抒情传统中兼具“洁净”与“空无”两义',
  灰: '中间色，常标记“不值得抒情却又无法忽略”的日常',
};

export function detectImagery(text: string, top = 6): ImageryItem[] {
  const items: ImageryItem[] = [];
  for (const [group, words] of Object.entries(IMAGERY_LEXICON)) {
    for (const word of words) {
      const occurrences = text.split(word).length - 1;
      if (occurrences >= 2) {
        items.push({
          image: word,
          occurrences,
          reading: IMAGE_READINGS[word] ?? `${group}类意象，出现 ${occurrences} 次，需结合所在句子判断其功能`,
        });
      }
    }
  }
  return items.sort((a, b) => b.occurrences - a.occurrences).slice(0, top);
}

/** 重复短语（复沓 / 反复）检出的最小长度为 2，最多取 4 字 */
export function detectRepeatedPhrases(text: string, minCount = 3, limit = 5): { phrase: string; count: number }[] {
  const clean = text.replace(/[\s，。！？、；：“”‘’（）《》…—\-.!?,;:"'()]/g, '');
  const counter = new Map<string, number>();
  for (const len of [2, 3, 4]) {
    for (let i = 0; i + len <= clean.length; i += 1) {
      const gram = clean.slice(i, i + len);
      if (/^[\u4e00-\u9fa5]+$/.test(gram)) {
        counter.set(gram, (counter.get(gram) ?? 0) + 1);
      }
    }
  }
  const candidates = [...counter.entries()]
    .filter(([, c]) => c >= minCount)
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length);
  // 去掉被更长短语完全包含的短串，避免“的的的”式噪声
  const picked: { phrase: string; count: number }[] = [];
  for (const [phrase, count] of candidates) {
    if (picked.some((p) => p.phrase.includes(phrase) && p.count >= count)) continue;
    picked.push({ phrase, count });
    if (picked.length >= limit) break;
  }
  return picked;
}

function excerptAround(text: string, index: number, length: number): string {
  const start = Math.max(0, index - 10);
  const end = Math.min(text.length, index + length + 12);
  const seg = text.slice(start, end).replace(/\s+/g, '');
  return (start > 0 ? '…' : '') + seg + (end < text.length ? '…' : '');
}

interface RhetoricRule {
  device: string;
  pattern: RegExp;
  effect: string;
}

const RHETORIC_RULES: RhetoricRule[] = [
  {
    device: '比喻',
    pattern: /(好像|仿佛|宛如|犹如|恰似|如同|似的|像一)/,
    effect: '把抽象经验锚定到可感的具体物上，读者对情绪的理解由“被告知”转为“被展示”。',
  },
  {
    device: '拟人',
    pattern: /(风|雨|月光|阳光|树|老屋|钟|城市|街道|影子)[^。！？]{0,8}(低语|叹息|微笑|哭泣|睡着|醒来|诉说|听见|记得|看着)/,
    effect: '赋予非人事物以感知能力，让环境成为叙述者的情绪代理。',
  },
  {
    device: '反问',
    pattern: /(难道|岂不|何尝|怎能|怎么会|又何必|何以)[^。！？]{0,24}[？?]/,
    effect: '以问代答，把判断权交给读者，同时暴露叙述者的犹疑或控诉姿态。',
  },
  {
    device: '对比',
    pattern: /(却|但是|然而|反观|相比之下|一侧是)/,
    effect: '通过并置制造落差，意义往往诞生在两个分句之间的缝隙里。',
  },
  {
    device: '夸张',
    pattern: /(千|万|百|一辈子|一瞬|永远|再也|无数)/,
    effect: '在抒情段落中放大体验强度；在反讽段落中则可能是一种自我拆解。',
  },
  {
    device: '通感',
    pattern: /(听见|闻到|看见)[^。！？]{0,6}(颜色|气味|声音|温度|光)/,
    effect: '打通感官通道，迫使读者用另一种知觉去理解眼前经验。',
  },
];

/** 排比：连续三段以上、起始字或字数高度接近的分句 */
export function detectParallelism(text: string): string | null {
  const sentences = splitSentences(text);
  for (const s of sentences) {
    const parts = s.split(/[，、；]/).map((p) => p.trim()).filter((p) => p.length >= 2);
    if (parts.length < 3) continue;
    for (let i = 0; i + 2 < parts.length; i += 1) {
      const trio = parts.slice(i, i + 3);
      const sameHead = trio.every((p) => p[0] === trio[0][0]);
      const lens = trio.map((p) => p.length);
      const sameLength = Math.max(...lens) - Math.min(...lens) <= 2;
      if (sameHead || sameLength) {
        return excerptAround(s, s.indexOf(trio[0]), trio.join('，').length);
      }
    }
  }
  return null;
}

/** 顶针：下一句开头复用上一句结尾的字 */
export function detectAnadiplosis(text: string): string | null {
  const sentences = splitSentences(text).map((s) => s.replace(/[。！？…；;]+$/, ''));
  for (let i = 0; i + 1 < sentences.length; i += 1) {
    const prev = sentences[i].trim();
    const next = sentences[i + 1].trim();
    if (prev.length < 4 || next.length < 4) continue;
    const tail = prev.slice(-2);
    if (next.startsWith(tail) || next.startsWith(tail.slice(-1))) {
      return excerptAround(text, text.indexOf(next), next.length > 20 ? 20 : next.length);
    }
  }
  return null;
}

export function detectRhetoric(text: string): RhetoricItem[] {
  if (!text) return [];
  const items: RhetoricItem[] = [];
  for (const rule of RHETORIC_RULES) {
    const m = rule.pattern.exec(text);
    if (m) {
      items.push({
        device: rule.device,
        example: excerptAround(text, m.index, m[0].length),
        effect: rule.effect,
        detected: true,
      });
    }
  }
  const parallel = detectParallelism(text);
  if (parallel) {
    items.push({
      device: '排比',
      example: parallel,
      effect: '结构的重复把情绪推成波浪，节奏上形成“递进—加码—落点”的推进。',
      detected: true,
    });
  }
  const anadiplosis = detectAnadiplosis(text);
  if (anadiplosis) {
    items.push({
      device: '顶针',
      example: anadiplosis,
      effect: '首尾相衔，句与句之间产生“被推着往下走”的惯性，常出现在情绪最急处。',
      detected: true,
    });
  }
  return items;
}

export function analyzeText(text: string): TextStats {
  const sentences = splitSentences(text);
  const lengths = sentences.map(sentenceLength).filter((n) => n > 0);
  const total = lengths.reduce((a, b) => a + b, 0);
  const count = lengths.length || 1;
  const charCount = countContentChars(text);
  const shortSentences = lengths.filter((n) => n <= 8).length;
  const longSentences = lengths.filter((n) => n >= 30).length;
  const dialogueChars = (text.match(/[“”「」『』"]/g) ?? []).length;
  const { person, label } = detectPerson(text);

  const avgSentenceLength = Number((total / count).toFixed(1));
  let rhythmNote: string;
  if (avgSentenceLength <= 12) {
    rhythmNote = `平均句长 ${avgSentenceLength} 字，以短句为主，节奏偏快、顿挫感强；适合朗读时用停顿制造紧张。`;
  } else if (avgSentenceLength <= 22) {
    rhythmNote = `平均句长 ${avgSentenceLength} 字，长短句交错，节奏平稳而有起伏；注意长句之后的短句落点。`;
  } else {
    rhythmNote = `平均句长 ${avgSentenceLength} 字，长句为主，节奏舒缓绵密；需要在朗读中靠标点与换气切分层次。`;
  }
  if (longSentences / count > 0.3) rhythmNote += ' 长句占比偏高，语义常从句末才收束，读时允许“先悬置、后回看”。';
  if (dialogueChars / Math.max(1, charCount) > 0.02) rhythmNote += ' 对话标记密集，叙述与人物声音交替，语速被人物对话带动。';

  return {
    charCount,
    sentenceCount: lengths.length,
    avgSentenceLength,
    longestSentence: lengths.length ? Math.max(...lengths) : 0,
    shortSentenceRatio: Number((shortSentences / count).toFixed(2)),
    longSentenceRatio: Number((longSentences / count).toFixed(2)),
    dialogueRatio: Number((dialogueChars / Math.max(1, charCount)).toFixed(3)),
    questionCount: (text.match(/[？?]/g) ?? []).length,
    exclamationCount: (text.match(/[！!]/g) ?? []).length,
    person,
    topImagery: detectImagery(text),
    repeatedPhrases: detectRepeatedPhrases(text),
    rhythmNote: `${label}。${rhythmNote}`,
  };
}

/** 段落功能切分：按段落长度占比给出粗略的“起—承—转—合”骨架 */
export function paragraphOutline(text: string): { label: string; share: string; desc: string }[] {
  const paragraphs = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (paragraphs.length < 2) {
    return [{ label: '整体', share: '100%', desc: '文本尚未分段；建议先按语义切分为 3–5 段再分析结构。' }];
  }
  const totalChars = paragraphs.reduce((a, p) => a + countContentChars(p), 0) || 1;
  const labels = ['起（建立场景 / 提出对象）', '承（展开与累积）', '转（矛盾或视角转换）', '合（收束与余韵）'];
  const bucket = Math.min(4, paragraphs.length);
  const result: { label: string; share: string; desc: string }[] = [];
  for (let i = 0; i < bucket; i += 1) {
    const from = Math.floor((i * paragraphs.length) / bucket);
    const to = Math.floor(((i + 1) * paragraphs.length) / bucket);
    const slice = paragraphs.slice(from, to);
    const chars = slice.reduce((a, p) => a + countContentChars(p), 0);
    const share = Math.round((chars / totalChars) * 100);
    const firstSentence = splitSentences(slice[0] ?? '')[0] ?? '';
    const desc = firstSentence
      ? `本段（第 ${from + 1}–${to} 段）以“${firstSentence.slice(0, 18)}${firstSentence.length > 18 ? '…' : ''}”开头，占全文约 ${share}% 的篇幅。`
      : `第 ${from + 1}–${to} 段，占全文约 ${share}%。`;
    result.push({ label: labels[i] ?? `第 ${i + 1} 部分`, share: `${share}%`, desc });
  }
  return result;
}
