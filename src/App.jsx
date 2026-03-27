import { useState } from "react";

// ---- ADMIXTURE DATA ----
const MINERAL_ADMIXTURES = {
  none:       { label: "None",                   min: 0,   max: 0,   note: "" },
  flyash:     { label: "Fly Ash (Class F/C)",    min: 15,  max: 35,  note: "Improves workability & long-term strength. IS 3812." },
  ggbs:       { label: "GGBS",                   min: 25,  max: 70,  note: "High durability, low heat of hydration. IS 12089." },
  silica:     { label: "Silica Fume",            min: 5,   max: 15,  note: "Ultra-high strength & impermeability. IS 15388." },
  metakaolin: { label: "Metakaolin",             min: 5,   max: 20,  note: "Improves strength & reduces permeability." },
  rice_husk:  { label: "Rice Husk Ash (RHA)",    min: 5,   max: 20,  note: "Pozzolanic activity, sustainable substitute." },
};

const CHEMICAL_ADMIXTURES = {
  none:       { label: "None",                         min: 0,    max: 0,    note: "" },
  plasticizer:{ label: "Plasticizer (Normal)",         min: 0.1,  max: 0.5,  note: "Water reduction 5–10%. ASTM C494 Type A." },
  sp:         { label: "Superplasticizer (HRWR)",      min: 0.5,  max: 2.0,  note: "Water reduction up to 30%. IS 9103 Type F/G." },
  retarder:   { label: "Retarder",                     min: 0.1,  max: 0.5,  note: "Delays setting — useful in hot weather. Type B." },
  accelerator:{ label: "Accelerator",                  min: 0.5,  max: 2.0,  note: "Fast setting, early strength gain. Type C/E." },
  air:        { label: "Air-Entraining Agent",         min: 0.05, max: 0.5,  note: "Freeze-thaw resistance. IS 9103 Type S." },
  viscosity:  { label: "Viscosity Modifying Agent",   min: 0.1,  max: 0.5,  note: "SCC mixes — reduces segregation." },
};

const API_BASE = "https://concrete-backend-uvst.onrender.com";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0d0f10;
    --surface: #161a1d;
    --surface2: #1e2428;
    --border: #2a3038;
    --accent: #e8a020;
    --accent2: #3dd6f5;
    --danger: #f04a4a;
    --success: #3ddc84;
    --warn: #f5c842;
    --text: #e8eaed;
    --muted: #7a8490;
    --font-display: 'Bebas Neue', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --font-mono: 'DM Mono', monospace;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); }

  .app {
    min-height: 100vh;
    background: var(--bg);
    background-image:
      radial-gradient(ellipse 80% 40% at 50% -10%, rgba(232,160,32,0.08) 0%, transparent 60%),
      repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(42,48,56,0.4) 40px),
      repeating-linear-gradient(90deg, transparent, transparent 39px, rgba(42,48,56,0.4) 40px);
  }

  /* HEADER */
  .header {
    padding: 24px 48px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(13,15,16,0.85);
    backdrop-filter: blur(12px);
    position: sticky; top: 0; z-index: 100;
  }
  .logo { display: flex; align-items: center; gap: 14px; }
  .logo-icon {
    width: 40px; height: 40px;
    background: var(--accent);
    clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .logo-text { font-family: var(--font-display); font-size: 28px; letter-spacing: 2px; color: var(--text); }
  .logo-sub { font-size: 11px; color: var(--muted); letter-spacing: 3px; text-transform: uppercase; margin-top: -4px; }

  .tab-bar { display: flex; gap: 4px; }
  .tab-btn {
    padding: 8px 20px;
    background: transparent;
    border: 1px solid transparent;
    color: var(--muted);
    font-family: var(--font-body);
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 1px;
    text-transform: uppercase;
    cursor: pointer;
    border-radius: 4px;
    transition: all 0.2s;
  }
  .tab-btn:hover { color: var(--text); border-color: var(--border); }
  .tab-btn.active { background: var(--accent); color: #000; border-color: var(--accent); font-weight: 600; }

  /* MAIN LAYOUT */
  .main { max-width: 1400px; margin: 0 auto; padding: 48px 48px; }

  .page-title {
    font-family: var(--font-display);
    font-size: 56px;
    letter-spacing: 3px;
    line-height: 1;
    margin-bottom: 8px;
  }
  .page-title span { color: var(--accent); }
  .page-desc { color: var(--muted); font-size: 14px; letter-spacing: 1px; margin-bottom: 40px; }

  .layout { display: grid; grid-template-columns: 1fr 420px; gap: 32px; align-items: start; }

  /* FORM CARD */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 32px;
    position: relative;
    overflow: hidden;
  }
  .card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, var(--accent), transparent);
  }
  .card-title {
    font-family: var(--font-display);
    font-size: 20px;
    letter-spacing: 2px;
    color: var(--accent);
    margin-bottom: 24px;
    display: flex; align-items: center; gap: 10px;
  }
  .card-title::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  .section-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--muted);
    margin: 24px 0 12px;
    display: flex; align-items: center; gap: 8px;
  }
  .section-label::after { content: ''; flex: 1; height: 1px; background: var(--border); }

  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }

  .field { display: flex; flex-direction: column; gap: 6px; }
  .field label {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--muted);
  }
  .field input, .field select {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 10px 14px;
    color: var(--text);
    font-family: var(--font-mono);
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
  }
  .field input:focus, .field select:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px rgba(232,160,32,0.15);
  }
  .field select option { background: var(--surface2); }

  .submit-btn {
    width: 100%;
    margin-top: 28px;
    padding: 14px;
    background: var(--accent);
    color: #000;
    border: none;
    border-radius: 6px;
    font-family: var(--font-display);
    font-size: 18px;
    letter-spacing: 3px;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }
  .submit-btn:hover { background: #f5b030; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(232,160,32,0.3); }
  .submit-btn:active { transform: translateY(0); }
  .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .submit-btn.loading::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    animation: shimmer 1s infinite;
  }
  @keyframes shimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }

  /* RESULTS */
  .results-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    position: sticky; top: 100px;
  }
  .results-header {
    padding: 20px 24px;
    background: var(--surface2);
    border-bottom: 1px solid var(--border);
    font-family: var(--font-display);
    font-size: 18px;
    letter-spacing: 2px;
    color: var(--accent);
    display: flex; align-items: center; gap: 8px;
  }
  .results-body { padding: 24px; }

  .empty-state {
    text-align: center;
    padding: 48px 24px;
    color: var(--muted);
  }
  .empty-icon { font-size: 48px; margin-bottom: 16px; opacity: 0.3; }
  .empty-text { font-size: 13px; letter-spacing: 1px; }

  .metric-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid var(--border);
  }
  .metric-row:last-child { border-bottom: none; }
  .metric-key { font-size: 12px; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; }
  .metric-val { font-family: var(--font-mono); font-size: 14px; font-weight: 500; color: var(--text); }
  .metric-val.accent { color: var(--accent); font-size: 18px; }
  .metric-val.success { color: var(--success); }
  .metric-val.danger { color: var(--danger); }
  .metric-val.warn { color: var(--warn); }

  .mix-ratio-box {
    background: var(--surface2);
    border: 1px solid var(--accent);
    border-radius: 8px;
    padding: 16px;
    margin: 16px 0;
    text-align: center;
    font-family: var(--font-display);
    font-size: 22px;
    letter-spacing: 3px;
    color: var(--accent);
  }
  .mix-ratio-label { font-size: 10px; color: var(--muted); letter-spacing: 3px; margin-bottom: 6px; font-family: var(--font-body); font-weight: 500; }

  .section-divider {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--muted);
    margin: 16px 0 8px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--border);
  }

  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
  .badge.safe { background: rgba(61,220,132,0.1); color: var(--success); border: 1px solid rgba(61,220,132,0.3); }
  .badge.unsafe { background: rgba(240,74,74,0.1); color: var(--danger); border: 1px solid rgba(240,74,74,0.3); }
  .badge.over { background: rgba(245,200,66,0.1); color: var(--warn); border: 1px solid rgba(245,200,66,0.3); }
  .badge.normal { background: rgba(61,220,132,0.1); color: var(--success); border: 1px solid rgba(61,220,132,0.3); }
  .badge.abnormal { background: rgba(240,74,74,0.1); color: var(--danger); border: 1px solid rgba(240,74,74,0.3); }

  .rec-box {
    background: rgba(240,74,74,0.05);
    border: 1px solid rgba(240,74,74,0.2);
    border-radius: 8px;
    padding: 16px;
    margin-top: 16px;
  }
  .rec-title { font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: var(--danger); margin-bottom: 12px; font-weight: 600; }

  .error-box {
    background: rgba(240,74,74,0.08);
    border: 1px solid rgba(240,74,74,0.3);
    border-radius: 8px;
    padding: 16px;
    color: var(--danger);
    font-size: 13px;
    margin-top: 16px;
  }

  .predicted-strength {
    text-align: center;
    padding: 24px;
    background: var(--surface2);
    border-radius: 8px;
    margin-bottom: 16px;
  }
  .predicted-val {
    font-family: var(--font-display);
    font-size: 52px;
    color: var(--accent2);
    line-height: 1;
  }
  .predicted-unit { font-size: 14px; color: var(--muted); letter-spacing: 2px; margin-top: 4px; }

  .status-row { display: flex; justify-content: space-between; margin: 8px 0; }

  /* ADMIXTURE SELECTOR */
  .adm-block {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 16px 18px;
    margin-bottom: 12px;
    transition: border-color 0.2s;
  }
  .adm-block.active { border-color: var(--accent); }
  .adm-block.active-chem { border-color: var(--accent2); }

  .adm-top { display: flex; align-items: center; gap: 12px; }
  .adm-icon {
    width: 32px; height: 32px; border-radius: 6px;
    background: rgba(232,160,32,0.12);
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; flex-shrink: 0;
  }
  .adm-icon.chem { background: rgba(61,214,245,0.12); }

  .adm-type-label { font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); margin-bottom: 2px; }
  .adm-select {
    background: transparent;
    border: none;
    color: var(--text);
    font-family: var(--font-body);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    outline: none;
    width: 100%;
    padding: 0;
  }
  .adm-select option { background: var(--surface2); }

  .adm-range-row {
    display: flex; align-items: center; gap: 12px;
    margin-top: 12px; padding-top: 12px;
    border-top: 1px solid var(--border);
  }
  .adm-range-input { flex: 1; }
  .adm-range-pill {
    display: flex; align-items: center; gap: 6px;
    background: rgba(232,160,32,0.08);
    border: 1px solid rgba(232,160,32,0.2);
    border-radius: 20px;
    padding: 4px 12px;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--accent);
    white-space: nowrap;
  }
  .adm-range-pill.chem {
    background: rgba(61,214,245,0.08);
    border-color: rgba(61,214,245,0.2);
    color: var(--accent2);
  }
  .adm-note {
    margin-top: 8px;
    font-size: 11px;
    color: var(--muted);
    line-height: 1.5;
    display: flex; gap: 6px; align-items: flex-start;
  }
  .adm-warn {
    margin-top: 6px;
    font-size: 11px;
    color: var(--warn);
    display: flex; gap: 5px; align-items: center;
  }

  @media (max-width: 1024px) {
    .layout { grid-template-columns: 1fr; }
    .results-card { position: static; }
    .main { padding: 24px; }
    .header { padding: 16px 24px; }
    .page-title { font-size: 40px; }
  }
  @media (max-width: 640px) {
    .grid2, .grid3 { grid-template-columns: 1fr; }
    .tab-btn { padding: 8px 12px; font-size: 11px; }
    .logo-text { font-size: 22px; }
  }
`;

// ---- MIX DESIGN FORM ----
function MixDesignForm() {
  const [form, setForm] = useState({
    grade: "M25", exposure: "moderate", slump: 75, max_agg_size: 20, sand_zone: "II",
    sg_cement: 3.15, sg_fa: 2.65, sg_ca: 2.70,
    mc_fa: 2.0, mc_ca: 1.0, wa_fa: 1.5, wa_ca: 0.5,
    mineral_percent: 0, chemical_percent: 0,
    mineral_type: "none", chemical_type: "none"
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch(`${API_BASE}/mix-design`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, slump: +form.slump, max_agg_size: +form.max_agg_size, sg_cement: +form.sg_cement, sg_fa: +form.sg_fa, sg_ca: +form.sg_ca, mc_fa: +form.mc_fa, mc_ca: +form.mc_ca, wa_fa: +form.wa_fa, wa_ca: +form.wa_ca, mineral_percent: +form.mineral_percent, chemical_percent: +form.chemical_percent })
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch (e) {
      setError("Cannot connect to backend. Make sure the FastAPI server is running on port 8000.");
    }
    setLoading(false);
  };

  return (
    <div className="layout">
      <div className="card">
        <div className="card-title">Mix Design Parameters</div>

        <div className="section-label">Grade & Exposure</div>
        <div className="grid3">
          <div className="field">
            <label>Concrete Grade</label>
            <select value={form.grade} onChange={e => set("grade", e.target.value)}>
              {["M20","M25","M30","M35","M40"].map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Exposure Condition</label>
            <select value={form.exposure} onChange={e => set("exposure", e.target.value)}>
              {["mild","moderate","severe","very_severe","extreme"].map(e => <option key={e} value={e}>{e.replace("_"," ").toUpperCase()}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Sand Zone</label>
            <select value={form.sand_zone} onChange={e => set("sand_zone", e.target.value)}>
              {["I","II","III","IV"].map(z => <option key={z}>Zone {z}</option>)}
            </select>
          </div>
        </div>

        <div className="grid2" style={{marginTop:16}}>
          <div className="field">
            <label>Target Slump (mm)</label>
            <input type="number" value={form.slump} onChange={e => set("slump", e.target.value)} />
          </div>
          <div className="field">
            <label>Max Agg. Size (mm)</label>
            <select value={form.max_agg_size} onChange={e => set("max_agg_size", +e.target.value)}>
              {[10,20,40].map(v => <option key={v}>{v}</option>)}
            </select>
          </div>
        </div>

        <div className="section-label">Specific Gravity</div>
        <div className="grid3">
          <div className="field"><label>Cement SG</label><input type="number" step="0.01" value={form.sg_cement} onChange={e => set("sg_cement", e.target.value)} /></div>
          <div className="field"><label>Fine Agg. SG</label><input type="number" step="0.01" value={form.sg_fa} onChange={e => set("sg_fa", e.target.value)} /></div>
          <div className="field"><label>Coarse Agg. SG</label><input type="number" step="0.01" value={form.sg_ca} onChange={e => set("sg_ca", e.target.value)} /></div>
        </div>

        <div className="section-label">Moisture & Water Absorption (%)</div>
        <div className="grid2">
          <div className="field"><label>Moisture — Fine Agg.</label><input type="number" step="0.1" value={form.mc_fa} onChange={e => set("mc_fa", e.target.value)} /></div>
          <div className="field"><label>Moisture — Coarse Agg.</label><input type="number" step="0.1" value={form.mc_ca} onChange={e => set("mc_ca", e.target.value)} /></div>
          <div className="field"><label>Water Abs. — Fine Agg.</label><input type="number" step="0.1" value={form.wa_fa} onChange={e => set("wa_fa", e.target.value)} /></div>
          <div className="field"><label>Water Abs. — Coarse Agg.</label><input type="number" step="0.1" value={form.wa_ca} onChange={e => set("wa_ca", e.target.value)} /></div>
        </div>

        <div className="section-label">Admixtures</div>

        {/* MINERAL ADMIXTURE */}
        {(() => {
          const m = MINERAL_ADMIXTURES[form.mineral_type];
          const isActive = form.mineral_type !== "none";
          const pct = +form.mineral_percent;
          const outOfRange = isActive && m.max > 0 && (pct < m.min || pct > m.max);
          return (
            <div className={`adm-block ${isActive ? "active" : ""}`}>
              <div className="adm-top">
                <div className="adm-icon">🪨</div>
                <div style={{flex:1}}>
                  <div className="adm-type-label">Mineral Admixture</div>
                  <select className="adm-select" value={form.mineral_type} onChange={e => {
                    const t = e.target.value;
                    set("mineral_type", t);
                    set("mineral_percent", t === "none" ? 0 : MINERAL_ADMIXTURES[t].min);
                  }}>
                    {Object.entries(MINERAL_ADMIXTURES).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>
              {isActive && (
                <>
                  <div className="adm-range-row">
                    <div className="adm-range-input field" style={{marginBottom:0}}>
                      <label>Dosage (%)</label>
                      <input type="number" step="0.5" min={m.min} max={m.max} value={form.mineral_percent} onChange={e => set("mineral_percent", e.target.value)} />
                    </div>
                    <div className="adm-range-pill">⟷ {m.min}% – {m.max}%</div>
                  </div>
                  {m.note && <div className="adm-note"><span>ℹ</span><span>{m.note}</span></div>}
                  {outOfRange && <div className="adm-warn">⚠ Value outside recommended range ({m.min}%–{m.max}%)</div>}
                </>
              )}
            </div>
          );
        })()}

        {/* CHEMICAL ADMIXTURE */}
        {(() => {
          const c = CHEMICAL_ADMIXTURES[form.chemical_type];
          const isActive = form.chemical_type !== "none";
          const pct = +form.chemical_percent;
          const outOfRange = isActive && c.max > 0 && (pct < c.min || pct > c.max);
          return (
            <div className={`adm-block ${isActive ? "active-chem" : ""}`}>
              <div className="adm-top">
                <div className="adm-icon chem">⚗️</div>
                <div style={{flex:1}}>
                  <div className="adm-type-label">Chemical Admixture</div>
                  <select className="adm-select" value={form.chemical_type} onChange={e => {
                    const t = e.target.value;
                    set("chemical_type", t);
                    set("chemical_percent", t === "none" ? 0 : CHEMICAL_ADMIXTURES[t].min);
                  }}>
                    {Object.entries(CHEMICAL_ADMIXTURES).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>
              {isActive && (
                <>
                  <div className="adm-range-row">
                    <div className="adm-range-input field" style={{marginBottom:0}}>
                      <label>Dosage (% by binder wt.)</label>
                      <input type="number" step="0.05" min={c.min} max={c.max} value={form.chemical_percent} onChange={e => set("chemical_percent", e.target.value)} />
                    </div>
                    <div className="adm-range-pill chem">⟷ {c.min}% – {c.max}%</div>
                  </div>
                  {c.note && <div className="adm-note"><span>ℹ</span><span>{c.note}</span></div>}
                  {outOfRange && <div className="adm-warn">⚠ Value outside recommended range ({c.min}%–{c.max}%)</div>}
                </>
              )}
            </div>
          );
        })()}

        <button className={`submit-btn ${loading ? "loading" : ""}`} onClick={submit} disabled={loading}>
          {loading ? "CALCULATING..." : "CALCULATE MIX DESIGN"}
        </button>
      </div>

      <div className="results-card">
        <div className="results-header">⬡ Mix Design Output</div>
        <div className="results-body">
          {error && <div className="error-box">⚠ {error}</div>}
          {!result && !error && (
            <div className="empty-state">
              <div className="empty-icon">🏗</div>
              <div className="empty-text">Fill in the parameters and<br/>calculate to see results</div>
            </div>
          )}
          {result && (
            <>
              <div className="section-divider">Target Strength</div>
              <div className="metric-row">
                <span className="metric-key">Target Mean Strength</span>
                <span className="metric-val accent">{result.target_mean_strength} MPa</span>
              </div>

              <div className="section-divider">Water Content</div>
              <div className="metric-row"><span className="metric-key">Base Water</span><span className="metric-val">{result.water.base} kg/m³</span></div>
              <div className="metric-row"><span className="metric-key">Final Water</span><span className="metric-val">{result.water.final} kg/m³</span></div>

              <div className="section-divider">Cementitious</div>
              <div className="metric-row"><span className="metric-key">Cement</span><span className="metric-val">{result.cement} kg/m³</span></div>
              <div className="metric-row"><span className="metric-key">Mineral Admixture</span><span className="metric-val">{result.mineral_admixture} kg/m³</span></div>
              <div className="metric-row"><span className="metric-key">Total Cementitious</span><span className="metric-val">{result.total_cementitious} kg/m³</span></div>
              <div className="metric-row"><span className="metric-key">Chemical Admixture</span><span className="metric-val">{result.chemical_admixture} kg/m³</span></div>

              <div className="section-divider">Aggregates</div>
              <div className="metric-row"><span className="metric-key">Fine Aggregate</span><span className="metric-val">{result.aggregates.fine} kg/m³</span></div>
              <div className="metric-row"><span className="metric-key">Coarse Aggregate</span><span className="metric-val">{result.aggregates.coarse} kg/m³</span></div>

              <div className="section-divider">Ratios</div>
              <div className="metric-row"><span className="metric-key">W/C Ratio</span><span className="metric-val">{result.ratios.w_c}</span></div>
              <div className="metric-row"><span className="metric-key">W/B Ratio</span><span className="metric-val">{result.ratios.w_b}</span></div>

              <div className="mix-ratio-label">MIX RATIO (C : FA : CA)</div>
              <div className="mix-ratio-box">{result.mix_ratio}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- PREDICTION FORM ----
function PredictionForm() {
  const [form, setForm] = useState({
    cement: 380, fa: 680, ca: 1100, water: 170,
    wc_ratio: 0.45, strength_7: 22.5, target_strength: ""
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const payload = { ...form };
      Object.keys(payload).forEach(k => { if (payload[k] !== "") payload[k] = +payload[k]; });
      if (!payload.target_strength) delete payload.target_strength;

      const res = await fetch(`${API_BASE}/prediction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch (e) {
      setError("Cannot connect to backend. Make sure the FastAPI server is running on port 8000.");
    }
    setLoading(false);
  };

  const qcColor = r => r === "Safe" ? "success" : r === "Overdesigned" ? "warn" : "danger";

  return (
    <div className="layout">
      <div className="card">
        <div className="card-title">Strength Prediction Inputs</div>

        <div className="section-label">Mix Proportions (kg/m³)</div>
        <div className="grid2">
          <div className="field"><label>Cement</label><input type="number" value={form.cement} onChange={e => set("cement", e.target.value)} /></div>
          <div className="field"><label>Fine Aggregate</label><input type="number" value={form.fa} onChange={e => set("fa", e.target.value)} /></div>
          <div className="field"><label>Coarse Aggregate</label><input type="number" value={form.ca} onChange={e => set("ca", e.target.value)} /></div>
          <div className="field"><label>Water</label><input type="number" value={form.water} onChange={e => set("water", e.target.value)} /></div>
        </div>

        <div className="section-label">Mix Ratios & Early Strength</div>
        <div className="grid3">
          <div className="field"><label>W/C Ratio</label><input type="number" step="0.01" value={form.wc_ratio} onChange={e => set("wc_ratio", e.target.value)} /></div>
          <div className="field"><label>7-Day Strength (MPa)</label><input type="number" step="0.1" value={form.strength_7} onChange={e => set("strength_7", e.target.value)} /></div>
          <div className="field"><label>Target Strength (MPa)</label><input type="number" step="0.1" placeholder="Optional" value={form.target_strength} onChange={e => set("target_strength", e.target.value)} /></div>
        </div>

        <button className={`submit-btn ${loading ? "loading" : ""}`} onClick={submit} disabled={loading}>
          {loading ? "PREDICTING..." : "PREDICT 28-DAY STRENGTH"}
        </button>
      </div>

      <div className="results-card">
        <div className="results-header">⬡ AI Prediction Output</div>
        <div className="results-body">
          {error && <div className="error-box">⚠ {error}</div>}
          {!result && !error && (
            <div className="empty-state">
              <div className="empty-icon">🤖</div>
              <div className="empty-text">Enter mix data and run<br/>AI prediction</div>
            </div>
          )}
          {result && (
            <>
              <div className="predicted-strength">
                <div className="predicted-val">{result.predicted_strength_28}</div>
                <div className="predicted-unit">MPa — 28-Day Strength</div>
              </div>

              <div className="section-divider">Quality Control</div>
              <div className="status-row">
                <span className="metric-key">QC Status</span>
                <span className={`badge ${qcColor(result.qc_status)}`}>
                  {result.qc_status === "Safe" ? "✓" : result.qc_status === "Overdesigned" ? "⬆" : "✗"} {result.qc_status}
                </span>
              </div>
              <div className="status-row" style={{marginTop:12}}>
                <span className="metric-key">Abnormality</span>
                <span className={`badge ${result.abnormality.toLowerCase()}`}>
                  {result.abnormality === "Normal" ? "✓" : "⚠"} {result.abnormality}
                </span>
              </div>

              {result.recommended_mix && (
                <div className="rec-box">
                  <div className="rec-title">⚠ Abnormal — Recommended Reference Mix</div>
                  {Object.entries(result.recommended_mix).map(([k, v]) => (
                    <div className="metric-row" key={k}>
                      <span className="metric-key" style={{fontSize:11}}>{k}</span>
                      <span className="metric-val" style={{fontSize:13}}>{typeof v === "number" ? v.toFixed(2) : v}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- APP ROOT ----
export default function App() {
  const [tab, setTab] = useState("mix");

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">⬡</div>
            <div>
              <div className="logo-text">CONCRETE AI</div>
              <div className="logo-sub">IS 10262 · Mix Design · ML Prediction</div>
            </div>
          </div>
          <div className="tab-bar">
            <button className={`tab-btn ${tab === "mix" ? "active" : ""}`} onClick={() => setTab("mix")}>Mix Design</button>
            <button className={`tab-btn ${tab === "pred" ? "active" : ""}`} onClick={() => setTab("pred")}>AI Prediction</button>
          </div>
        </header>

        <main className="main">
          {tab === "mix" ? (
            <>
              <div className="page-title">MIX <span>DESIGN</span></div>
              <div className="page-desc">IS 10262 compliant concrete mix design with admixture & moisture correction</div>
              <MixDesignForm />
            </>
          ) : (
            <>
              <div className="page-title">AI <span>PREDICTION</span></div>
              <div className="page-desc">Random Forest model predicting 28-day compressive strength with QC & anomaly detection</div>
              <PredictionForm />
            </>
          )}
        </main>
      </div>
    </>
  );
}