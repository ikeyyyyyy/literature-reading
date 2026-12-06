import type { ReactNode } from 'react';

export function Field({
  label,
  hint,
  children,
  tight,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  tight?: boolean;
}) {
  return (
    <label className={`field${tight ? ' field--tight' : ''}`}>
      <span className="field__label">
        {label}
        {hint ? <em className="field__hint">{hint}</em> : null}
      </span>
      {children}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`input ${props.className ?? ''}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`input input--area ${props.className ?? ''}`} />;
}

export function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select className="input input--select" value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = 'md',
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
}) {
  return (
    <div className={`segmented segmented--${size}`} role="group">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`segmented__btn${value === o.value ? ' is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Badge({ tone = 'blue', children }: { tone?: 'blue' | 'green' | 'amber' | 'gray'; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
