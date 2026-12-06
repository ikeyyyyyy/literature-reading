import { useState, type ReactNode } from 'react';
import type { GuideResult } from '../types';
import { DEPTH_LABEL, LEVEL_LABEL, MODE_LABEL } from '../types';
import { moduleMarkdown, type ModuleKey } from '../engine/markdown';
import { Badge } from './Controls';

function CopyBtn({ text, label = '复制本模块' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      setDone(false);
      window.prompt('自动复制失败，请手动复制：', text.slice(0, 2000));
    }
  }
  return (
    <button type="button" className="copy-btn" onClick={copy} aria-label={label}>
      {done ? '已复制 ✓' : label}
    </button>
  );
}

function Module({
  id,
  no,
  title,
  subtitle,
  copyText,
  children,
}: {
  id: string;
  no: string;
  title: string;
  subtitle?: string;
  copyText: string;
  children: ReactNode;
}) {
  return (
    <section className="module" id={id}>
      <header className="module__head">
        <div>
          <span className="module__no">{no}</span>
          <h3 className="module__title">{title}</h3>
          {subtitle ? <p className="module__sub">{subtitle}</p> : null}
        </div>
        <CopyBtn text={copyText} />
      </header>
      <div className="module__body">{children}</div>
    </section>
  );
}

function KeyValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="kv">
      <span className="kv__k">{label}</span>
      <span className="kv__v">{value}</span>
    </div>
  );
}

export function ResultPanel({ result }: { result: GuideResult }) {
  const md = (k: ModuleKey) => moduleMarkdown(result, k);
  const { meta, readingMap } = result;

  return (
    <div className="result">
      <div className="result__bar">
        <div className="chips">
          <Badge tone="blue">{MODE_LABEL[meta.mode]}</Badge>
          <Badge tone="green">{LEVEL_LABEL[meta.level]}</Badge>
          <Badge tone="gray">{DEPTH_LABEL[meta.depth]}</Badge>
          <Badge tone={meta.engine === 'deepseek' ? 'green' : 'amber'}>
            {meta.engine === 'deepseek' ? 'DeepSeek 增强' : '本地模板模式'}
          </Badge>
          <Badge tone={meta.searchUsed ? 'green' : 'amber'}>{meta.searchUsed ? '已联网检索' : '未联网核验'}</Badge>
        </div>
        <span className="result__time">{new Date(meta.generatedAt).toLocaleString('zh-CN')}</span>
      </div>

      <div className="notices">
        {result.notices.map((n) => (
          <p key={n.slice(0, 24)} className="notice">
            <span className="notice__dot" />
            {n}
          </p>
        ))}
      </div>

      <Module id="m-archive" no="01" title="作品档案与背景资料卡" subtitle="区分原文事实 / 二手解读 / 模型推断" copyText={md('archive')}>
        {result.archive.map((a) => (
          <div key={a.work} className="sub-block">
            <h4 className="sub-title">{a.work}</h4>
            <div className="kv-list">
              {a.fields.map((f) => (
                <KeyValue
                  key={f.label}
                  label={f.label}
                  value={`${f.value}`}
                />
              ))}
            </div>
          </div>
        ))}
        <div className="legend">
          <span><i className="dot dot--primary" />原文事实</span>
          <span><i className="dot dot--secondary" />二手解读</span>
          <span><i className="dot dot--model" />模型推断 / 待核验</span>
        </div>
      </Module>

      <Module id="m-background" no="02" title="背景资料卡" subtitle="按“作品 · 主题”组织，附来源编号" copyText={md('background')}>
        <div className="card-grid">
          {result.background.map((b) => (
            <article key={b.title} className="info-card">
              <h4>{b.title}</h4>
              <p>{b.body}</p>
              <footer>
                <Badge tone={b.kind === 'primary' ? 'blue' : b.kind === 'secondary' ? 'green' : 'amber'}>
                  {b.kind === 'primary' ? '原文事实' : b.kind === 'secondary' ? '二手解读' : '模型推断'}
                </Badge>
                {b.sourceId ? <span className="src-id">来源 {b.sourceId}</span> : null}
              </footer>
            </article>
          ))}
        </div>
      </Module>

      <Module
        id="m-map"
        no="03"
        title={readingMap.kind === 'whole' ? '阅读地图 · 整部作品' : '阅读地图 · 细读'}
        subtitle="时间线 / 转折点 / 人物 / 结构 / 修辞 / 节奏"
        copyText={md('map')}
      >
        <p className="lead">{readingMap.headline}</p>

        {readingMap.timeline?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">时间线与叙事顺序</h4>
            <div className="timeline">
              {readingMap.timeline.map((t) => (
                <div key={t.order + t.label} className="timeline__item">
                  <span className="timeline__dot" />
                  <div>
                    <strong>{t.label}</strong>
                    <em>{t.order} · {t.narrative}</em>
                    <p>{t.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {readingMap.turningPoints?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">关键转折</h4>
            <div className="card-grid">
              {readingMap.turningPoints.map((t) => (
                <article key={t.label} className="info-card info-card--accent">
                  <h4>{t.label}</h4>
                  <p>{t.desc}</p>
                  <p className="info-card__note">作用：{t.significance}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {readingMap.characters?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">人物性格与关系</h4>
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>人物</th>
                    <th>性格</th>
                    <th>关系 / 位置</th>
                    <th>证据</th>
                  </tr>
                </thead>
                <tbody>
                  {readingMap.characters.map((c) => (
                    <tr key={c.name}>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.traits}</td>
                      <td>{c.relation}</td>
                      <td className="muted">{c.evidence ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {readingMap.structure?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">结构</h4>
            <div className="bars">
              {readingMap.structure.map((s) => (
                <div key={s.label} className="bar">
                  <div className="bar__head">
                    <strong>{s.label}</strong>
                    <span>{s.share}</span>
                  </div>
                  <p>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {readingMap.rhetoric?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">修辞与写作策略</h4>
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>手法</th>
                    <th>证据</th>
                    <th>效果（机制）</th>
                  </tr>
                </thead>
                <tbody>
                  {readingMap.rhetoric.map((r) => (
                    <tr key={r.device}>
                      <td>
                        <strong>{r.device}</strong>
                        <span className="tag-mini">{r.detected ? '程序实测' : '档案转述'}</span>
                      </td>
                      <td>{r.example}</td>
                      <td>{r.effect}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {readingMap.strategies?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">写作策略</h4>
            <ul className="bullets">
              {readingMap.strategies.map((s) => (
                <li key={s.label}>
                  <strong>{s.label}</strong>：{s.desc}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {readingMap.imagery?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">意象密度</h4>
            <div className="imagery">
              {readingMap.imagery.map((i) => (
                <div key={i.image} className="imagery__item">
                  <span className="imagery__word">{i.image}</span>
                  <span className="imagery__count">×{i.occurrences}</span>
                  <p>{i.reading}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="sub-block">
          <h4 className="sub-title">视角、语气与节奏</h4>
          <div className="kv-list">
            {readingMap.voice ? <KeyValue label="叙述视角" value={readingMap.voice} /> : null}
            {readingMap.tone ? <KeyValue label="语气变化" value={readingMap.tone} /> : null}
            {readingMap.rhythmNote ? <KeyValue label="节奏" value={readingMap.rhythmNote} /> : null}
            {readingMap.conflict ? <KeyValue label="核心冲突" value={readingMap.conflict} /> : null}
            {readingMap.ending ? <KeyValue label="结局" value={readingMap.ending} /> : null}
          </div>
        </div>

        {readingMap.themes?.length ? (
          <div className="sub-block">
            <h4 className="sub-title">主题</h4>
            <ul className="bullets">
              {readingMap.themes.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {readingMap.stats ? (
          <details className="stats">
            <summary>文本统计（程序实测，可复核）</summary>
            <div className="kv-list">
              <KeyValue
                label={readingMap.stats.language === 'en' ? '词数 / 句数' : '字数 / 句数'}
                value={`${
                  readingMap.stats.language === 'en' ? readingMap.stats.wordCount : readingMap.stats.charCount
                } ${readingMap.stats.unit} / ${readingMap.stats.sentenceCount} 句`}
              />
              <KeyValue
                label="平均句长"
                value={`${readingMap.stats.avgSentenceLength} ${readingMap.stats.unit}（最长 ${readingMap.stats.longestSentence} ${readingMap.stats.unit}）`}
              />
              <KeyValue
                label="长/短句占比"
                value={`长句 ${Math.round(readingMap.stats.longSentenceRatio * 100)}% · 短句 ${Math.round(readingMap.stats.shortSentenceRatio * 100)}%`}
              />
              <KeyValue label="问句 / 感叹" value={`${readingMap.stats.questionCount} / ${readingMap.stats.exclamationCount}`} />
              <KeyValue
                label="人称代词"
                value={
                  readingMap.stats.language === 'en'
                    ? `I/we ${readingMap.stats.person.first} · you ${readingMap.stats.person.second} · he/she/they ${readingMap.stats.person.third}`
                    : `我 ${readingMap.stats.person.first} · 你 ${readingMap.stats.person.second} · 他/她 ${readingMap.stats.person.third}`
                }
              />
              <KeyValue
                label="复沓短语"
                value={
                  readingMap.stats.repeatedPhrases.length
                    ? readingMap.stats.repeatedPhrases.map((p) => `“${p.phrase}”×${p.count}`).join('；')
                    : '未检出明显复沓'
                }
              />
            </div>
          </details>
        ) : null}
      </Module>

      {result.comparison ? (
        <Module id="m-matrix" no="04" title="比较阅读矩阵" subtitle="每格独立取证，缺口不代填" copyText={md('matrix')}>
          <div className="table-wrap">
            <table className="tbl tbl--matrix">
              <thead>
                <tr>
                  <th className="sticky-col">维度</th>
                  {result.comparison.works.map((w) => (
                    <th key={w}>{w}</th>
                  ))}
                  <th>课堂切入口</th>
                </tr>
              </thead>
              <tbody>
                {result.comparison.dimensions.map((d) => (
                  <tr key={d.dimension}>
                    <th className="sticky-col">{d.dimension}</th>
                    {d.cells.map((c, i) => (
                      <td key={`${d.dimension}-${i}`}>
                        <p>{c.note}</p>
                        <span className="evidence">证据：{c.evidence}</span>
                      </td>
                    ))}
                    <td className="muted">{d.insight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="tiny-note">{result.comparison.balanceNote}</p>
        </Module>
      ) : null}

      <Module id="m-dimensions" no={result.comparison ? '05' : '04'} title="自动补充的分析维度" subtitle="依体裁、时代、文化语境生成，并说明理由" copyText={md('dimensions')}>
        <div className="card-grid">
          {result.extensionDimensions.map((d) => (
            <article key={d.name} className="info-card">
              <h4>{d.name}</h4>
              <p className="info-card__note">{d.reason}</p>
              <ul className="bullets bullets--tight">
                {d.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Module>

      <Module id="m-support" no={result.comparison ? '06' : '05'} title="阅读支持" subtitle="读前 / 读中 / 读后 · 课堂任务 · 讨论 · 写作 · 差异化" copyText={md('support')}>
        <div className="support-grid">
          <div>
            <h4 className="sub-title">读前</h4>
            <ul className="bullets">{result.support.before.map((q) => <li key={q}>{q}</li>)}</ul>
            <h4 className="sub-title">读中</h4>
            <ul className="bullets">{result.support.whileReading.map((q) => <li key={q}>{q}</li>)}</ul>
            <h4 className="sub-title">读后</h4>
            <ul className="bullets">{result.support.after.map((q) => <li key={q}>{q}</li>)}</ul>
          </div>
          <div>
            <h4 className="sub-title">课堂任务</h4>
            <ul className="bullets">{result.support.classroomTasks.map((q) => <li key={q}>{q}</li>)}</ul>
            <h4 className="sub-title">小组讨论</h4>
            <ul className="bullets">{result.support.groupDiscussion.map((q) => <li key={q}>{q}</li>)}</ul>
            <h4 className="sub-title">写作提示</h4>
            <ul className="bullets">{result.support.writingPrompts.map((q) => <li key={q}>{q}</li>)}</ul>
          </div>
        </div>
        <div className="sub-block">
          <h4 className="sub-title">差异化建议</h4>
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>对象</th><th>建议</th></tr>
              </thead>
              <tbody>
                {result.support.differentiation.map((d) => (
                  <tr key={d.level}>
                    <td><strong>{d.level}</strong></td>
                    <td>{d.suggestion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Module>

      <Module id="m-rubric" no={result.comparison ? '07' : '06'} title="评价量规" subtitle="理解 · 证据 · 分析 · 批判性思考" copyText={md('rubric')}>
        <div className="table-wrap">
          <table className="tbl tbl--rubric">
            <thead>
              <tr>
                <th>维度</th>
                <th>初学</th>
                <th>发展中</th>
                <th>熟练</th>
                <th>示范</th>
              </tr>
            </thead>
            <tbody>
              {result.rubric.map((r) => (
                <tr key={r.criterion}>
                  <th>{r.criterion}</th>
                  <td>{r.novice}</td>
                  <td>{r.developing}</td>
                  <td>{r.proficient}</td>
                  <td>{r.exemplary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Module>

      <Module id="m-sources" no={result.comparison ? '08' : '07'} title="来源与不确定性" subtitle="来源编号 · 访问日期 · 待核验项 · 替代解读" copyText={md('sources')}>
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>编号</th>
                <th>来源</th>
                <th>类别</th>
                <th>链接</th>
                <th>访问日期</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {result.sources.map((s) => (
                <tr key={s.id}>
                  <td className="mono">{s.id}</td>
                  <td>{s.label}{s.note ? <span className="src-note">{s.note}</span> : null}</td>
                  <td>{s.kind === 'primary' ? '原文事实' : s.kind === 'secondary' ? '二手解读' : '模型推断'}</td>
                  <td>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">链接</a> : '—'}</td>
                  <td className="mono">{s.accessed}</td>
                  <td>{s.verified ? <Badge tone="green">已核验</Badge> : <Badge tone="amber">待核验</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sub-block">
          <h4 className="sub-title">待核验项</h4>
          <ul className="bullets bullets--warn">{result.uncertainties.map((u) => <li key={u}>{u}</li>)}</ul>
        </div>
        <div className="sub-block">
          <h4 className="sub-title">替代解读</h4>
          <ul className="bullets">{result.alternativeReadings.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      </Module>
    </div>
  );
}
