import { useRef, useState } from 'react';
import type { Mode, WorkInput } from '../types';
import { Field, TextArea, TextInput } from './Controls';
import { extractFile } from '../services/extract';

interface Props {
  work: WorkInput;
  index: number;
  mode: Mode;
  removable: boolean;
  onChange: (patch: Partial<WorkInput>) => void;
  onRemove: () => void;
}

export function WorkEditor({ work, index, mode, removable, onChange, onRemove }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'warn' | 'err'; text: string } | null>(null);
  const [drag, setDrag] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await extractFile(file);
      if (res.warning) setMsg({ tone: 'warn', text: res.warning });
      else setMsg({ tone: 'ok', text: `已解析 ${res.fileName}${res.pages ? `（${res.pages} 页）` : ''}，共 ${res.text.length} 字符。请核对下方文本后可手动修改。` });
      const patch: Partial<WorkInput> = { text: res.text };
      if (!work.title.trim()) patch.title = res.fileName.replace(/\.(pdf|docx|txt|md)$/i, '');
      onChange(patch);
    } catch (e) {
      setMsg({ tone: 'err', text: e instanceof Error ? e.message : '解析失败，请手动粘贴文本。' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="work-card">
      <div className="work-card__head">
        <span className="work-card__index">{index + 1}</span>
        <span className="work-card__title">
          {mode === 'compare' ? `比较对象 ${index + 1}` : '作品信息'}
        </span>
        {removable ? (
          <button type="button" className="link-btn link-btn--danger" onClick={onRemove}>
            移除
          </button>
        ) : null}
      </div>

      <div className="grid-2">
        <Field label="作品名" hint="必填">
          <TextInput
            value={work.title}
            placeholder="例如：The Great Gatsby"
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </Field>
        <Field label="作者">
          <TextInput
            value={work.author}
            placeholder="例如：F. Scott Fitzgerald"
            onChange={(e) => onChange({ author: e.target.value })}
          />
        </Field>
      </div>

      <div className="grid-2">
        <Field label={mode === 'whole' ? '篇章 / 节选（可空）' : '具体篇章 / 诗歌名'}>
          <TextInput
            value={work.piece}
            placeholder={mode === 'whole' ? '整部作品可留空' : '例如：全诗 / 第三节 / 第 4—6 段'}
            onChange={(e) => onChange({ piece: e.target.value })}
          />
        </Field>
        <Field label="体裁">
          <TextInput
            value={work.genre}
            placeholder="novel / short story / poem / drama…"
            onChange={(e) => onChange({ genre: e.target.value })}
          />
        </Field>
      </div>

      <Field label="时代 / 版本备注">
        <TextInput
          value={work.era}
          placeholder="例如：1925 / Penguin Modern Classics / 教材节选本"
          onChange={(e) => onChange({ era: e.target.value })}
        />
      </Field>

      <div
        className={`uploader${drag ? ' is-drag' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
      >
        <div className="uploader__text">
          <strong>上传原文片段</strong>
          <span>支持 PDF / DOCX / TXT，浏览器端解析，不上传到服务器</span>
        </div>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? '解析中…' : '选择文件'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt,.md,text/plain"
          hidden
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      {msg ? <p className={`inline-msg inline-msg--${msg.tone}`}>{msg.text}</p> : null}

      <Field label="原文 / 节选（可粘贴，也可解析后在此修改）" hint={`${work.text.length} 字符`}>
        <TextArea
          rows={5}
          value={work.text}
          placeholder="粘贴你有权使用的原文片段。没有原文也能生成，但修辞、节奏等细读结论会被标注为“待核验”。"
          onChange={(e) => onChange({ text: e.target.value })}
        />
      </Field>
      <p className="tiny-note">
        只上传你有权使用的材料。本工具不输出长段受版权保护的原文，引用一律为短引并标注位置。
      </p>
    </div>
  );
}
