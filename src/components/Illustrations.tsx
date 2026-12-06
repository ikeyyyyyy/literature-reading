/**
 * 内联 SVG 插画（无外部图片依赖，无版权风险，随主题色调整）
 */

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 440 320" role="img" aria-label="摊开的书、叶片与候鸟的插画">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="55%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#d1fae5" />
        </linearGradient>
        <linearGradient id="pageLeft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eff6ff" />
        </linearGradient>
        <linearGradient id="pageRight" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ecfdf5" />
        </linearGradient>
        <linearGradient id="coverGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="440" height="320" rx="28" fill="url(#skyGrad)" />
      <circle cx="352" cy="72" r="34" fill="#a7f3d0" opacity="0.75" />
      <circle cx="352" cy="72" r="20" fill="#34d399" opacity="0.55" />

      {/* 远山 / 地平线 */}
      <path d="M0 214c58-26 98-8 142 6 44 14 96 6 148-14 50-20 100-14 150 8v106H0z" fill="#bfdbfe" opacity="0.5" />

      {/* 候鸟 */}
      <g stroke="#0f766e" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.75">
        <path d="M286 108c6-6 11-6 16 0" />
        <path d="M302 108c6-6 11-6 16 0" />
        <path d="M308 140c5-5 9-5 13 0" />
        <path d="M321 140c5-5 9-5 13 0" />
      </g>

      {/* 书 */}
      <g>
        <path d="M92 196l128-24v96l-128 26z" fill="url(#coverGrad)" opacity="0.22" />
        <path d="M348 196l-128-24v96l128 26z" fill="url(#coverGrad)" opacity="0.18" />

        <path d="M100 186c40-14 84-16 120-6v94c-36-10-80-8-120 6z" fill="url(#pageLeft)" stroke="#93c5fd" strokeWidth="1.4" />
        <path d="M340 186c-40-14-84-16-120-6v94c36-10 80-8 120 6z" fill="url(#pageRight)" stroke="#6ee7b7" strokeWidth="1.4" />

        <g stroke="#93c5fd" strokeWidth="2.2" strokeLinecap="round" opacity="0.9">
          <path d="M120 208h78" />
          <path d="M120 222h66" />
          <path d="M120 236h74" />
          <path d="M120 250h48" />
        </g>
        <g stroke="#6ee7b7" strokeWidth="2.2" strokeLinecap="round" opacity="0.95">
          <path d="M242 208h78" />
          <path d="M242 222h56" />
          <path d="M242 236h70" />
          <path d="M242 250h38" />
        </g>

        <path d="M220 180v94" stroke="#1e3a8a" strokeWidth="2.6" opacity="0.35" />
      </g>

      {/* 叶片 */}
      <g opacity="0.95">
        <path d="M330 236c22-4 34 6 34 22-20 4-32-6-34-22z" fill="#34d399" opacity="0.9" />
        <path d="M364 236c-6 8-12 14-22 18" stroke="#047857" strokeWidth="1.6" fill="none" />
        <path d="M62 244c-16-2-26-12-24-26 16 0 26 10 24 26z" fill="#60a5fa" opacity="0.85" />
      </g>

      {/* 放大镜（细读） */}
      <g transform="translate(322 160)">
        <circle cx="0" cy="0" r="20" fill="#ffffff" opacity="0.75" stroke="#1d4ed8" strokeWidth="2.4" />
        <path d="M14 14l16 16" stroke="#1d4ed8" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M-8 -4c3-4 8-5 12-3" stroke="#10b981" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function EmptyArt() {
  return (
    <svg viewBox="0 0 300 210" role="img" aria-label="等待生成的空状态插画" className="empty-art">
      <rect x="0" y="0" width="300" height="210" rx="20" fill="#f0f9ff" />
      <rect x="52" y="44" width="196" height="122" rx="12" fill="#ffffff" stroke="#bfdbfe" strokeWidth="1.6" />
      <path d="M68 70h96" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 88h140" stroke="#dbeafe" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 104h124" stroke="#dbeafe" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 120h84" stroke="#dbeafe" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 140h60" stroke="#a7f3d0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="222" cy="146" r="26" fill="#ecfdf5" stroke="#34d399" strokeWidth="2" />
      <path d="M212 146l7 8 14-17" stroke="#059669" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ModeGlyph({ mode }: { mode: 'whole' | 'close' | 'compare' }) {
  if (mode === 'whole') {
    return (
      <svg viewBox="0 0 32 32" className="glyph" aria-hidden="true">
        <rect x="4" y="5" width="24" height="22" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M10 11h12M10 16h12M10 21h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="24" cy="23" r="1.6" fill="currentColor" />
      </svg>
    );
  }
  if (mode === 'close') {
    return (
      <svg viewBox="0 0 32 32" className="glyph" aria-hidden="true">
        <path d="M8 6h13l4 4v16H8z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M13 14h8M13 19h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="21" cy="21" r="5" fill="#fff" stroke="currentColor" strokeWidth="1.8" />
        <path d="M25 25l3.5 3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="glyph" aria-hidden="true">
      <path d="M6 7h8v18H6zM18 7h8v18h-8z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 4v24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 12h6M20 20h-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
