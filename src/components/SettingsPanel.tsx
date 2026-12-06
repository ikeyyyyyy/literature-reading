import type { Depth, Lang, Level } from '../types';
import { Field, Segmented, Select, TextArea, TextInput } from './Controls';

export interface FormSettings {
  lang: Lang;
  level: Level;
  depth: Depth;
  goal: string;
  references: string;
  urls: string;
  llmKey: string;
  llmModel: string;
  useLLM: boolean;
  searchProvider: 'none' | 'tavily' | 'serper';
  searchKey: string;
}

export function SettingsPanel({
  settings,
  patch,
  onGenerate,
  busy,
  error,
  onExport,
  canExport,
  onDemo,
}: {
  settings: FormSettings;
  patch: (p: Partial<FormSettings>) => void;
  onGenerate: () => void;
  busy: boolean;
  error: string | null;
  onExport: () => void;
  canExport: boolean;
  onDemo: () => void;
}) {
  const hasLLM = Boolean(settings.llmKey.trim());
  const hasSearch = settings.searchProvider !== 'none' && Boolean(settings.searchKey.trim());

  return (
    <div className="settings">
      <div className="panel-section">
        <h3 className="panel-section__title">参数设置</h3>
        <Field label="输出语言">
          <Segmented<Lang>
            value={settings.lang}
            onChange={(v) => patch({ lang: v })}
            options={[
              { value: 'zh', label: '中文' },
              { value: 'en', label: 'English' },
              { value: 'bilingual', label: '双语' },
            ]}
          />
        </Field>
        <Field label="学生水平">
          <Select
            value={settings.level}
            onChange={(v) => patch({ level: v as Level })}
            options={[
              { value: 'junior', label: '初中 / 基础学段' },
              { value: 'senior', label: '高中 / 进阶学段' },
              { value: 'undergrad', label: '本科 / 大学通识' },
              { value: 'teacher', label: '教师 / 教研（备课视角）' },
            ]}
          />
        </Field>
        <Field label="分析深度" hint="影响条目数量与任务难度">
          <Segmented<Depth>
            value={settings.depth}
            onChange={(v) => patch({ depth: v })}
            options={[
              { value: 'brief', label: '概览' },
              { value: 'standard', label: '标准' },
              { value: 'deep', label: '深入' },
            ]}
          />
        </Field>
        <Field label="阅读目标（可选）">
          <TextInput
            value={settings.goal}
            placeholder="例如：一课时读完，重点练“证据—结论”"
            onChange={(e) => patch({ goal: e.target.value })}
          />
        </Field>
      </div>

      <div className="panel-section">
        <h3 className="panel-section__title">
          参考资料 <span className="optional">可选</span>
        </h3>
        <Field label="粘贴书评 / 学术观点 / 备课笔记">
          <TextArea
            rows={4}
            value={settings.references}
            placeholder="把你信任的资料粘进来。系统会把它标为“二手解读”，并要求与原文互证。"
            onChange={(e) => patch({ references: e.target.value })}
          />
        </Field>
        <Field label="参考链接（每行一个 URL）">
          <TextArea
            rows={2}
            value={settings.urls}
            placeholder="https://…"
            onChange={(e) => patch({ urls: e.target.value })}
          />
        </Field>
      </div>

      <details className="panel-section panel-section--collapse">
        <summary>
          增强配置（DeepSeek / 检索）
          <span className={`status-dot ${hasLLM ? 'is-on' : ''}`} />
        </summary>
        <div className="collapse-body">
          <Field label="DeepSeek API Key" hint="仅存 localStorage">
            <TextInput
              type="password"
              value={settings.llmKey}
              placeholder="sk-…（留空则使用本地模板模式）"
              onChange={(e) => patch({ llmKey: e.target.value })}
              autoComplete="off"
            />
          </Field>
          <Field label="模型">
            <TextInput value={settings.llmModel} placeholder="deepseek-chat" onChange={(e) => patch({ llmModel: e.target.value })} />
          </Field>

          <Field label="联网检索">
            <Select
              value={settings.searchProvider}
              onChange={(v) => patch({ searchProvider: v as FormSettings['searchProvider'] })}
              options={[
                { value: 'none', label: '不启用（标注“未联网核验”）' },
                { value: 'tavily', label: 'Tavily' },
                { value: 'serper', label: 'Serper' },
              ]}
            />
          </Field>
          {settings.searchProvider !== 'none' ? (
            <Field label="检索 API Key" hint="仅存 localStorage">
              <TextInput
                type="password"
                value={settings.searchKey}
                placeholder="tvly-… / serper key"
                onChange={(e) => patch({ searchKey: e.target.value })}
                autoComplete="off"
              />
            </Field>
          ) : null}

          <p className="tiny-note tiny-note--warn">
            Key 只保存在本浏览器 localStorage，不会写入代码或上传；但浏览器端调用第三方 API 存在被 CORS 拦截的可能，失败时会自动回退并明确提示。
          </p>
        </div>
      </details>

      {error ? <p className="alert alert--error">{error}</p> : null}

      <div className="actions">
        <button type="button" className="btn btn--primary btn--block" onClick={onGenerate} disabled={busy}>
          {busy ? '正在生成…' : '生成阅读指南'}
        </button>
        <div className="actions__row">
          <button type="button" className="btn btn--ghost btn--sm" onClick={onDemo} disabled={busy}>
            载入示例体验
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onExport} disabled={!canExport}>
            导出 Markdown
          </button>
        </div>
      </div>
      <p className="tiny-note">
        {hasLLM ? '已检测到 DeepSeek Key：生成时将尝试增强，失败自动回退本地模板。' : '未配置 Key：使用本地模板模式，结果会明确标注“模板模式 / 未联网核验”。'}
        {hasSearch ? ' 检索已配置。' : ' 检索未配置：不会声称已联网。'}
      </p>
    </div>
  );
}
