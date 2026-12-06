import { describe, expect, it } from 'vitest';
import {
  analyzeText,
  countContentChars,
  countWords,
  detectImagery,
  detectLanguage,
  detectPerson,
  detectRepeatedPhrases,
  detectRhetoric,
  lengthOf,
  paragraphOutline,
  splitSentences,
} from './textAnalysis';
import { PRIDE_AND_PREJUDICE_OPENING, STORY_OF_AN_HOUR } from '../data/samples';

describe('语言判定', () => {
  it('识别英文与中文文本', () => {
    expect(detectLanguage(STORY_OF_AN_HOUR)).toBe('en');
    expect(detectLanguage('十月的站台，风把时刻表翻得哗哗作响。')).toBe('zh');
  });

  it('中英混排时以主体语言为准', () => {
    const mixed = `${STORY_OF_AN_HOUR.slice(0, 400)} 附注：这是译本说明。`;
    expect(detectLanguage(mixed)).toBe('en');
  });
});

describe('splitSentences', () => {
  it('按中文句末标点断句，并保留段落边界', () => {
    const text = '第一句。第二句！第三句？\n\n第四句';
    const s = splitSentences(text);
    expect(s.length).toBe(4);
    expect(s[0]).toContain('第一句');
    expect(s[3]).toContain('第四句');
  });

  it('英文按 . ! ? 断句，且不切断 Mr. / Mrs. 一类缩写', () => {
    const s = splitSentences(PRIDE_AND_PREJUDICE_OPENING, 'en');
    expect(s[0]).toContain('It is a truth universally acknowledged');
    const hasBrokenAbbrev = s.some((x) => /^Bennet,?$/.test(x.trim()));
    expect(hasBrokenAbbrev).toBe(false);
    expect(s.some((x) => x.includes('"My dear Mr. Bennet," said his lady'))).toBe(true);
  });

  it('英文段落数可核对：《The Story of an Hour》应断出 20 句以上', () => {
    expect(splitSentences(STORY_OF_AN_HOUR).length).toBeGreaterThan(20);
  });

  it('空文本返回空数组', () => {
    expect(splitSentences('')).toEqual([]);
  });
});

describe('计数单位', () => {
  it('countContentChars 排除标点与空白', () => {
    expect(countContentChars('你好，世界！')).toBe(4);
    expect(countContentChars('a b c')).toBe(3);
  });

  it('countWords 按词计数，并保留连字符与撇号', () => {
    expect(countWords("Mrs. Mallard's heart trouble")).toBe(4);
    expect(countWords('a fellow-creature, a latchkey')).toBe(4);
  });

  it('lengthOf 对中英文选择不同单位', () => {
    expect(lengthOf('你好世界')).toBe(4);
    expect(lengthOf('free, free, free!')).toBe(3);
  });
});

describe('人称判定', () => {
  it('英文第三人称叙述', () => {
    const { label, person } = detectPerson(STORY_OF_AN_HOUR, 'en');
    expect(label).toContain('第三人称');
    expect(person.third).toBeGreaterThan(person.first);
  });

  it('英文第一人称叙述', () => {
    const text = 'I went to the station. I saw the birds. My mother said nothing. I did not move.';
    expect(detectPerson(text, 'en').label).toBe('第一人称叙述');
  });
});

describe('analyzeText：英文按词统计', () => {
  const stats = analyzeText(STORY_OF_AN_HOUR);

  it('给出词数、句数与单位', () => {
    expect(stats.language).toBe('en');
    expect(stats.unit).toBe('词');
    expect(stats.wordCount).toBeGreaterThan(900);
    expect(stats.sentenceCount).toBeGreaterThan(20);
  });

  it('句长以词计，落在合理区间（不会被当成一句话几百字）', () => {
    expect(stats.avgSentenceLength).toBeGreaterThan(6);
    expect(stats.avgSentenceLength).toBeLessThan(45);
    expect(stats.longestSentence).toBeLessThan(140);
  });

  it('节奏说明使用“词”为单位，并标出人称', () => {
    expect(stats.rhythmNote).toContain('平均句长');
    expect(stats.rhythmNote).toContain('词');
    expect(stats.rhythmNote).not.toMatch(/平均句长 \d+(\.\d+)? 字/);
    expect(stats.rhythmNote).toContain('第三人称');
  });

  it('短文本不会假装有统计结论之外的东西', () => {
    const tiny = analyzeText('很短。');
    expect(tiny.sentenceCount).toBe(1);
    expect(tiny.repeatedPhrases).toEqual([]);
  });
});

describe('意象统计', () => {
  it('英文检出 window / door / sky 一类高频意象', () => {
    const items = detectImagery(STORY_OF_AN_HOUR, 8, 'en');
    const words = items.map((i) => i.image);
    expect(words).toContain('window');
    expect(words.some((w) => ['door', 'sky', 'chair', 'hand'].includes(w))).toBe(true);
    expect(items.every((i) => i.reading.length > 6)).toBe(true);
  });

  it('英文复数形式可被同一词条覆盖', () => {
    const items = detectImagery('The window was open. Two windows faced the trees. The trees moved.', 6, 'en');
    expect(items.find((i) => i.image === 'window')?.occurrences).toBe(2);
  });
});

describe('复沓检出', () => {
  it('中文复沓短语', () => {
    const text = '她说，回去吧。她说，天冷了。她说，别送了。';
    expect(detectRepeatedPhrases(text, 3).some((r) => r.phrase === '她说')).toBe(true);
  });

  it('英文反复（free）', () => {
    const repeated = detectRepeatedPhrases(STORY_OF_AN_HOUR, 3, 5, 'en');
    const free = repeated.find((r) => r.phrase === 'free');
    expect(free).toBeDefined();
    expect(free!.count).toBeGreaterThanOrEqual(4);
  });

  it('英文虚词组合不会被当成复沓', () => {
    const repeated = detectRepeatedPhrases(STORY_OF_AN_HOUR, 3, 6, 'en');
    expect(repeated.some((r) => r.phrase === 'of the' || r.phrase === 'in the')).toBe(false);
  });
});

describe('detectRhetoric', () => {
  it('英文检出比喻，并给出可读的原文短引（保留词间空格）', () => {
    const items = detectRhetoric(STORY_OF_AN_HOUR, 'en');
    const simile = items.find((i) => i.device === '比喻');
    expect(simile).toBeDefined();
    expect(simile!.detected).toBe(true);
    expect(simile!.example).toMatch(/ /);
    expect(simile!.example.length).toBeLessThan(200);
  });

  it('英文检出通感与反问', () => {
    const devices = detectRhetoric(STORY_OF_AN_HOUR, 'en').map((i) => i.device);
    expect(devices).toContain('通感');
    expect(devices).toContain('反问');
  });

  it('中文仍能检出比喻（不因双语改造而回退）', () => {
    const items = detectRhetoric('鸟群贴着屋顶飞过，像一行被擦掉又重写的字。');
    expect(items.some((i) => i.device === '比喻')).toBe(true);
  });

  it('没有修辞特征的文本不强行返回结果', () => {
    expect(detectRhetoric('今天天气很好。我吃了饭。')).toEqual([]);
    expect(detectRhetoric('The cat sat on the mat.')).toEqual([]);
  });
});

describe('paragraphOutline', () => {
  it('段落不足时给出提示而不是编造结构', () => {
    const outline = paragraphOutline('只有一句话。');
    expect(outline[0].label).toBe('整体');
  });

  it('按段落切分并给出占比（英文文本）', () => {
    const outline = paragraphOutline(STORY_OF_AN_HOUR);
    expect(outline.length).toBe(4);
    expect(outline.every((o) => /%$/.test(o.share))).toBe(true);
  });
});
