// Weight Watcher — main app
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#a78bfa",
  "corners": "rounded",
  "showGoal": true,
  "showSeconds": true
}/*EDITMODE-END*/;

function WeightWatcher() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const accent = t.accent;
  const radius = t.corners === 'sharp' ? 12 : t.corners === 'soft' ? 18 : 26;

  // live clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const clock = fmtClock(now);

  // app state (imperial)
  const [weight, setWeight] = useState(185);     // lb
  const [heightIn, setHeightIn] = useState(70);  // inches (5'10")
  const [goal, setGoal] = useState(165);         // lb
  const startWeight = 198;                        // reference for progress

  const bmi = bmiOf(weight, heightIn);
  const band = bandFor(bmi);
  const range = healthyRange(heightIn);
  const ideal = idealHeight(weight);

  const toGo = Math.max(0, weight - goal);
  const progress = Math.max(0, Math.min(1, (startWeight - weight) / (startWeight - goal)));

  const S = window;

  return (
    <div style={{ minHeight: '100%', background: '#0b0c11', color: S.WW_TXT,
      fontFamily: '"Manrope", system-ui, sans-serif', paddingBottom: 40 }}>

      {/* ── live header ── */}
      <div style={{ padding: '64px 20px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 14, color: S.WW_MUT, fontWeight: 600 }}>{greeting(now)}, Alex</div>
            <div style={{ fontSize: 15, color: S.WW_FAINT, marginTop: 3, fontWeight: 500 }}>{fmtDate(now)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: '"Space Grotesk", system-ui', fontSize: 30, fontWeight: 600,
              lineHeight: 1, letterSpacing: 0.5, display: 'flex', alignItems: 'baseline', justifyContent: 'flex-end', gap: 4 }}>
              <span>{clock.hm}</span>
              {t.showSeconds && <span style={{ fontSize: 16, color: accent, fontWeight: 600, width: 22, display: 'inline-block', textAlign: 'left' }}>{clock.sec}</span>}
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: S.WW_FAINT, letterSpacing: 1.5, marginTop: 4 }}>{clock.ap}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>

        {/* ── weight input (ruler) ── */}
        <Card radius={radius}>
          <Label>Your weight</Label>
          <div style={{ textAlign: 'center', marginBottom: 14 }}>
            <span style={{ fontFamily: '"Space Grotesk", system-ui', fontSize: 64, fontWeight: 600,
              letterSpacing: -1, lineHeight: 1 }}>{weight}</span>
            <span style={{ fontSize: 22, fontWeight: 600, color: S.WW_MUT, marginLeft: 8 }}>lb</span>
          </div>
          <Ruler value={weight} min={80} max={320} accent={accent} onChange={setWeight} />
        </Card>

        {/* ── height input ── */}
        <Card radius={radius}>
          <Label>Your height</Label>
          <Stepper value={heightIn} min={48} max={84} accent={accent}
            onChange={setHeightIn} fmt={inchesToFtIn} />
        </Card>

        {/* ── BMI result ── */}
        <Card radius={radius} style={{ paddingBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
            <div>
              <Label>Body Mass Index</Label>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                <span style={{ fontFamily: '"Space Grotesk", system-ui', fontSize: 52, fontWeight: 700,
                  lineHeight: 1, letterSpacing: -1 }}>{bmi.toFixed(1)}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
              borderRadius: 999, background: band.color + '22', border: `1px solid ${band.color}55`, marginTop: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: band.color }} />
              <span style={{ fontSize: 13.5, fontWeight: 700, color: band.color }}>{band.key}</span>
            </div>
          </div>
          <BMIScale bmi={bmi} accent={accent} />
        </Card>

        {/* ── standard height + healthy range ── */}
        <div style={{ display: 'flex', gap: 14 }}>
          <Card radius={radius} style={{ flex: 1, padding: 18 }}>
            <Label>Healthy range</Label>
            <div style={{ fontFamily: '"Space Grotesk", system-ui', fontSize: 23, fontWeight: 600, lineHeight: 1.1 }}>
              {Math.round(range.lo)}–{Math.round(range.hi)}
            </div>
            <div style={{ fontSize: 12, color: S.WW_FAINT, marginTop: 6 }}>lb for {inchesToFtIn(heightIn)}</div>
          </Card>
          <Card radius={radius} style={{ flex: 1, padding: 18 }}>
            <Label>Standard height</Label>
            <div style={{ fontFamily: '"Space Grotesk", system-ui', fontSize: 23, fontWeight: 600, lineHeight: 1.1, color: accent }}>
              {inchesToFtIn(ideal)}
            </div>
            <div style={{ fontSize: 12, color: S.WW_FAINT, marginTop: 6 }}>ideal for {weight} lb</div>
          </Card>
        </div>

        {/* ── goal tracking ── */}
        {t.showGoal && (
          <Card radius={radius} style={{ paddingBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Label>Goal weight</Label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button onClick={() => setGoal(g => Math.max(90, g - 1))} style={goalBtn}>−</button>
                <span style={{ fontFamily: '"Space Grotesk", system-ui', fontSize: 19, fontWeight: 600, width: 56, textAlign: 'center' }}>{goal} lb</span>
                <button onClick={() => setGoal(g => Math.min(weight, g + 1))} style={goalBtn}>+</button>
              </div>
            </div>

            {/* progress track */}
            <div style={{ position: 'relative', height: 10, borderRadius: 6, background: '#0b0c11',
              border: `1px solid ${S.WW_HAIR}`, overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, width: `${progress * 100}%`,
                background: `linear-gradient(90deg, ${accent}, ${accent}cc)`, borderRadius: 6,
                transition: 'width .35s ease' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <Stat label="Start" value={`${startWeight}`} sub="lb" />
              <Stat label="Current" value={`${weight}`} sub="lb" color={accent} />
              <Stat label="To go" value={toGo === 0 ? '🎯' : `${toGo}`} sub={toGo === 0 ? 'reached' : 'lb left'} />
            </div>
          </Card>
        )}

        <div style={{ textAlign: 'center', fontSize: 11, color: S.WW_FAINT, marginTop: 2 }}>
          BMI is a general guide and not a diagnosis.
        </div>
      </div>

      <TweaksPanel>
        <TweakSection label="Appearance" />
        <TweakColor label="Accent" value={t.accent}
          options={['#a78bfa', '#34d399', '#60a5fa', '#fb7185', '#f59e0b']}
          onChange={(v) => setTweak('accent', v)} />
        <TweakRadio label="Corners" value={t.corners}
          options={['rounded', 'soft', 'sharp']}
          onChange={(v) => setTweak('corners', v)} />
        <TweakSection label="Content" />
        <TweakToggle label="Goal tracking" value={t.showGoal}
          onChange={(v) => setTweak('showGoal', v)} />
        <TweakToggle label="Live seconds" value={t.showSeconds}
          onChange={(v) => setTweak('showSeconds', v)} />
      </TweaksPanel>
    </div>
  );
}

const goalBtn = {
  width: 32, height: 32, borderRadius: 10, border: `1px solid ${window.WW_HAIR}`,
  background: window.WW_SURFACE2, color: window.WW_TXT, fontSize: 18, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
};

function Root() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <IOSDevice dark time={fmtStatus(now)}>
      <WeightWatcher />
    </IOSDevice>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
