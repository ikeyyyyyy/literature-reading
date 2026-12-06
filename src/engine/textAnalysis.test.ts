import { describe, expect, it } from 'vitest';
import {
  analyzeText,
  countContentChars,
  detectRhetoric,
  detectRepeatedPhrases,
  paragraphOutline,
  splitSentences,
} from './textAnalysis';
import { ORIGINAL_POEM, ORIGINAL_PROSE } from '../data/samples';

describe('splitSentences', () => {
  it('按中文句末标点断句，并保留段落边界', () => {
    const text = '第一句。第二句！第三句？\n\n第四句';
    const s = splitSentences(text);
    expect(s.length).toBe(4);
    expect(s[0]).toContain('第一句');
    expect(s[3]).toContain('第四句');
  });

  it('空文本返回空数组', () => {
    expect(splitSentences('')).toEqual([]);
  });
});

describe('countContentChars', () => {
  it('排除标点与空白', () => {
    expect(countContentChars('你好，世界！')).toBe(4);
    expect(countContentChars('a b c')).toBe(3);
  });
});

describe('analyzeText', () => {
  const stats = analyzeText(ORIGINAL_POEM);

  it('给出句长、人称与节奏判断', () => {
    expect(stats.charCount).toBeGreaterThan(80);
    expect(stats.sentenceCount).toBeGreaterThan(4);
    expect(stats.avgSentenceLength).toBeGreaterThan(4);
    expect(stats.rhythmNote).toContain('第一人称');
    expect(stats.rhythmNote.length).toBeGreaterThan(10);
  });

  it('检出高频意象（站台 / 鸟 / 铁轨等）', () => {
    const words = stats.topImagery.map((i) => i.image);
    expect(words.length).toBeGreaterThan(0);
    expect(words.some((w) => ['站台', '鸟', '铁轨', '窗'].includes(w))).toBe(true);
  });

  it('短文本不会假装有统计结论之外的东西', () => {
    const tiny = analyzeText('很短。');
    expect(tiny.sentenceCount).toBe(1);
    expect(tiny.repeatedPhrases).toEqual([]);
  });
});

describe('detectRhetoric', () => {
  it('检出比喻，并给出原文短引作为证据', () => {
    const items = detectRhetoric(ORIGINAL_POEM);
    const simile = items.find((i) => i.device === '比喻');
    expect(simile).toBeDefined();
    expect(simile!.detected).toBe(true);
    expect(simile!.example.length).toBeLessThan(60);
    expect(ORIGINAL_POEM.includes(simile!.example.replace(/…/g, '').slice(0, 6))).toBe(true);
  });

  it('散文片段能检出比喻，并给出机制说明', () => {
    const items = detectRhetoric(ORIGINAL_PROSE);
    expect(items.length).toBeGreaterThan(0);
    expect(items.some((i) => i.device === '比喻')).toBe(true);
    expect(items.every((i) => i.effect.length > 6)).toBe(true);
  });

  it('没有修辞特征的文本不强行返回结果', () => {
    expect(detectRhetoric('今天天气很好。我吃了饭。')).toEqual([]);
  });
});

describe('detectRepeatedPhrases', () => {
  it('检出复沓短语', () => {
    const text = '她说，回去吧。她说，天冷了。她说，别送了。';
    const repeated = detectRepeatedPhrases(text, 3);
    expect(repeated.some((r) => r.phrase === '她说')).toBe(true);
  });
});

describe('paragraphOutline', () => {
  it('段落不足时给出提示而不是编造结构', () => {
    const outline = paragraphOutline('只有一句话。');
    expect(outline[0].label).toBe('整体');
  });

  it('按段落切分并给出占比', () => {
    const outline = paragraphOutline(ORIGINAL_PROSE);
    expect(outline.length).toBe(4);
    expect(outline.every((o) => /%$/.test(o.share))).toBe(true);
  });
});
