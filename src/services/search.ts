/**
 * 可选联网检索（Tavily / Serper）
 *
 * - API Key 由用户在界面配置，仅存 localStorage。
 * - 浏览器直连第三方检索服务可能被 CORS 拦截；一旦失败，界面会明确提示“未联网核验”，
 *   并自动回退到“用户资料 + 模型知识”的本地模式，绝不假装检索成功。
 * - 检索结果只作为“二手解读”候选，默认标记 verified=false（未逐条核读）。
 */

export type SearchProvider = 'tavily' | 'serper';

export interface SearchFinding {
  title: string;
  url: string;
  snippet: string;
  host: string;
}

const AUTHORITATIVE_HOSTS = [
  'edu',
  'edu.cn',
  'ac.cn',
  'gov',
  'gov.cn',
  'nlc.cn',
  'loc.gov',
  'cnki.net',
  'cambridge.org',
  'oup.com',
  'britannica.com',
  'gutenberg.org',
  'wikisource.org',
  'jstor.org',
  'bl.uk',
  'bnf.fr',
];

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** 权威度排序：学术/官方/出版机构优先，其余（含自媒体）靠后并保留以便教师判断 */
export function rankByAuthority(findings: SearchFinding[]): SearchFinding[] {
  const score = (f: SearchFinding): number => {
    const host = f.host;
    if (AUTHORITATIVE_HOSTS.some((h) => host.endsWith(h))) return 3;
    if (/\.(org|net)$/.test(host)) return 2;
    return 1;
  };
  return [...findings].sort((a, b) => score(b) - score(a));
}

export function buildQueries(titles: string[], authors: string[]): string[] {
  const q: string[] = [];
  titles.forEach((t, i) => {
    if (!t.trim()) return;
    const a = authors[i]?.trim();
    q.push(`${t} ${a ?? ''} 创作背景 主题 学术研究`.trim());
    q.push(`${t} ${a ?? ''} 版本 教材 解读`.trim());
  });
  return q.slice(0, 3);
}

export async function runTavily(apiKey: string, query: string): Promise<SearchFinding[]> {
  const res = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: apiKey, query, max_results: 5, search_depth: 'basic', include_answer: false }),
  });
  if (!res.ok) throw new Error(`Tavily HTTP ${res.status}`);
  const data = await res.json();
  const results = Array.isArray(data?.results) ? data.results : [];
  return results.map((r: Record<string, unknown>) => {
    const url = String(r.url ?? '');
    return {
      title: String(r.title ?? url),
      url,
      snippet: String(r.content ?? '').slice(0, 300),
      host: hostOf(url),
    };
  });
}

export async function runSerper(apiKey: string, query: string): Promise<SearchFinding[]> {
  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': apiKey },
    body: JSON.stringify({ q: query, num: 5, hl: 'zh-cn' }),
  });
  if (!res.ok) throw new Error(`Serper HTTP ${res.status}`);
  const data = await res.json();
  const results = Array.isArray(data?.organic) ? data.organic : [];
  return results.map((r: Record<string, unknown>) => {
    const url = String(r.link ?? '');
    return {
      title: String(r.title ?? url),
      url,
      snippet: String(r.snippet ?? '').slice(0, 300),
      host: hostOf(url),
    };
  });
}

export async function runSearch(provider: SearchProvider, apiKey: string, queries: string[]): Promise<SearchFinding[]> {
  if (!apiKey.trim()) throw new Error('未配置检索 API Key');
  const all: SearchFinding[] = [];
  for (const q of queries) {
    const findings = provider === 'tavily' ? await runTavily(apiKey, q) : await runSerper(apiKey, q);
    findings.forEach((f) => {
      if (!all.some((x) => x.url === f.url)) all.push(f);
    });
  }
  return rankByAuthority(all).slice(0, 8);
}
