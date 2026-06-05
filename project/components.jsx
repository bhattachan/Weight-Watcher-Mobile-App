// Weight Watcher — UI components
const { useState, useEffect, useRef, useCallback, useMemo } = React;

const SURFACE = '#15161d';
const SURFACE_2 = '#1d1f29';
const HAIR = 'rgba(255,255,255,0.07)';
const TXT = '#f4f4f7';
const MUT = 'rgba(244,244,247,0.52)';
const FAINT = 'rgba(244,244,247,0.32)';

function Card({ children, radius = 26, style = {} }) {
  return (
    <div style={{
      background: SURFACE, borderRadius: radius, border: `1px solid ${HAIR}`,
      padding: 18, ...style,
    }}>{children}</div>
  );
}

function Label({ children, accent }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 700, letterSpacing: 1.4, textTransform: 'uppercase',
      color: FAINT, marginBottom: 14,
    }}>{children}</div>
  );
}

// ── Horizontal ruler picker ──────────────────────────────
function Ruler({ value, min, max, ppu = 11, accent, onChange }) {
  const ref = useRef(null);
  const fromScroll = useRef(false);
  const rafId = useRef(null);

  // external value -> scroll position (skip if change came from scrolling)
  useEffect(() => {
    if (fromScroll.current) { fromScroll.current = false; return; }
    const el = ref.current; if (!el) return;
    el.scrollLeft = (value - min) * ppu;
  }, [value, min, ppu]);

  const onScroll = useCallback(() => {
    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      const el = ref.current; if (!el) return;
      const v = Math.round(el.scrollLeft / ppu) + min;
      const c = Math.max(min, Math.min(max, v));
      if (c !== value) { fromScroll.current = true; onChange(c); }
    });
  }, [min, max, ppu, value, onChange]);

  const ticks = [];
  for (let i = min; i <= max; i++) {
    const major = i % 10 === 0;
    const mid = i % 5 === 0;
    ticks.push(
      <div key={i} style={{ width: ppu, flexShrink: 0, scrollSnapAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ width: 2, borderRadius: 2,
          height: major ? 30 : mid ? 20 : 13,
          background: major ? 'rgba(255,255,255,0.5)' : mid ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.14)' }} />
        {major && <div style={{ fontSize: 11, fontWeight: 600, color: FAINT, marginTop: 7,
          fontFamily: '"Space Grotesk", system-ui' }}>{i}</div>}
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', height: 64 }}>
      <div ref={ref} onScroll={onScroll} className="ww-ruler" style={{
        position: 'absolute', inset: 0, overflowX: 'scroll', overflowY: 'hidden',
        scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch',
      }}>
        <div style={{ display: 'flex', padding: '0 50%' }}>{ticks}</div>
      </div>
      {/* center indicator */}
      <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
        width: 3, height: 36, borderRadius: 3, background: accent, pointerEvents: 'none',
        boxShadow: `0 0 14px ${accent}` }} />
      {/* fade edges */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 56, height: '100%',
        background: `linear-gradient(90deg, ${SURFACE}, transparent)`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, width: 56, height: '100%',
        background: `linear-gradient(270deg, ${SURFACE}, transparent)`, pointerEvents: 'none' }} />
    </div>
  );
}

// ── small +/- stepper ────────────────────────────────────
function Stepper({ value, onChange, min, max, accent, fmt }) {
  const btn = (label, fn) => (
    <button onClick={fn} style={{
      width: 38, height: 38, borderRadius: 12, border: `1px solid ${HAIR}`,
      background: SURFACE_2, color: TXT, fontSize: 20, fontWeight: 500,
      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
      lineHeight: 1, userSelect: 'none',
    }}>{label}</button>
  );
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {btn('−', () => onChange(Math.max(min, value - 1)))}
      <div style={{ flex: 1, textAlign: 'center', fontFamily: '"Space Grotesk", system-ui',
        fontSize: 22, fontWeight: 600, color: TXT, letterSpacing: 0.2 }}>{fmt(value)}</div>
      {btn('+', () => onChange(Math.min(max, value + 1)))}
    </div>
  );
}

// ── BMI scale bar with marker ────────────────────────────
function BMIScale({ bmi, accent }) {
  const LO = 15, HI = 40;
  const pct = Math.max(0, Math.min(1, (bmi - LO) / (HI - LO))) * 100;
  const seg = (b) => `${((Math.min(HI, b.max) - Math.max(LO, b.min)) / (HI - LO)) * 100}%`;
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ position: 'relative', height: 12, borderRadius: 6, overflow: 'hidden',
        display: 'flex' }}>
        {BMI_BANDS.map(b => (
          <div key={b.key} style={{ width: seg(b), background: b.color, opacity: 0.92 }} />
        ))}
      </div>
      <div style={{ position: 'relative', height: 0 }}>
        <div style={{ position: 'absolute', top: -15, left: `${pct}%`, transform: 'translateX(-50%)',
          width: 4, height: 18, borderRadius: 3, background: '#fff',
          boxShadow: '0 0 0 3px rgba(0,0,0,0.45), 0 2px 6px rgba(0,0,0,0.5)' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12,
        fontSize: 10.5, fontWeight: 600, color: FAINT }}>
        <span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span>
      </div>
    </div>
  );
}

// ── stat block ───────────────────────────────────────────
function Stat({ label, value, sub, color }) {
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11.5, fontWeight: 600, color: MUT, marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: '"Space Grotesk", system-ui', fontSize: 24, fontWeight: 600,
        color: color || TXT, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: FAINT, marginTop: 5 }}>{sub}</div>}
    </div>
  );
}

Object.assign(window, { Card, Label, Ruler, Stepper, BMIScale, Stat,
  WW_SURFACE: SURFACE, WW_SURFACE2: SURFACE_2, WW_HAIR: HAIR, WW_TXT: TXT, WW_MUT: MUT, WW_FAINT: FAINT });
