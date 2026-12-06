/**
 * DeepSeek 增强
 *
 * - API Key 仅保存在浏览器 localStorage，由调用方传入，绝不写入代码或仓库。
 * - 请求失败 / 返回非法 JSON / 超时 → 抛出异常，调用方自动回退到本地模板模式。
 * - Prompt 强制要求“基于用户资料 + 检索来源 + 原文证据”，并显式要求对不确定内容标注待核验。
 */
import type { GenerateOptions, GuideResult } from '../types';
import { MODE_LABEL, LEVEL_LABEL, DEPTH_LABEL } from '../types';

export interface LLMConfig {
  apiKey: string;
  model?: string;
  baseUrl?: string;
}

const DEFAULT_BASE = 'https://api.deepseek.com';

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

async function chat(cfg: LLMConfig, messages: LLMMessage[], jsonMode = true): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    const res = await fetch(`${cfg.baseUrl || DEFAULT_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model || 'deepseek-chat',
        messages,
        temperature: 0.35,
        max_tokens: 4000,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`DeepSeek 请求失败：HTTP ${res.status} ${detail.slice(0, 200)}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) throw new Error('DeepSeek 返回为空');
    return content;
  } finally {
    clearTimeout(timer);
  }
}

export function extractJson(raw: string): unknown {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1] : raw;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('返回内容中未找到 JSON');
  return JSON.parse(body.slice(start, end + 1));
}

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function notNull<T>(v: T | null): v is T {
  return v !== null;
}

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
}

function arr(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function strArray(v: unknown, limit = 8): string[] {
  if (!Array.isArray(v)) return [];
  return v.map(str).filter(Boolean).slice(0, limit);
}

export function buildPrompt(opts: GenerateOptions, draft: GuideResult): LLMMessage[] {
  const works = opts.works
    .map((w, i) => {
      const text = w.text ? `【用户提供原文片段（仅可短引）】\n${w.text.slice(0, 4000)}` : '（未提供原文）';
      return `### 作品 ${i + 1}
- 标题：${w.title}
- 作者：${w.author}
- 篇章/节选：${w.piece || '（整部作品）'}
- 体裁：${w.genre}
- 时代：${w.era}
- 用户备注：${w.notes || '无'}
${text}`;
    })
    .join('\n\n');

  const findings = (opts.webFindings ?? [])
    .map((f, i) => `[检索${i + 1}] ${f.title} — ${f.snippet}（${f.url}）`)
    .join('\n');

  const sources = draft.sources
    .map((s) => `${s.id}: ${s.label} (${s.kind === 'primary' ? '原文事实' : s.kind === 'secondary' ? '二手解读' : '模型推断'})${s.url ? ` ${s.url}` : ''}`)
    .join('\n');

  const system = `你是一位同时具备文学阅读教学经验与比较文学训练的研究者，正在为一线教师生成阅读指南。

硬性规则：
1. 只使用三处信息：用户提供的原文片段、用户粘贴的参考资料、下方给出的检索结果。除此之外属于“模型知识”，必须降低确定性并标注“待核验”。
2. 禁止编造：不得虚构页码、引文、作者言论、论文标题、链接。原文引用只能是短引（中文 ≤40 字 / 英文 ≤16 词），并说明引文所在的大致位置（如“开篇”“第三节”）。若原文为英文，引文保留英文原文并附一句中文说明。
3. 区分三类陈述：原文事实 / 二手解读 / 模型推断。不确定的一律写“待核验”。
4. 分析必须落到具体文本证据或具体结构位置，拒绝“生动形象”“深化主题”一类空话。
5. 输出严格为 JSON，不要任何解释性文字、不要 markdown 代码块。`;

  const user = `请为以下阅读任务生成增强内容。

【模式】${MODE_LABEL[opts.mode]}
【学段】${LEVEL_LABEL[opts.level]}
【分析深度】${DEPTH_LABEL[opts.depth]}
【输出语言】${opts.lang === 'zh' ? '中文' : opts.lang === 'en' ? 'English' : '中英双语（先中文，后英文）'}
【阅读目标】${opts.goal || '（未填写）'}

【作品信息】
${works}

【用户粘贴的参考资料】
${opts.userReferences ? opts.userReferences.slice(0, 3000) : '（无）'}

【检索结果】
${findings || '（未启用检索：请全部按“未联网核验”处理，不要声称已联网）'}

【可用来源编号】
${sources || '（无）'}

【本地模板已生成的骨架（可改写，但不得删除“待核验”的诚实标注）】
- 概述：${draft.readingMap.headline}
- 已有结构：${draft.readingMap.structure.map((s) => s.label).join(' / ') || '无'}
- 已有转折：${draft.readingMap.turningPoints?.map((t) => t.label).join(' / ') || '无'}

请输出如下 JSON（字段缺失请给空数组，不要省略键）：
{
  "headline": "一句话说清这篇/这组文本最值得教的地方（≤60 字）",
  "background": [{"title": "背景条目标题", "body": "120–200 字，注明是原文事实/二手解读/模型推断", "kind": "primary|secondary|model"}],
  "turningPoints": [{"label": "转折点名称", "desc": "发生了什么", "significance": "结构与主题上的作用"}],
  "characters": [{"name": "人物", "traits": "性格（须有证据）", "relation": "关系", "evidence": "证据或转述"}],
  "rhetoric": [{"device": "手法", "example": "短引或转述", "effect": "机制，不要套话"}],
  "extensionDimensions": [{"name": "补充维度", "reason": "为什么这部作品特别需要这个维度", "questions": ["具体问题1", "具体问题2"]}],
  "comparison": {"dimensions": [{"dimension": "主题", "cells": [{"note": "该作品在此维度的表现", "evidence": "证据"}], "insight": "课堂切入口"}]},
  "discussionQuestions": ["问题1", "问题2"],
  "alternativeReadings": ["替代解读1"],
  "uncertainties": ["待核验项1"]
}

注意：
- comparison 仅在比较阅读模式下输出，cells 的数量与顺序必须与作品数量一致（${opts.works.length} 部）。
- extensionDimensions 输出 2–4 个，必须结合作品体裁（${opts.works.map((w) => w.genre || '未标体裁').join('、')}）与时代。
- 全部文本使用 ${opts.lang === 'en' ? '英文' : opts.lang === 'bilingual' ? '中文，并在每条后附英文' : '中文'}。`;

  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
}

/** 合并模型输出到本地骨架；任何字段不合法则保留本地内容 */
export function mergeLLM(draft: GuideResult, raw: unknown): GuideResult {
  const data = obj(raw);
  const out: GuideResult = JSON.parse(JSON.stringify(draft));

  if (str(data.headline)) out.readingMap.headline = str(data.headline);

  const parsedBg = arr(data.background)
    .map((item) => {
      const o = obj(item);
      if (!str(o.title) || !str(o.body)) return null;
      const kind = o.kind === 'primary' || o.kind === 'secondary' ? o.kind : 'model';
      return { title: str(o.title), body: str(o.body), kind, sourceId: 'S-llm' } as const;
    })
    .filter(notNull);
  if (parsedBg.length) out.background = [...parsedBg, ...out.background].slice(0, 12);

  const parsedTps = arr(data.turningPoints)
    .map((item) => {
      const o = obj(item);
      if (!str(o.label)) return null;
      return { label: str(o.label), desc: str(o.desc), significance: str(o.significance) };
    })
    .filter(notNull);
  if (parsedTps.length) out.readingMap.turningPoints = parsedTps;

  const parsedChars = arr(data.characters)
    .map((item) => {
      const o = obj(item);
      if (!str(o.name)) return null;
      return {
        name: str(o.name),
        traits: str(o.traits),
        relation: str(o.relation),
        evidence: str(o.evidence) || undefined,
      };
    })
    .filter(notNull);
  if (parsedChars.length) out.readingMap.characters = parsedChars;

  const parsedRh = arr(data.rhetoric)
    .map((item) => {
      const o = obj(item);
      if (!str(o.device)) return null;
      return { device: str(o.device), example: str(o.example), effect: str(o.effect), detected: false };
    })
    .filter(notNull);
  if (parsedRh.length) out.readingMap.rhetoric = parsedRh;

  const parsedDims = arr(data.extensionDimensions)
    .map((item) => {
      const o = obj(item);
      if (!str(o.name)) return null;
      return { name: str(o.name), reason: str(o.reason), questions: strArray(o.questions, 4) };
    })
    .filter(notNull);
  if (parsedDims.length) out.extensionDimensions = parsedDims.slice(0, 4);

  const comp = obj(data.comparison);
  if (out.comparison && Array.isArray(comp.dimensions)) {
    const expected = out.comparison.works.length;
    const parsedMatrix = arr(comp.dimensions)
      .map((item) => {
        const d = obj(item);
        const cells = arr(d.cells);
        // 单元格数量必须与作品数一致，否则视为不合法（避免“一部作品的证据顶替另一部”）
        if (!str(d.dimension) || cells.length !== expected) return null;
        return {
          dimension: str(d.dimension),
          cells: cells.map((c) => {
            const cell = obj(c);
            return { note: str(cell.note), evidence: str(cell.evidence) || '模型生成，待核验' };
          }),
          insight: str(d.insight),
        };
      })
      .filter(notNull);
    if (parsedMatrix.length >= 3) {
      out.comparison = { ...out.comparison, dimensions: parsedMatrix };
    }
  }

  const dq = strArray(data.discussionQuestions, 8);
  if (dq.length) out.support.groupDiscussion = dq;

  const alt = strArray(data.alternativeReadings, 6);
  if (alt.length) out.alternativeReadings = alt;

  const unc = strArray(data.uncertainties, 10);
  if (unc.length) out.uncertainties = [...unc, ...out.uncertainties];

  out.meta.engine = 'deepseek';
  out.sources = [
    ...out.sources,
    {
      id: 'S-llm',
      label: 'DeepSeek 模型生成内容（受用户资料与原文约束）',
      kind: 'model',
      accessed: new Date().toISOString().slice(0, 10),
      verified: false,
      note: '模型输出，需人工核验',
    },
  ];
  return out;
}

export async function enhanceWithDeepSeek(cfg: LLMConfig, opts: GenerateOptions, draft: GuideResult): Promise<GuideResult> {
  if (!cfg.apiKey.trim()) throw new Error('未配置 DeepSeek API Key');
  const raw = await chat(cfg, buildPrompt(opts, draft));
  const json = extractJson(raw);
  return mergeLLM(draft, json);
}
