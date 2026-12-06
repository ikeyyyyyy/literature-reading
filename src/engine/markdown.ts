/**
 * 结果导出：整份 Markdown / 单模块 Markdown（供页面“复制本模块”使用）
 */
import type { GuideResult } from '../types';
import { DEPTH_LABEL, LEVEL_LABEL, MODE_LABEL } from '../types';

export type ModuleKey =
  | 'archive'
  | 'background'
  | 'map'
  | 'matrix'
  | 'dimensions'
  | 'support'
  | 'rubric'
  | 'sources';

function table(headers: string[], rows: string[][]): string {
  const head = `| ${headers.join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((r) => `| ${r.map((c) => c.replace(/\|/g, '\\|').replace(/\n/g, '<br>')).join(' | ')} |`).join('\n');
  return `${head}\n${sep}\n${body}`;
}

function bullets(items: string[]): string {
  return items.map((i) => `- ${i}`).join('\n');
}

export function moduleMarkdown(result: GuideResult, key: ModuleKey): string {
  switch (key) {
    case 'archive':
      return result.archive
        .map((a) => `### ${a.work}\n\n${table(['项目', '内容', '类别'], a.fields.map((f) => [f.label, f.value, f.kind === 'primary' ? '原文事实' : f.kind === 'secondary' ? '二手解读' : '模型推断']))}`)
        .join('\n\n');
    case 'background':
      return result.background.map((b) => `### ${b.title}\n\n${b.body}${b.sourceId ? `\n\n> 来源：${b.sourceId}` : ''}`).join('\n\n');
    case 'map': {
      const m = result.readingMap;
      const parts: string[] = [`**概述**：${m.headline}`];
      if (m.timeline?.length) parts.push(`#### 时间线 / 叙事顺序\n\n${table(['序', '节点', '说明', '叙述方式'], m.timeline.map((t) => [t.order, t.label, t.desc, t.narrative]))}`);
      if (m.turningPoints?.length) parts.push(`#### 关键转折\n\n${m.turningPoints.map((t) => `- **${t.label}**：${t.desc}\n  - 作用：${t.significance}`).join('\n')}`);
      if (m.characters?.length) parts.push(`#### 人物性格与关系\n\n${table(['人物', '性格', '关系', '证据'], m.characters.map((c) => [c.name, c.traits, c.relation, c.evidence ?? '—']))}`);
      if (m.structure?.length) parts.push(`#### 结构\n\n${table(['部分', '篇幅', '说明'], m.structure.map((s) => [s.label, s.share, s.desc]))}`);
      if (m.rhetoric?.length) parts.push(`#### 修辞与写作策略\n\n${table(['手法', '证据', '效果'], m.rhetoric.map((r) => [r.device, r.example, r.effect]))}`);
      if (m.strategies?.length) parts.push(`#### 写作策略\n\n${m.strategies.map((s) => `- **${s.label}**：${s.desc}`).join('\n')}`);
      if (m.imagery?.length) parts.push(`#### 意象\n\n${table(['意象', '频次', '读法'], m.imagery.map((i) => [i.image, String(i.occurrences), i.reading]))}`);
      if (m.voice) parts.push(`**叙述视角**：${m.voice}`);
      if (m.tone) parts.push(`**语气**：${m.tone}`);
      if (m.rhythmNote) parts.push(`**节奏**：${m.rhythmNote}`);
      if (m.themes?.length) parts.push(`#### 主题\n\n${bullets(m.themes)}`);
      if (m.conflict) parts.push(`**核心冲突**：${m.conflict}`);
      if (m.ending) parts.push(`**结局**：${m.ending}`);
      if (m.stats) {
        const s = m.stats;
        const unit = s.unit;
        parts.push(
          `#### 文本统计（程序实测）\n\n${table(
            ['指标', '数值'],
            [
              [s.language === 'en' ? '词数 / 句数' : '字数 / 句数', `${s.language === 'en' ? s.wordCount : s.charCount} / ${s.sentenceCount}`],
              ['平均句长', `${s.avgSentenceLength} ${unit}`],
              ['最短/最长句', `≤8 ${unit}占 ${Math.round(s.shortSentenceRatio * 100)}% / ≥30 ${unit}占 ${Math.round(s.longSentenceRatio * 100)}%`],
              ['问句 / 感叹句', `${s.questionCount} / ${s.exclamationCount}`],
              [
                '人称代词',
                s.language === 'en'
                  ? `I/we ${s.person.first}、you ${s.person.second}、he/she/they ${s.person.third}`
                  : `我 ${s.person.first}、你 ${s.person.second}、他/她 ${s.person.third}`,
              ],
              ['重复短语', s.repeatedPhrases.length ? s.repeatedPhrases.map((p) => `“${p.phrase}”×${p.count}`).join('；') : '未检出明显复沓'],
            ],
          )}`,
        );
      }
      return parts.join('\n\n');
    }
    case 'matrix': {
      if (!result.comparison) return '';
      const c = result.comparison;
      const head = ['维度', ...c.works, '课堂切入口'];
      const rows = c.dimensions.map((d) => [d.dimension, ...d.cells.map((cell) => `${cell.note}\n（证据：${cell.evidence}）`), d.insight]);
      return `${table(head, rows)}\n\n> ${c.balanceNote}`;
    }
    case 'dimensions':
      return result.extensionDimensions
        .map((d) => `### ${d.name}\n\n**为何补充**：${d.reason}\n\n${bullets(d.questions)}`)
        .join('\n\n');
    case 'support':
      return [
        `#### 读前\n\n${bullets(result.support.before)}`,
        `#### 读中\n\n${bullets(result.support.whileReading)}`,
        `#### 读后\n\n${bullets(result.support.after)}`,
        `#### 课堂任务\n\n${bullets(result.support.classroomTasks)}`,
        `#### 小组讨论\n\n${bullets(result.support.groupDiscussion)}`,
        `#### 写作提示\n\n${bullets(result.support.writingPrompts)}`,
        `#### 差异化建议\n\n${table(['对象', '建议'], result.support.differentiation.map((d) => [d.level, d.suggestion]))}`,
      ].join('\n\n');
    case 'rubric':
      return table(
        ['评价维度', '初学', '发展中', '熟练', '示范'],
        result.rubric.map((r) => [r.criterion, r.novice, r.developing, r.proficient, r.exemplary]),
      );
    case 'sources':
      return [
        `#### 来源列表\n\n${table(
          ['编号', '来源', '类别', '链接', '访问日期', '状态'],
          result.sources.map((s) => [
            s.id,
            s.label,
            s.kind === 'primary' ? '原文事实' : s.kind === 'secondary' ? '二手解读' : '模型推断',
            s.url ?? '—',
            s.accessed,
            s.verified ? '已核验' : '待核验',
          ]),
        )}`,
        `#### 待核验项\n\n${bullets(result.uncertainties)}`,
        `#### 替代解读\n\n${bullets(result.alternativeReadings)}`,
      ].join('\n\n');
    default:
      return '';
  }
}

export function toMarkdown(result: GuideResult): string {
  const { meta } = result;
  const head = [
    `# ${meta.titles.join(' × ')} · 阅读指南`,
    '',
    `> 模式：${MODE_LABEL[meta.mode]} ｜ 学段：${LEVEL_LABEL[meta.level]} ｜ 深度：${DEPTH_LABEL[meta.depth]} ｜ 引擎：${meta.engine === 'deepseek' ? 'DeepSeek 增强' : '本地模板'} ｜ 检索：${meta.searchUsed ? '已联网' : '未联网核验'}`,
    `> 生成时间：${new Date(meta.generatedAt).toLocaleString('zh-CN')}`,
    '',
  ].join('\n');

  const sections: string[] = [head];
  sections.push(`## 生成说明\n\n${bullets(result.notices)}`);
  sections.push(`## 一、作品档案\n\n${moduleMarkdown(result, 'archive')}`);
  sections.push(`## 二、背景资料卡\n\n${moduleMarkdown(result, 'background')}`);
  sections.push(`## 三、阅读地图\n\n${moduleMarkdown(result, 'map')}`);
  if (result.comparison) sections.push(`## 四、比较阅读矩阵\n\n${moduleMarkdown(result, 'matrix')}`);
  sections.push(`## 五、自动补充的分析维度\n\n${moduleMarkdown(result, 'dimensions')}`);
  sections.push(`## 六、阅读支持（问题 / 任务 / 写作）\n\n${moduleMarkdown(result, 'support')}`);
  sections.push(`## 七、评价量规\n\n${moduleMarkdown(result, 'rubric')}`);
  sections.push(`## 八、来源与不确定性\n\n${moduleMarkdown(result, 'sources')}`);
  sections.push(`---\n\n生成工具：Literature Reading & Comparative Reading Guide（MIT）。请勿上传无权使用的材料；引文均为短引，需核对原书。`);

  return sections.join('\n\n');
}
