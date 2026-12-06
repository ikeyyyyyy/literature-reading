import type { Lang } from '../types';

/**
 * 轻量双语渲染：中文为主、英文为辅。
 * 说明：本地模板模式下，作品专有内容（人物、结构、背景条目）以中文源文本呈现，
 * 英文覆盖“生成性文本”（任务、问题、量规、提示语）；完整英文输出需配置 DeepSeek。
 */
export function pick(lang: Lang, zh: string, en: string): string {
  if (lang === 'zh') return zh;
  if (lang === 'en') return en;
  return `${zh}\n\n${en}`;
}

export function listPick(lang: Lang, zh: string[], en: string[]): string[] {
  if (lang === 'zh') return zh;
  if (lang === 'en') return en;
  return [...zh, ...en];
}
