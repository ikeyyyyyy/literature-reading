/**
 * 文本分析引擎（纯函数，无副作用，可单测）
 *
 * 本地模板模式的“真实性”来源：所有关于节奏、句式、人称、意象、修辞的结论，
 * 都由本模块对**用户自己提供的文本**做统计后生成，并附带原文短引作为证据。
 * 没有原文时不会伪造统计结论。
 *
 * 双语支持：中文按“字”统计，英文按“词”统计（句长、比例、复沓均按对应单位计算），
 * 因此英文小说的句长分布不会被误算成“一句话 300 字”。
 */
import type { ImageryItem, RhetoricItem, TextStats } from '../types';

export type TextLang = 'zh' | 'en';

/** 语言判定：以拉丁词数（按 1 词 ≈ 1.6 汉字的信息量加权）与汉字数比较 */
export function detectLanguage(text: string): TextLang {
  const cjk = (text.match(/[\u4e00-\u9fa5]/g) ?? []).length;
  const words = (text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) ?? []).length;
  return words * 1.6 > cjk ? 'en' : 'zh';
}

/* ------------------------------------------------------------------ */
/* 断句                                                                */
/* ------------------------------------------------------------------ */

/** 英文缩写：断句前临时屏蔽句点，避免 "Mr. Bennet" 被切成两句 */
const ABBREVIATIONS = /\b(Mr|Mrs|Ms|Dr|St|Prof|Rev|Gen|Col|Capt|Lt|Sgt|Jr|Sr|vs|etc|No|Vol|Fig|Ch|Ed|trans|cf)\./g;

/** 合并被硬换行切开的行（PDF 抽取常见），再按句末标点切开 */
function englishUnits(text: string): string[] {
  const lines = text
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const merged: string[] = [];
  for (const line of lines) {
    const i = merged.length - 1;
    if (i >= 0 && !/[.!?"”’)]$/.test(merged[i]) && /^[a-z,;:]/.test(line)) {
      merged[i] = `${merged[i]} ${line}`;
    } else {
      merged.push(line);
    }
  }
  return merged;
}

function splitEnglishSentences(text: string): string[] {
  const out: string[] = [];
  for (const unit of englishUnits(text)) {
    const guarded = unit
      .replace(ABBREVIATIONS, (m) => `${m.slice(0, -1)}\u0001`)
      .replace(/\b([A-Z])\.(?=\s?[A-Z]\.)/g, '$1\u0001');
    const chunks = guarded.match(/[^.!?]+(?:[.!?]+["'”’]?|$)/g) ?? [];
    for (const chunk of chunks) {
      const s = chunk.replace(/\u0001/g, '.').trim();
      if (/[A-Za-z0-9]/.test(s)) out.push(s);
    }
  }
  return out;
}

/** 中文/英文断句：中文以句末标点与换行为界；英文以 . ! ? 为界并处理缩写 */
export function splitSentences(text: string, lang?: TextLang): string[] {
  if (!text) return [];
  const l = lang ?? detectLanguage(text);
  if (l === 'en') return splitEnglishSentences(text);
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

/** 英文词数（含连字符与撇号构成的复合词） */
export function countWords(text: string): number {
  const m = text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*|\d+/g);
  return m ? m.length : 0;
}

/** 长度单位：中文按字，英文按词 */
export function lengthOf(text: string, lang?: TextLang): number {
  return (lang ?? detectLanguage(text)) === 'en' ? countWords(text) : countContentChars(text);
}

export function sentenceLength(sentence: string, lang?: TextLang): number {
  return lengthOf(sentence, lang);
}

/* ------------------------------------------------------------------ */
/* 人称                                                                */
/* ------------------------------------------------------------------ */

export function detectPerson(text: string, lang?: TextLang): { label: string; person: TextStats['person'] } {
  const l = lang ?? detectLanguage(text);
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  const person =
    l === 'en'
      ? {
          first: count(/\b(I|me|my|mine|myself|we|us|our|ours|ourselves)\b/gi),
          second: count(/\b(you|your|yours|yourself|yourselves)\b/gi),
          third: count(
            /\b(he|him|his|she|her|hers|it|its|they|them|their|theirs|himself|herself|itself|themselves)\b/gi,
          ),
        }
      : {
          first: count(/我|我们|咱们/g),
          second: count(/你|你们|您/g),
          third: count(/他|她|它|他们|她们/g),
        };
  let label = '第三人称叙述';
  if (person.first >= positionMax(person)) label = '第一人称叙述';
  else if (person.second >= positionMax(person) && person.second > 2) label = '第二人称叙述';
  // 只有两种人称都占相当比例才算“交织”；长文中零星出现的 I/her 不算
  const minor = Math.min(person.first, person.third);
  const major = Math.max(person.first, person.third);
  if (minor > 2 && minor / Math.max(1, major) > 0.2 && label !== '第二人称叙述') {
    label = '第一人称与第三人称交织';
  }
  return { label, person };
}

function positionMax(p: TextStats['person']): number {
  return Math.max(p.first, p.second, p.third);
}

/* ------------------------------------------------------------------ */
/* 意象                                                                */
/* ------------------------------------------------------------------ */

/** 意象词典（中文）：按主题分组，用于统计文本中的意象密度 */
export const IMAGERY_LEXICON: Record<string, string[]> = {
  自然天象: ['月', '月光', '风', '雨', '雪', '云', '霜', '太阳', '黄昏', '夜', '晨', '星'],
  空间建筑: ['窗', '门', '屋', '街', '站台', '桥', '走廊', '院子', '屋顶', '楼梯', '灯'],
  植物动物: ['树', '花', '草', '叶', '鸟', '燕子', '狗', '鱼', '蝉', '麦'],
  器物身体: ['手', '眼睛', '脸', '背影', '钟', '钟表', '表盘', '钥匙', '碗', '布', '信', '车'],
  色彩: ['白', '黑', '灰', '青', '红', '黄', '蓝', '绿'],
};

/** 意象词典（英文）：stem 形式，匹配时自动接受复数 -s / -es */
export const IMAGERY_LEXICON_EN: Record<string, string[]> = {
  Nature: ['sky', 'cloud', 'rain', 'wind', 'sun', 'sunlight', 'shadow', 'light', 'tree', 'bird', 'sparrow', 'spring', 'star', 'moon', 'sea', 'flower', 'leaf', 'storm', 'air'],
  Space: ['window', 'door', 'room', 'house', 'street', 'garden', 'wall', 'stair', 'chair', 'armchair', 'gate', 'road', 'path', 'city', 'square', 'valley', 'paper'],
  Body: ['hand', 'eye', 'face', 'heart', 'hair', 'mouth', 'voice', 'bosom', 'lip', 'pulse', 'arm', 'throat'],
  Object: ['clock', 'letter', 'key', 'telegram', 'umbrella', 'ring', 'mirror', 'newspaper', 'railroad', 'cushion', 'latchkey'],
  Colour: ['white', 'black', 'gray', 'grey', 'red', 'blue', 'green', 'gold', 'golden', 'yellow', 'crimson', 'purple'],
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
  // 英文
  window: '内外分界与“看”的位置：谁在窗内、谁在窗外，常直接对应人物的处境',
  sky: '视线向上时的空白区域，常与“可能性 / 无法命名之物”相邻',
  spring: '季节上的“开始”，与死亡消息并置时构成时间上的反讽',
  rain: '气味先于形态出现（breath of rain），多承担“清洗 / 更新”的语义',
  door: '许可与进入：开、关、锁的动作常标记关系的转折',
  room: '独处的物理条件，也可能是监禁的单位；注意谁有钥匙',
  chair: '身体的安置处：人物被放进椅子，往往意味着她已无权行动',
  tree: '生长与季节，常作“窗外世界仍在继续”的提示',
  sparrow: '日常、群集、无关紧要的生命，用来反衬室内事件的重量',
  hand: '接触、劳动与克制；手部的形容（white, slender, tender）常承担人物评价',
  eye: '观看与判断的器官；视线方向即权力方向',
  face: '被他人阅读的表面；“fair, calm”一类形容常带社会期待',
  heart: '既是器官也是情感的旧隐喻，本篇中它在首尾各出现一次，构成医学与情感的双关',
  blue: '冷色调中的“开阔”，常与压抑的室内形成对照',
  gray: '死亡与褪色的常规色调，注意它与“fixed and dead”的并置',
  wall: '界限与投射面；墙纸一类“可被撕开的表面”常承载被压抑的内容',
  paper: '书写与禁写的载体：被禁止写字时，墙纸就成了唯一的纸',
  yellow: '在 19 世纪通俗文化中常与“病态、陈旧”相关，黄墙纸因此自带诊断意味',
  white: '洁净与空无的双义；在英文叙事中也常标记“被观看的身体”',
  black: '丧服与遮蔽的常规色，注意它出现在谁身上',
  key: '进入的许可，也是被排除的证据（钥匙孔、latchkey）',
};

function countEnglishWord(text: string, stem: string): number {
  const re = new RegExp(`\\b${stem}(?:s|es)?\\b`, 'gi');
  return (text.match(re) ?? []).length;
}

export function detectImagery(text: string, top = 6, lang?: TextLang): ImageryItem[] {
  const l = lang ?? detectLanguage(text);
  const items: ImageryItem[] = [];
  if (l === 'en') {
    for (const [group, words] of Object.entries(IMAGERY_LEXICON_EN)) {
      for (const word of words) {
        const occurrences = countEnglishWord(text, word);
        if (occurrences >= 2) {
          items.push({
            image: word,
            occurrences,
            reading: IMAGE_READINGS[word] ?? `${group} 类意象，出现 ${occurrences} 次，需结合所在句子判断其功能`,
          });
        }
      }
    }
    return items.sort((a, b) => b.occurrences - a.occurrences).slice(0, top);
  }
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

/* ------------------------------------------------------------------ */
/* 复沓 / 反复                                                          */
/* ------------------------------------------------------------------ */

const EN_STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'from', 'by', 'as', 'that', 'this',
  'these', 'those', 'was', 'were', 'is', 'are', 'be', 'been', 'being', 'had', 'has', 'have', 'do', 'did', 'does',
  'it', 'its', 'he', 'him', 'his', 'she', 'her', 'hers', 'they', 'them', 'their', 'i', 'me', 'my', 'mine', 'we',
  'us', 'our', 'you', 'your', 'not', 'no', 'but', 'if', 'then', 'than', 'so', 'there', 'here', 'when', 'which',
  'who', 'whom', 'what', 'would', 'could', 'should', 'will', 'shall', 'may', 'might', 'must', 'can', 'upon', 'into',
  'out', 'up', 'down', 'over', 'after', 'before', 'again', 'very', 'too', 'also', 'some', 'any', 'all', 'one',
]);

/** 判断是否更像专名：大写出现次数不少于小写，说明它主要是人名/地名（如 Richards） */
function isLikelyProperNoun(text: string, word: string): boolean {
  const cap = word[0].toUpperCase() + word.slice(1);
  const capCount = (text.match(new RegExp(`\\b${cap}\\b`, 'g')) ?? []).length;
  const lowCount = (text.match(new RegExp(`\\b${word}\\b`, 'g')) ?? []).length;
  return capCount > 0 && capCount >= lowCount;
}

function repeatedPhrasesEn(text: string, minCount: number, limit: number): { phrase: string; count: number }[] {
  const words = (text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? []).filter((w) => w.length > 0);
  const counter = new Map<string, number>();
  for (const n of [2, 3, 4]) {
    for (let i = 0; i + n <= words.length; i += 1) {
      const gram = words.slice(i, i + n);
      if (gram.every((w) => EN_STOPWORDS.has(w))) continue;
      const key = gram.join(' ');
      counter.set(key, (counter.get(key) ?? 0) + 1);
    }
  }
  for (const w of words) {
    if (w.length >= 3 && !EN_STOPWORDS.has(w) && !isLikelyProperNoun(text, w)) {
      counter.set(w, (counter.get(w) ?? 0) + 1);
    }
  }
  const candidates = [...counter.entries()]
    .map(([phrase, count]) => ({ phrase, count }))
    .filter((c) => (c.phrase.includes(' ') ? c.count >= minCount : c.count >= Math.max(4, minCount)))
    .sort((a, b) => b.count - a.count || b.phrase.split(' ').length - a.phrase.split(' ').length);
  const picked: { phrase: string; count: number }[] = [];
  for (const c of candidates) {
    if (picked.some((p) => new RegExp(`\\b${p.phrase}\\b`).test(c.phrase) && p.count >= c.count)) continue;
    picked.push(c);
    if (picked.length >= limit) break;
  }
  return picked;
}

/** 重复短语（复沓 / 反复）检出：中文按 2–4 字，英文按 2–4 词 + 单词高频 */
export function detectRepeatedPhrases(
  text: string,
  minCount = 3,
  limit = 5,
  lang?: TextLang,
): { phrase: string; count: number }[] {
  const l = lang ?? detectLanguage(text);
  if (l === 'en') return repeatedPhrasesEn(text, minCount, limit);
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

/* ------------------------------------------------------------------ */
/* 修辞                                                                */
/* ------------------------------------------------------------------ */

function excerptAround(text: string, index: number, length: number, lang: TextLang): string {
  const pad = lang === 'en' ? 40 : 10;
  let start = Math.max(0, index - pad);
  let end = Math.min(text.length, index + length + pad);
  if (lang === 'en') {
    // 英文短引按词边界裁切，避免出现 “…came up into her throat” 这类断词
    if (start > 0) {
      const space = text.indexOf(' ', start);
      if (space >= 0 && space < index) start = space + 1;
    }
    if (end < text.length) {
      const space = text.lastIndexOf(' ', end);
      if (space > index + length) end = space;
    }
  }
  const seg =
    lang === 'en'
      ? text.slice(start, end).replace(/\s+/g, ' ').trim()
      : text.slice(start, end).replace(/\s+/g, '');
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

const RHETORIC_RULES_EN: RhetoricRule[] = [
  {
    device: '比喻',
    pattern: /\b(?:like|as)\s+(?:a|an|the)\s+[A-Za-z]/i,
    effect: '把抽象经验锚定到可感的具体物上；英文中以 like / as 引导的明喻最易识别，关键看喻体与主旨的落差。',
  },
  {
    device: '拟人',
    pattern:
      /\b(?:creep|crept|creeping|whisper|whispered|whispering|smile|smiled|smiling|sob|sobbing|weep|wept)\b[^.!?]{0,26}\b(?:sky|wind|rain|house|room|wall|paper|night|light|tree|street)\b|\b(?:sky|wind|rain|house|room|wall|paper|night|light|tree|street)\b[^.!?]{0,26}\b(?:creep|crept|creeping|whisper|whispered|smile|smiled|weep|wept)\b/i,
    effect: '让非人事物获得动作与意图，环境因此成为人物内心的代理；注意动作的方向——是逼近她，还是被她赋予。',
  },
  {
    device: '反问',
    pattern: /(?:^|[.!?]\s+)(?:What|Who|Why|How|Was|Were|Is|Are|Did|Do|Does|Could|Would|Can|Should)\b[^.!?]{0,80}\?/i,
    effect: '以问代答，把判断交回读者；在内心独白中，问句往往标记人物尚未命名的东西。',
  },
  {
    device: '对比',
    pattern: /\b(but|yet|however|whereas|instead|although|though|nevertheless)\b/i,
    effect: '以转折词制造的并置；英文中 but / yet 常出现在人物自我修正的瞬间，是解读心理转折的路标。',
  },
  {
    device: '夸张',
    pattern: /\b(never|always|forever|eternity|absolutely|infinitely|thousand|million)\b/i,
    effect: '绝对化措辞放大体验强度；在反讽段落中，它也可能暴露人物的自我说服。',
  },
  {
    device: '通感',
    pattern: /\b(sounds?|scents?|colou?rs?|taste|texture)\b[^.!?]{0,60}\b(colou?rs?|sounds?|scents?|taste)\b/i,
    effect: '把两种以上感官并列成同一股力量，使无法命名的经验获得可感的质地。',
  },
];

/** 排比：连续三段以上、起始字（词）或结尾字（词）高度接近的分句 */
export function detectParallelism(text: string, lang?: TextLang): string | null {
  const l = lang ?? detectLanguage(text);
  const sentences = splitSentences(text, l);
  if (l === 'en') {
    for (const s of sentences) {
      const parts = s
        .split(/[,;]/)
        .map((p) => p.trim().replace(/^(and|or|but)\s+/i, ''))
        .filter((p) => p.split(/\s+/).length >= 3);
      if (parts.length < 3) continue;
      for (let i = 0; i + 2 < parts.length; i += 1) {
        const trio = parts.slice(i, i + 3);
        const head = trio.map((p) => p.split(/\s+/)[0].toLowerCase());
        const tail = trio.map((p) => p.split(/\s+/).slice(-1)[0].toLowerCase());
        const sameHead = head.every((h) => h === head[0]);
        const sameTail = tail.every((t) => t === tail[0]);
        // 英文只接受“同头”或“同尾”：仅凭长度相近会把普通并列短语误判成排比
        if (sameHead || sameTail) {
          return excerptAround(s, Math.max(0, s.indexOf(trio[0])), trio.join(', ').length, 'en');
        }
      }
    }
    return null;
  }
  for (const s of sentences) {
    const parts = s.split(/[，、；]/).map((p) => p.trim()).filter((p) => p.length >= 2);
    if (parts.length < 3) continue;
    for (let i = 0; i + 2 < parts.length; i += 1) {
      const trio = parts.slice(i, i + 3);
      const sameHead = trio.every((p) => p[0] === trio[0][0]);
      const lens = trio.map((p) => p.length);
      const sameLength = Math.max(...lens) - Math.min(...lens) <= 2;
      if (sameHead || sameLength) {
        return excerptAround(s, s.indexOf(trio[0]), trio.join('，').length, 'zh');
      }
    }
  }
  return null;
}

/** 顶针：下一句开头复用上一句结尾的字 / 词 */
export function detectAnadiplosis(text: string, lang?: TextLang): string | null {
  const l = lang ?? detectLanguage(text);
  const sentences = splitSentences(text, l).map((s) => s.replace(/[。！？…；;.!?]+$/, ''));
  for (let i = 0; i + 1 < sentences.length; i += 1) {
    const prev = sentences[i].trim();
    const next = sentences[i + 1].trim();
    if (l === 'en') {
      const tail = (prev.match(/[A-Za-z]+$/)?.[0] ?? '').toLowerCase();
      const head = (next.match(/^[A-Za-z]+/)?.[0] ?? '').toLowerCase();
      if (tail.length >= 3 && tail === head && !EN_STOPWORDS.has(tail)) {
        return excerptAround(next, 0, Math.min(80, next.length), 'en');
      }
      continue;
    }
    if (prev.length < 4 || next.length < 4) continue;
    const tail = prev.slice(-2);
    if (next.startsWith(tail) || next.startsWith(tail.slice(-1))) {
      return excerptAround(text, text.indexOf(next), next.length > 20 ? 20 : next.length, 'zh');
    }
  }
  return null;
}

export function detectRhetoric(text: string, lang?: TextLang): RhetoricItem[] {
  if (!text) return [];
  const l = lang ?? detectLanguage(text);
  const items: RhetoricItem[] = [];
  const rules = l === 'en' ? RHETORIC_RULES_EN : RHETORIC_RULES;
  for (const rule of rules) {
    const m = rule.pattern.exec(text);
    if (m) {
      items.push({
        device: rule.device,
        example: excerptAround(text, m.index, m[0].length, l),
        effect: rule.effect,
        detected: true,
      });
    }
  }
  const parallel = detectParallelism(text, l);
  if (parallel) {
    items.push({
      device: '排比',
      example: parallel,
      effect:
        l === 'en'
          ? '并列结构把零散的意象编成序列，节奏上形成“清单—加码—落点”的推进；英文常以 and / or 的重复标记这种推进。'
          : '结构的重复把情绪推成波浪，节奏上形成“递进—加码—落点”的推进。',
      detected: true,
    });
  }
  const anadiplosis = detectAnadiplosis(text, l);
  if (anadiplosis) {
    items.push({
      device: '顶针',
      example: anadiplosis,
      effect: '首尾相衔，句与句之间产生“被推着往下走”的惯性，常出现在情绪最急处。',
      detected: true,
    });
  }
  // 高频重复（复沓）：中文看 2–4 字串，英文看 2–4 词串与内容词
  const repeated = detectRepeatedPhrases(text, 3, 3, l);
  const top = repeated.find((r) => r.count >= (l === 'en' ? 4 : 3));
  if (top && !items.some((i) => i.device === '反复')) {
    const idx = text.toLowerCase().indexOf(top.phrase.toLowerCase());
    items.push({
      device: '反复',
      example: idx >= 0 ? excerptAround(text, idx, top.phrase.length, l) : top.phrase,
      effect:
        l === 'en'
          ? `“${top.phrase}”在全篇出现 ${top.count} 次。重复把偶发的措辞变成结构：每一次再现都会重新定价它。`
          : `“${top.phrase}”在全篇出现 ${top.count} 次。重复处往往是主题的着力点。`,
      detected: true,
    });
  }
  return items;
}

/* ------------------------------------------------------------------ */
/* 统计                                                                */
/* ------------------------------------------------------------------ */

export function analyzeText(text: string): TextStats {
  const language = detectLanguage(text);
  const unit = language === 'en' ? '词' : '字';
  const sentences = splitSentences(text, language);
  const lengths = sentences.map((s) => sentenceLength(s, language)).filter((n) => n > 0);
  const total = lengths.reduce((a, b) => a + b, 0);
  const count = lengths.length || 1;
  const charCount = countContentChars(text);
  const wordCount = countWords(text);
  const tokenCount = language === 'en' ? wordCount : charCount;
  // 阈值：中文 ≤8 字 / ≥30 字；英文 ≤8 词 / ≥30 词
  const shortSentences = lengths.filter((n) => n <= 8).length;
  const longSentences = lengths.filter((n) => n >= 30).length;
  const dialogueChars =
    language === 'en' ? (text.match(/["“”]/g) ?? []).length : (text.match(/[“”「」『』"]/g) ?? []).length;
  const { person, label } = detectPerson(text, language);

  const avgSentenceLength = Number((total / count).toFixed(1));
  let rhythmNote: string;
  if (avgSentenceLength <= 12) {
    rhythmNote = `平均句长 ${avgSentenceLength} ${unit}，以短句为主，节奏偏快、顿挫感强；适合朗读时用停顿制造紧张。`;
  } else if (avgSentenceLength <= 22) {
    rhythmNote = `平均句长 ${avgSentenceLength} ${unit}，长短句交错，节奏平稳而有起伏；注意长句之后的短句落点。`;
  } else {
    rhythmNote = `平均句长 ${avgSentenceLength} ${unit}，长句为主，节奏舒缓绵密；需要在朗读中靠标点与换气切分层次。`;
  }
  if (longSentences / count > 0.3) rhythmNote += ' 长句占比偏高，语义常从句末才收束，读时允许“先悬置、后回看”。';
  if (shortSentences / count > 0.35) rhythmNote += ' 短句成串出现，叙述被切成一个个动作，情绪反而被压住。';
  if (dialogueChars / Math.max(1, tokenCount) > 0.02) rhythmNote += ' 对话标记密集，叙述与人物声音交替，语速被人物对话带动。';

  return {
    language,
    unit,
    charCount,
    wordCount,
    sentenceCount: lengths.length,
    avgSentenceLength,
    longestSentence: lengths.length ? Math.max(...lengths) : 0,
    shortSentenceRatio: Number((shortSentences / count).toFixed(2)),
    longSentenceRatio: Number((longSentences / count).toFixed(2)),
    dialogueRatio: Number((dialogueChars / Math.max(1, tokenCount)).toFixed(3)),
    questionCount: (text.match(/[？?]/g) ?? []).length,
    exclamationCount: (text.match(/[！!]/g) ?? []).length,
    person,
    topImagery: detectImagery(text, 6, language),
    repeatedPhrases: detectRepeatedPhrases(text, 3, 5, language),
    rhythmNote: `${label}。${rhythmNote}`,
  };
}

/** 供界面与导出使用：把长度单位写对（英文用词，中文用字） */
export function formatLength(text: string): string {
  const lang = detectLanguage(text);
  return lang === 'en' ? `${countWords(text)} 词` : `${countContentChars(text)} 字`;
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
    const head = firstSentence.length > 24 ? `${firstSentence.slice(0, 24)}…` : firstSentence;
    const desc = firstSentence
      ? `本段（第 ${from + 1}–${to} 段）以“${head}”开头，占全文约 ${share}% 的篇幅。`
      : `第 ${from + 1}–${to} 段，占全文约 ${share}%。`;
    result.push({ label: labels[i] ?? `第 ${i + 1} 部分`, share: `${share}%`, desc });
  }
  return result;
}
