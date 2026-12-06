import { useCallback, useMemo, useState } from 'react';
import type { GuideResult, Mode, SourceRef, WorkInput } from './types';
import { MODE_LABEL } from './types';
import { DEMO_PRESETS, SAMPLE_TEXTS } from './data/samples';
import { generateGuide } from './engine/localGenerator';
import { toMarkdown } from './engine/markdown';
import { enhanceWithDeepSeek, type LLMConfig } from './services/llm';
import { buildQueries, runSearch, type SearchFinding } from './services/search';
import { useLocalStorage } from './hooks/useLocalStorage';
import { WorkEditor } from './components/WorkEditor';
import { SettingsPanel, type FormSettings } from './components/SettingsPanel';
import { ResultPanel } from './components/ResultPanel';
import { EmptyArt, HeroArt, ModeGlyph } from './components/Illustrations';
import { Badge } from './components/Controls';

const today = () => new Date().toISOString().slice(0, 10);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `w-${Date.now()}-${Math.round(Math.random() * 1e6)}`);

const emptyWork = (): WorkInput => ({
  id: uid(),
  title: '',
  author: '',
  piece: '',
  genre: '',
  era: '',
  text: '',
  notes: '',
});

const MODE_HINT: Record<Mode, { title: string; desc: string; points: string[] }> = {
  whole: {
    title: '整部作品总体阅读',
    desc: '把一部长篇/整本集子读成一张地图：先看清骨架，再进入细节。',
    points: ['关键转折点', '时间顺序与叙事时间', '人物性格与关系网', '结构 · 主题 · 冲突 · 结局'],
  },
  close: {
    title: '具体篇章细读',
    desc: '一首诗、一个短篇、一段节选：把注意力压到句子这一层。',
    points: ['修辞与写作策略', '节奏与句长', '叙述视角与语气变化', '意象与结构安排'],
  },
  compare: {
    title: '比较阅读（2–3 部）',
    desc: '先各自成篇，再逐维对照，最后回到“可比性”本身。',
    points: ['九维比较矩阵', '每格独立取证', '跨文化可比性审查', '差异化的写作任务'],
  },
};

export default function App() {
  const [mode, setMode] = useState<Mode>('whole');
  const [works, setWorks] = useState<WorkInput[]>([emptyWork()]);
  const [result, setResult] = useState<GuideResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const [llmKey, setLlmKey] = useLocalStorage('lrg.deepseek.key', '');
  const [llmModel, setLlmModel] = useLocalStorage('lrg.deepseek.model', 'deepseek-chat');
  const [searchProvider, setSearchProvider] = useLocalStorage('lrg.search.provider', 'none');
  const [searchKey, setSearchKey] = useLocalStorage('lrg.search.key', '');

  const [settings, setSettings] = useState<FormSettings>({
    lang: 'zh',
    level: 'senior',
    depth: 'standard',
    goal: '',
    references: '',
    urls: '',
    llmKey: '',
    llmModel: 'deepseek-chat',
    useLLM: true,
    searchProvider: 'none',
    searchKey: '',
  });

  // 把 localStorage 中的 Key 与表单同步（表单是唯一数据源，避免两套状态）
  const effective: FormSettings = useMemo(
    () => ({
      ...settings,
      llmKey,
      llmModel,
      searchProvider: (searchProvider as FormSettings['searchProvider']) || 'none',
      searchKey,
    }),
    [settings, llmKey, llmModel, searchProvider, searchKey],
  );

  const patchSettings = useCallback(
    (p: Partial<FormSettings>) => {
      if (p.llmKey !== undefined) setLlmKey(p.llmKey);
      if (p.llmModel !== undefined) setLlmModel(p.llmModel);
      if (p.searchProvider !== undefined) setSearchProvider(p.searchProvider);
      if (p.searchKey !== undefined) setSearchKey(p.searchKey);
      setSettings((prev) => ({ ...prev, ...p }));
    },
    [setLlmKey, setLlmModel, setSearchProvider, setSearchKey],
  );

  const changeMode = (next: Mode) => {
    setMode(next);
    setWorks((prev) => {
      if (next === 'compare') {
        const base = prev.length >= 2 ? prev : [...prev, emptyWork()];
        return base.slice(0, 3);
      }
      return prev.slice(0, 1).length ? prev.slice(0, 1) : [emptyWork()];
    });
  };

  const updateWork = (index: number, patch: Partial<WorkInput>) => {
    setWorks((prev) => prev.map((w, i) => (i === index ? { ...w, ...patch } : w)));
  };

  const addWork = () => setWorks((prev) => (prev.length >= 3 ? prev : [...prev, emptyWork()]));
  const removeWork = (index: number) => setWorks((prev) => prev.filter((_, i) => i !== index));

  /* ---------------- 来源构建 ---------------- */
  const buildSources = (list: WorkInput[], s: FormSettings, findings: SearchFinding[]): SourceRef[] => {
    const out: SourceRef[] = [];
    let n = 1;
    list.forEach((w) => {
      if (w.text.trim().length > 20) {
        out.push({
          id: `S${n++}`,
          label: `《${w.title || '未命名'}》原文片段（用户提供，浏览器端解析）`,
          kind: 'primary',
          accessed: today(),
          verified: true,
          note: '仅用于生成短引与统计，不上传服务器',
        });
      }
    });
    if (s.references.trim()) {
      out.push({
        id: 'S-user-ref',
        label: '用户粘贴的参考资料 / 书评 / 学术观点',
        kind: 'secondary',
        accessed: today(),
        verified: false,
        note: '未逐条核读，需与原文互证',
      });
    }
    s.urls
      .split(/\s+/)
      .map((u) => u.trim())
      .filter((u) => /^https?:\/\//.test(u))
      .slice(0, 6)
      .forEach((u, i) => {
        out.push({
          id: `S-url-${i + 1}`,
          label: `用户提供的参考链接 ${i + 1}`,
          kind: 'secondary',
          url: u,
          accessed: today(),
          verified: false,
          note: '仅登记，未抓取内容',
        });
      });
    findings.forEach((f, i) => {
      out.push({
        id: `S-web-${i + 1}`,
        label: `${f.title}（${f.host}）`,
        kind: 'secondary',
        url: f.url,
        accessed: today(),
        verified: false,
        note: '检索命中，未逐条核读',
      });
    });
    out.push({
      id: 'S-model',
      label: '内置教学档案 + 模型内置知识（用于背景与解读框架）',
      kind: 'model',
      accessed: today(),
      verified: false,
      note: '未经联网核验；不含页码与直接引文',
    });
    return out;
  };

  /* ---------------- 生成主流程 ---------------- */
  const runGenerate = async (params: { mode: Mode; works: WorkInput[]; settings: FormSettings }) => {
    const list = params.works.filter((w) => w.title.trim() || w.text.trim());
    if (!list.length) {
      setError('请至少填写一部作品的名称，或粘贴一段原文。');
      return;
    }
    if (params.mode === 'compare' && list.length < 2) {
      setError('比较阅读至少需要 2 部作品（最多 3 部）。');
      return;
    }
    setBusy(true);
    setError(null);
    setFlash(null);

    let findings: SearchFinding[] = [];
    let searchUsed = false;
    const extraNotices: string[] = [];
    const s = params.settings;

    if (s.searchProvider !== 'none' && s.searchKey.trim()) {
      try {
        const queries = buildQueries(list.map((w) => w.title), list.map((w) => w.author));
        findings = await runSearch(s.searchProvider, s.searchKey.trim(), queries);
        searchUsed = findings.length > 0;
        if (!searchUsed) extraNotices.push('检索已调用但未返回结果，本次结果按“未联网核验”处理。');
      } catch (e) {
        extraNotices.push(`检索失败（${e instanceof Error ? e.message : '未知错误'}），已回退为“未联网核验”，结果中不会声称已联网。`);
      }
    }

    const sources = buildSources(list, s, findings);
    const opts = {
      mode: params.mode,
      works: list,
      lang: s.lang,
      level: s.level,
      depth: s.depth,
      goal: s.goal,
      userReferences: s.references,
      userUrls: s.urls.split(/\s+/).filter((u) => /^https?:\/\//.test(u)),
      webFindings: findings.map((f) => ({ title: f.title, url: f.url, snippet: f.snippet })),
      sources,
      searchUsed,
      engine: 'local' as const,
      hasPrimaryText: list.some((w) => w.text.trim().length > 60),
    };

    let final = generateGuide(opts);

    if (s.llmKey.trim()) {
      const cfg: LLMConfig = { apiKey: s.llmKey.trim(), model: s.llmModel || 'deepseek-chat' };
      try {
        final = await enhanceWithDeepSeek(cfg, opts, final);
        final.notices = final.notices.filter((n) => !n.startsWith('本地模板模式'));
        final.notices.unshift(
          `DeepSeek 增强（${cfg.model}）：维度扩展、比较矩阵与讨论问题由模型在你的资料与原文证据基础上生成，仍需人工核验。`,
        );
        setFlash('已使用 DeepSeek 增强生成。');
      } catch (e) {
        const msg = e instanceof Error ? e.message : '未知错误';
        extraNotices.push(`DeepSeek 调用失败：${msg}。本次已自动回退到本地模板模式，结果不含模型增强内容。`);
        setFlash('DeepSeek 调用失败，已回退本地模板模式。');
      }
    }

    final.notices = [...extraNotices, ...final.notices];
    setResult(final);
    setBusy(false);
    requestAnimationFrame(() => {
      document.getElementById('result-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const onGenerate = () => void runGenerate({ mode, works, settings: effective });

  const runDemo = (presetId: string) => {
    const preset = DEMO_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const demoWorks: WorkInput[] = preset.works.map((w) => ({ ...w, id: uid() }));
    setMode(preset.mode);
    setWorks(demoWorks);
    setResult(null);
    void runGenerate({ mode: preset.mode, works: demoWorks, settings: effective });
  };

  /* ---------------- 导出 ---------------- */
  const exportMd = () => {
    if (!result) return;
    const md = toMarkdown(result);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.meta.titles.join('_') || 'reading-guide'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="26" height="26">
                <rect width="32" height="32" rx="9" fill="#1d4ed8" />
                <path d="M7 10h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H7z" fill="#5eead4" />
                <path d="M25 10h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z" fill="#a7f3d0" />
              </svg>
            </span>
            <div>
              <strong>Literature Reading &amp; Comparative Reading Guide</strong>
              <span>文学阅读与比较阅读指南</span>
            </div>
          </div>
          <nav className="topnav">
            <a href="#modes">三种模式</a>
            <a href="#workspace">开始生成</a>
            <a href="#about">说明与限制</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__text">
            <p className="eyebrow">
              <span className="eyebrow__dot" />
              面向语文 / 文学课堂 · 可核验 · 不编造
            </p>
            <h1>
              把“读一部作品”
              <br />
              拆成<span className="grad">可教、可查、可讨论</span>的步骤
            </h1>
            <p className="hero__lead">
              输入作品与片段，设置学生水平与分析深度，得到背景资料卡、阅读地图、比较矩阵、阅读任务与评价量规。
              三种模式：整部作品总体阅读、具体篇章细读、2–3 部作品比较阅读。
            </p>
            <div className="hero__cta">
              <button type="button" className="btn btn--primary" onClick={() => runDemo('demo-whole')} disabled={busy}>
                一键体验整部作品
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => runDemo('demo-close')} disabled={busy}>
                体验细读
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => runDemo('demo-compare')} disabled={busy}>
                体验比较阅读
              </button>
            </div>
            <p className="hero__meta">
              示例为三部公版英文小说（Gatsby / The Story of an Hour / The Yellow Wallpaper），中文解读 + 英文原文；
              英文文本按“词”统计句长与人称。无 API Key 亦可完整运行。
            </p>
          </div>
          <div className="hero__art">
            <HeroArt />
          </div>
        </section>

        <section id="modes" className="modes">
          {(['whole', 'close', 'compare'] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              className={`mode-card${mode === m ? ' is-active' : ''}`}
              onClick={() => changeMode(m)}
            >
              <span className="mode-card__glyph">
                <ModeGlyph mode={m} />
              </span>
              <span className="mode-card__body">
                <strong>{MODE_HINT[m].title}</strong>
                <span>{MODE_HINT[m].desc}</span>
                <em>{MODE_HINT[m].points.join(' · ')}</em>
              </span>
            </button>
          ))}
        </section>

        <section id="workspace" className="workspace">
          <aside className="panel">
            <div className="panel__head">
              <h2>{MODE_LABEL[mode]}</h2>
              <p>
                {mode === 'compare'
                  ? `已选 ${works.length} 部作品（2–3 部），每部独立取证。`
                  : mode === 'whole'
                    ? '整部作品的骨架：转折、时间、人物、结构。'
                    : '把注意力压到句子层：修辞、节奏、语气。'}
              </p>
            </div>

            <div className="panel__body">
              {works.map((w, i) => (
                <WorkEditor
                  key={w.id}
                  work={w}
                  index={i}
                  mode={mode}
                  removable={mode === 'compare' && works.length > 2}
                  onChange={(p) => updateWork(i, p)}
                  onRemove={() => removeWork(i)}
                />
              ))}

              {mode === 'compare' && works.length < 3 ? (
                <button type="button" className="btn btn--dashed btn--block" onClick={addWork}>
                  + 增加第 {works.length + 1} 部作品
                </button>
              ) : null}

              <details className="sample-box">
                <summary>载入公版英文原文（细读用）</summary>
                <div className="sample-box__body">
                  {SAMPLE_TEXTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => updateWork(0, { text: s.text, title: s.title })}
                    >
                      {s.label}
                    </button>
                  ))}
                  <p className="tiny-note">两篇均为公有领域文本；《The Story of an Hour》为本项目收录全文，可逐条核对统计与短引。</p>
                </div>
              </details>

              <SettingsPanel
                settings={effective}
                patch={patchSettings}
                onGenerate={onGenerate}
                busy={busy}
                error={error}
                onExport={exportMd}
                canExport={Boolean(result)}
                onDemo={() => runDemo(mode === 'whole' ? 'demo-whole' : mode === 'close' ? 'demo-close' : 'demo-compare')}
              />
            </div>
          </aside>

          <div className="results" id="result-top">
            {flash ? <p className="alert alert--ok">{flash}</p> : null}
            {busy ? (
              <div className="skeleton">
                <div className="skeleton__bar" />
                <div className="skeleton__card" />
                <div className="skeleton__card" />
                <p>正在生成：构建档案 → 抽取文本特征 → 组织阅读任务…</p>
              </div>
            ) : result ? (
              <ResultPanel result={result} />
            ) : (
              <div className="empty">
                <EmptyArt />
                <h3>左侧填写一部作品，或先点上面的示例按钮</h3>
                <ol className="empty__steps">
                  <li>选择模式：整部作品 / 具体篇章 / 比较阅读</li>
                  <li>填写作品名、作者与体裁；可上传 PDF·DOCX·TXT 原文片段</li>
                  <li>设置学生水平与深度，点击「生成阅读指南」</li>
                  <li>逐模块复制，或一键导出为 Markdown</li>
                </ol>
                <div className="empty__badges">
                  <Badge tone="blue">浏览器端解析</Badge>
                  <Badge tone="green">无 Key 可运行</Badge>
                  <Badge tone="amber">默认标注未联网核验</Badge>
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="about" className="about">
          <h2>设计假设与已知限制</h2>
          <div className="about__grid">
            <article>
              <h3>设计假设</h3>
              <ul>
                <li>用户使用「整部作品」模式时，本地无原文，因此背景与结构信息来自内置教学档案与模型知识，需核验。</li>
                <li>「细读」模式的价值在可复核：所有文本层结论都能回到句长、人称、意象频次等统计。</li>
                <li>本地模板模式的英文输出覆盖任务、问题与量规，作品专有内容保留中文源文本。</li>
              </ul>
            </article>
            <article>
              <h3>已知限制</h3>
              <ul>
                <li>内置档案仅收录 3 部公版英文小说，未收录作品只给框架，不编造情节；也可直接粘贴原文走统计路径。</li>
                <li>浏览器直连 Tavily / Serper / DeepSeek 可能被 CORS 拦截，失败会明确回退。</li>
                <li>扫描版 PDF 无文字层，需手动粘贴或用 OCR 预处理。</li>
                <li>统计式分析无法替代细读，量规与问题需教师二次调整。</li>
              </ul>
            </article>
            <article>
              <h3>隐私与版权</h3>
              <ul>
                <li>原文解析全部在浏览器本地完成，不上传到本项目服务器（项目本身无后端）。</li>
                <li>API Key 只存 localStorage；清除浏览器数据即删除。</li>
                <li>仅可上传你有权使用的材料；不输出长段受版权保护的原文。</li>
                <li>示例：Fitzgerald、Chopin、Gilman 均为公有领域英文小说；前两者仅用元信息与转述，《The Story of an Hour》收录公版全文以便复核统计与短引。</li>
              </ul>
            </article>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div>
          <strong>Literature Reading &amp; Comparative Reading Guide</strong>
          <span>MIT License · 静态单页应用，无后端、无追踪</span>
        </div>
        <div className="footer__links">
          <a href="https://github.com/" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <span>·</span>
          <span>生成内容需人工核验后使用</span>
        </div>
      </footer>
    </div>
  );
}
