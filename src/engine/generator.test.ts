import { describe, expect, it } from 'vitest';
import type { GenerateOptions, Mode, WorkInput } from '../types';
import { generateGuide } from './localGenerator';
import { toMarkdown, moduleMarkdown } from './markdown';
import { extractJson, mergeLLM } from '../services/llm';
import { STORY_OF_AN_HOUR } from '../data/samples';

const work = (patch: Partial<WorkInput>): WorkInput => ({
  id: Math.random().toString(36).slice(2),
  title: '',
  author: '',
  piece: '',
  genre: '',
  era: '',
  text: '',
  notes: '',
  ...patch,
});

const GATSBY = () =>
  work({ title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', genre: '长篇小说（novel）', era: '1925' });
const HOUR = () => work({ title: 'The Story of an Hour', author: 'Kate Chopin', genre: '短篇小说（short story）', era: '1894' });
const WALLPAPER = () =>
  work({ title: 'The Yellow Wallpaper', author: 'Charlotte Perkins Gilman', genre: '短篇小说（short story）', era: '1892' });

function makeOpts(patch: Partial<GenerateOptions> = {}): GenerateOptions {
  return {
    mode: 'whole',
    works: [GATSBY()],
    lang: 'zh',
    level: 'senior',
    depth: 'standard',
    goal: '',
    userReferences: '',
    userUrls: [],
    sources: [
      { id: 'S1', label: '内置教学档案', kind: 'model', accessed: '2026-01-01', verified: false },
    ],
    searchUsed: false,
    engine: 'local',
    hasPrimaryText: false,
    ...patch,
  };
}

describe('整部作品模式（The Great Gatsby）', () => {
  const result = generateGuide(makeOpts({ mode: 'whole' }));

  it('输出关键转折、叙事时间线与人物，且结构完整', () => {
    expect(result.readingMap.kind).toBe('whole');
    expect(result.readingMap.timeline!.length).toBeGreaterThanOrEqual(4);
    expect(result.readingMap.turningPoints!.length).toBeGreaterThanOrEqual(3);
    expect(result.readingMap.characters!.length).toBeGreaterThanOrEqual(3);
    expect(result.readingMap.structure.length).toBeGreaterThanOrEqual(3);
    expect(result.readingMap.themes!.length).toBeGreaterThan(0);
    expect(result.readingMap.conflict).toBeTruthy();
  });

  it('时间线区分故事时间与叙述方式（顺叙/倒叙/转述/预叙）', () => {
    const narrative = result.readingMap.timeline!.map((t) => t.narrative).join(' ');
    expect(narrative).toMatch(/顺叙|转述|预叙|倒叙|插叙/);
  });

  it('人物性格与关系都有叙述，且不写页码', () => {
    const chars = result.readingMap.characters!;
    expect(chars.some((c) => c.name.includes('Gatsby'))).toBe(true);
    chars.forEach((c) => {
      expect(c.traits.length).toBeGreaterThan(10);
      expect(c.relation.length).toBeGreaterThan(6);
    });
  });

  it('包含档案、背景、量规与来源，且标注未联网核验', () => {
    expect(result.archive.length).toBe(1);
    expect(result.archive[0].fields.length).toBeGreaterThanOrEqual(4);
    expect(result.background.length).toBeGreaterThanOrEqual(2);
    expect(result.rubric.length).toBe(4);
    expect(result.sources.some((s) => s.kind === 'model')).toBe(true);
    expect(result.notices.join(' ')).toContain('未联网核验');
    expect(result.meta.engine).toBe('local');
  });

  it('不编造页码与引文：所有证据都是转述或统计', () => {
    const text = JSON.stringify(result);
    expect(text).not.toMatch(/第\s*\d+\s*页/);
    expect(text).not.toMatch(/p\.\s?\d+/);
  });
});

describe('未知作品（无档案、无原文）', () => {
  const result = generateGuide(
    makeOpts({
      works: [work({ title: 'Some Unlisted Novel', author: '', era: '' })],
      depth: 'deep',
    }),
  );

  it('只给框架，不虚构人物与转折', () => {
    expect(result.readingMap.turningPoints ?? []).toEqual([]);
    expect(result.readingMap.characters ?? []).toEqual([]);
    expect(result.background[0].title).toContain('背景信息缺口');
  });

  it('把缺口写进待核验项', () => {
    const joined = result.uncertainties.join(' ');
    expect(joined).toContain('未收录于内置档案');
    expect(joined).toContain('缺少作者或时代信息');
  });
});

describe('具体篇章细读模式（The Story of an Hour）', () => {
  const result = generateGuide(
    makeOpts({
      mode: 'close',
      works: [HOUR()],
      hasPrimaryText: true,
    }),
  );
  it('基于原文统计给出修辞、节奏与写作策略', () => {
    const withText = generateGuide(
      makeOpts({ mode: 'close', works: [{ ...HOUR(), text: STORY_OF_AN_HOUR }], hasPrimaryText: true }),
    );
    expect(withText.readingMap.kind).toBe('close');
    const devices = withText.readingMap.rhetoric!.map((r) => r.device);
    expect(devices).toContain('比喻');
    expect(withText.readingMap.rhetoric!.some((r) => r.detected)).toBe(true);
    expect(withText.readingMap.rhythmNote).toContain('平均句长');
    expect(withText.readingMap.strategies!.length).toBeGreaterThan(0);
    expect(withText.readingMap.stats!.wordCount).toBeGreaterThan(900);
  });

  it('英文修辞证据是短引，且保留词间空格', () => {
    const withText = generateGuide(
      makeOpts({ mode: 'close', works: [{ ...HOUR(), text: STORY_OF_AN_HOUR }], hasPrimaryText: true }),
    );
    const auto = withText.readingMap.rhetoric!.filter((r) => r.detected);
    expect(auto.length).toBeGreaterThan(2);
    auto.forEach((r) => {
      expect(r.example).toContain('原文短引');
      expect(r.example.length).toBeLessThan(220);
      expect(r.example).not.toMatch(/[a-z]{25,}/); // 不能把整段空格挤掉
    });
  });

  it('分析意象与语气', () => {
    const withText = generateGuide(
      makeOpts({ mode: 'close', works: [{ ...HOUR(), text: STORY_OF_AN_HOUR }], hasPrimaryText: true }),
    );
    expect(withText.readingMap.imagery!.length).toBeGreaterThan(0);
    expect(withText.readingMap.tone!.length).toBeGreaterThan(6);
  });

  it('没有原文时不伪造细读结论', () => {
    const blank = generateGuide(
      makeOpts({ mode: 'close', works: [work({ title: 'An Unlisted Story', genre: '短篇小说（short story）' })] }),
    );
    expect(blank.readingMap.rhetoric ?? []).toEqual([]);
    expect(blank.readingMap.rhythmNote).toContain('待核验');
    expect(blank.notices.join(' ')).toContain('未提供原文');
  });

  it('有档案但无原文时，仅把档案里的修辞标为“待核验”，不标记为程序实测', () => {
    expect(result.readingMap.rhetoric!.length).toBeGreaterThan(0);
    expect(result.readingMap.rhetoric!.every((r) => r.detected === false)).toBe(true);
    expect(result.readingMap.rhythmNote).toContain('待核验');
  });
});

describe('比较阅读模式', () => {
  const twoWorks = [HOUR(), WALLPAPER()];

  it('生成 9 维矩阵，每部作品都有独立证据', () => {
    const result = generateGuide(makeOpts({ mode: 'compare', works: twoWorks }));
    const matrix = result.comparison!;
    expect(matrix.works.length).toBe(2);
    expect(matrix.dimensions.length).toBe(9);
    matrix.dimensions.forEach((d) => {
      expect(d.cells.length).toBe(2);
      d.cells.forEach((c) => {
        expect(c.note.length).toBeGreaterThan(4);
        expect(c.evidence).not.toBe('证据缺口');
      });
      expect(d.insight.length).toBeGreaterThan(4);
    });
  });

  it('三部作品时矩阵仍逐部取证；缺证据的格子明确标出', () => {
    const result = generateGuide(
      makeOpts({
        mode: 'compare',
        works: [...twoWorks, work({ title: '未收录作品', genre: '小说' })],
      }),
    );
    const matrix = result.comparison!;
    expect(matrix.works.length).toBe(3);
    matrix.dimensions.forEach((d) => expect(d.cells.length).toBe(3));
    const gaps = matrix.dimensions.flatMap((d) => d.cells).filter((c) => c.evidence === '证据缺口');
    expect(gaps.length).toBeGreaterThan(0);
    expect(matrix.balanceNote).toContain('证据缺口');
  });

  it('收录全文的作品，矩阵证据会注明“可逐字复核”', () => {
    const result = generateGuide(makeOpts({ mode: 'compare', works: twoWorks }));
    const theme = result.comparison!.dimensions.find((d) => d.dimension === '主题')!;
    expect(theme.cells[0].evidence).toContain('全文');
  });
});

describe('参数变化会改变结果', () => {
  it('深度改变条目数量与问题数量', () => {
    const brief = generateGuide(makeOpts({ depth: 'brief' }));
    const deep = generateGuide(makeOpts({ depth: 'deep' }));
    expect(brief.support.before.length).toBeLessThan(deep.support.before.length);
    expect(brief.extensionDimensions.length).toBeLessThanOrEqual(deep.extensionDimensions.length);
    expect(brief.readingMap.turningPoints!.length).toBeLessThanOrEqual(deep.readingMap.turningPoints!.length);
  });

  it('学段改变问题措辞与量规说明', () => {
    const junior = generateGuide(makeOpts({ level: 'junior' }));
    const undergrad = generateGuide(makeOpts({ level: 'undergrad' }));
    expect(junior.support.before[0]).not.toBe(undergrad.support.before[0]);
    expect(undergrad.rubric[0].criterion).toContain('本科');
    expect(junior.support.before.join(' ')).toMatch(/猜测|复述/);
  });

  it('语言切换影响生成性文本', () => {
    const en = generateGuide(makeOpts({ lang: 'en' }));
    expect(en.support.before[0]).toMatch(/[A-Za-z]/);
    expect(en.support.before[0]).not.toMatch(/[\u4e00-\u9fa5]{8,}/);

    const bi = generateGuide(makeOpts({ lang: 'bilingual' }));
    expect(bi.support.before[0]).toContain('\n\n');
    expect(bi.notices.join(' ')).toContain('Language note');
  });
});

describe('来源与不确定性', () => {
  it('未启用检索时明确声明，不声称联网', () => {
    const result = generateGuide(makeOpts());
    expect(result.meta.searchUsed).toBe(false);
    expect(result.uncertainties.join(' ')).toContain('未联网核验');
  });

  it('启用检索后会把检索结果写入来源，并仍标注未核读', () => {
    const result = generateGuide(
      makeOpts({
        searchUsed: true,
        sources: [
          { id: 'S1', label: 'Tavily 检索结果', kind: 'secondary', url: 'https://example.edu/a', accessed: '2026-01-01', verified: false },
          { id: 'S-model', label: '模型知识', kind: 'model', accessed: '2026-01-01', verified: false },
        ],
        webFindings: [{ title: '示例论文', url: 'https://example.edu/a', snippet: '摘要片段' }],
      }),
    );
    expect(result.meta.searchUsed).toBe(true);
    expect(result.background.some((b) => b.title.includes('检索结果'))).toBe(true);
  });

  it('所有 URL 都来自入参，不凭空生成', () => {
    const result = generateGuide(makeOpts({ mode: 'compare' }));
    const urls = result.sources.map((s) => s.url).filter(Boolean) as string[];
    expect(urls).toEqual([]);
  });
});

describe('Markdown 导出', () => {
  it('整份导出包含全部主要章节', () => {
    const md = toMarkdown(generateGuide(makeOpts()));
    ['# ', '一、作品档案', '二、背景资料卡', '三、阅读地图', '六、阅读支持', '七、评价量规', '八、来源与不确定性'].forEach((k) => {
      expect(md).toContain(k);
    });
    expect(md).not.toContain('比较阅读矩阵');
  });

  it('比较模式导出含矩阵表格', () => {
    const md = toMarkdown(generateGuide(makeOpts({ mode: 'compare', works: [HOUR(), WALLPAPER()] })));
    expect(md).toContain('比较阅读矩阵');
    expect(md).toContain('| 维度 |');
  });

  it('单模块导出可直接粘贴，统计单位为“词”', () => {
    const result = generateGuide(
      makeOpts({ mode: 'close', works: [{ ...HOUR(), text: STORY_OF_AN_HOUR }], hasPrimaryText: true }),
    );
    const map = moduleMarkdown(result, 'map');
    expect(map).toContain('**概述**');
    expect(map).toContain('文本统计');
    expect(map).toContain('平均句长');
    expect(map).toMatch(/平均句长 \| \d+(\.\d+)? 词/);
  });
});

describe('DeepSeek 结果合并', () => {
  const base = generateGuide(makeOpts({ mode: 'compare', works: [HOUR(), WALLPAPER()] }));

  it('合法 JSON 会覆盖维度与讨论问题', () => {
    const merged = mergeLLM(base, {
      headline: '模型给的概述',
      extensionDimensions: [{ name: '声音与朗读', reason: '诗歌性', questions: ['问题 A'] }],
      discussionQuestions: ['模型讨论题 1', '模型讨论题 2'],
      comparison: {
        dimensions: [
          { dimension: '主题', cells: [{ note: 'A 的主题', evidence: '证据A' }, { note: 'B 的主题', evidence: '证据B' }], insight: '切入口' },
          { dimension: '视角', cells: [{ note: 'A 视角', evidence: '证据A' }, { note: 'B 视角', evidence: '证据B' }], insight: '切入口' },
          { dimension: '结构', cells: [{ note: 'A 结构', evidence: '证据A' }, { note: 'B 结构', evidence: '证据B' }], insight: '切入口' },
        ],
      },
    });
    expect(merged.meta.engine).toBe('deepseek');
    expect(merged.readingMap.headline).toBe('模型给的概述');
    expect(merged.support.groupDiscussion).toContain('模型讨论题 1');
    expect(merged.sources.some((s) => s.id === 'S-llm')).toBe(true);
  });

  it('矩阵单元格数量不匹配时保留本地矩阵，避免证据错位', () => {
    const merged = mergeLLM(base, {
      comparison: {
        dimensions: [{ dimension: '主题', cells: [{ note: '只有一格', evidence: 'x' }], insight: '' }],
      },
    });
    expect(merged.comparison!.dimensions.length).toBe(9);
    expect(merged.comparison!.dimensions[0].cells.length).toBe(2);
  });

  it('非法输入不会抛错，也不会破坏结构', () => {
    expect(() => mergeLLM(base, null)).not.toThrow();
    expect(mergeLLM(base, {}).comparison!.dimensions.length).toBe(9);
  });

  it('能从代码块中提取 JSON，并拒绝非 JSON', () => {
    expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
    expect(() => extractJson('抱歉，我无法回答')).toThrow();
  });
});

describe('模式与结果的对应关系', () => {
  const modes: Mode[] = ['whole', 'close', 'compare'];
  it.each(modes)('%s 模式都能产出完整结果', (mode) => {
    const works = mode === 'compare' ? [HOUR(), WALLPAPER()] : [GATSBY()];
    const r = generateGuide(makeOpts({ mode, works }));
    expect(r.archive.length).toBe(works.length);
    expect(r.rubric.length).toBe(4);
    expect(r.extensionDimensions.length).toBeGreaterThanOrEqual(2);
    expect(r.extensionDimensions.length).toBeLessThanOrEqual(4);
    expect(r.support.classroomTasks.length).toBeGreaterThan(0);
    expect(r.support.differentiation.length).toBe(3);
    expect(Boolean(r.comparison)).toBe(mode === 'compare');
  });
});
