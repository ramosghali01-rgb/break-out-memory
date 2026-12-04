import { useEffect, useRef, useState } from 'react';
import useJson from '../utils/useJson';
import { ShatterExplosion, BrokenSite404 } from './ExplosionOverlay';
import { playShatterExplosion } from '../utils/sound';
import '../styles/archive.css';

/* ---------- starfield that flies toward you; speeds up when `boost` is true, halts when `dead` ---------- */
function Warp({ boost, dead }) {
  const ref = useRef(null); const fast = useRef(boost); fast.current = boost;
  const halted = useRef(dead); halted.current = dead;
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    let w, h, raf, speed = 0.002;
    const stars = Array.from({ length: 240 }, (_, i) => ({ a: Math.random() * 6.283, r: Math.random(), z: Math.random(), c: ['#ffffff', '#3ef2c1', '#8b7bff'][i % 3] }));
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rad = (s, z) => (s.r * Math.max(w, h) * 0.05) / z;
    const tick = () => {
      if (halted.current) {
        speed *= 0.88;
        x.fillStyle = 'rgba(5,6,13,.65)';
        x.fillRect(0, 0, w, h);
        for (const s of stars) {
          const a = rad(s, s.z), cos = Math.cos(s.a), sin = Math.sin(s.a);
          x.fillStyle = s.c;
          x.globalAlpha = 0.14 + (Math.random() < 0.015 ? 0.55 : 0);
          x.fillRect(w / 2 + cos * a, h / 2 + sin * a, 1.5, 1.5);
        }
        x.globalAlpha = 1;
        if (!still) raf = requestAnimationFrame(tick);
        return;
      }
      speed += ((fast.current ? 0.035 : 0.002) - speed) * 0.06;
      x.fillStyle = fast.current ? 'rgba(5,6,13,.22)' : 'rgba(5,6,13,.45)'; x.fillRect(0, 0, w, h);
      for (const s of stars) {
        const z0 = s.z + speed * 4; s.z -= speed;
        if (s.z <= 0.02) { s.z = 1; s.r = Math.random(); s.a = Math.random() * 6.283; continue; }
        const a = rad(s, z0), b = rad(s, s.z), cos = Math.cos(s.a), sin = Math.sin(s.a);
        x.strokeStyle = s.c; x.globalAlpha = Math.min(1, (1 - s.z) * 1.4); x.lineWidth = 0.6 + (1 - s.z) * 1.8;
        x.beginPath(); x.moveTo(w / 2 + cos * a, h / 2 + sin * a); x.lineTo(w / 2 + cos * b, h / 2 + sin * b); x.stroke();
      }
      x.globalAlpha = 1; if (!still) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas className="fa-warp" ref={ref} aria-hidden />;
}

/* ---------- hand-drawn line glyphs (one per category) ---------- */
const GLYPH = {
  science: <><ellipse cx="24" cy="24" rx="20" ry="8" /><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(60 24 24)" /><ellipse cx="24" cy="24" rx="20" ry="8" transform="rotate(120 24 24)" /><circle cx="24" cy="24" r="3" fill="currentColor" /></>,
  informatics: <path d="M17 14 7 24l10 10M31 14l10 10-10 10M27 10l-6 28" />,
  nature: <path d="M10 38C10 18 22 8 40 8c0 20-10 32-30 30ZM10 38l18-18" />,
  technology: <><circle cx="24" cy="24" r="8" /><circle cx="24" cy="24" r="15" /><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4 4M33.5 33.5l4 4M10.5 37.5l4-4M33.5 14.5l4-4" /></>,
  music: <><path d="M18 36V10l18-4v26" /><circle cx="13" cy="36" r="5" /><circle cx="31" cy="32" r="5" /></>,
  ai: <><rect x="14" y="14" width="20" height="20" rx="3" /><circle cx="24" cy="24" r="4" /><path d="M20 8v6M28 8v6M20 34v6M28 34v6M8 20h6M8 28h6M34 20h6M34 28h6" /></>,
  medicine: <path d="M19 6h10v13h13v10H29v13H19V29H6V19h13z" />,
  space: <><circle cx="24" cy="24" r="9" /><ellipse cx="24" cy="24" rx="21" ry="7" transform="rotate(-25 24 24)" /></>,
  anomaly: <><path d="M6 24c5-9 11-13 18-13s13 4 18 13c-5 9-11 13-18 13S11 33 6 24z" /><circle cx="24" cy="24" r="4.5" fill="currentColor" /><path d="M15 9l4 7M33 39l-4-7M37 12l-6 6" /></>
};
const ANOMALY_NODE = {
  id: 'anomaly',
  name: '??? · DO NOT CLICK',
  tagline: 'CORRUPTED SECTOR // UNSTABLE',
  description: 'An unauthorized anomaly pulsing inside the archive orbit. Whatever is locked inside wants out...',
  accent: '#ff3d9a',
  isAnomaly: true,
};
const Glyph = ({ id, size = 40 }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{GLYPH[id]}</svg>
);

/* ---------- generated artwork for every entry (seeded by category + year) ---------- */
const STYLE = { science: 'rings', space: 'rings', music: 'wave', informatics: 'net', ai: 'net', technology: 'grid', nature: 'bloom', medicine: 'bloom' };
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function Art({ id, year, accent }) {
  const r = seeded(year * 977 + id.length * 131 + id.charCodeAt(0)); const kind = STYLE[id]; let body;
  if (kind === 'rings') {
    body = <>
      {[...Array(7)].map((_, i) => <circle key={i} className={i % 2 ? 'fa-cw' : 'fa-ccw'} cx="200" cy="150" r={32 + i * 21 + r() * 8} fill="none" stroke="currentColor" strokeOpacity={0.9 - i * 0.1} strokeDasharray={i % 2 ? '3 9' : 'none'} />)}
      {[...Array(10)].map((_, i) => { const a = r() * 6.28, d = 50 + r() * 100; return <circle key={'d' + i} cx={200 + Math.cos(a) * d} cy={150 + Math.sin(a) * d * 0.75} r={2 + r() * 4} fill="currentColor" />; })}
      <circle cx="200" cy="150" r="20" fill="currentColor" className="fa-pulse" />
    </>;
  } else if (kind === 'wave') {
    const ph = r() * 6;
    body = [...Array(44)].map((_, i) => { const h = 16 + Math.abs(Math.sin(i * 0.33 + ph) + Math.sin(i * 0.11 + ph * 2)) * 62; return <rect key={i} className="fa-bar" x={18 + i * 8.5} y={150 - h / 2} width="5" height={h} rx="2.5" fill="currentColor" style={{ animationDelay: i * 0.05 + 's' }} />; });
  } else if (kind === 'net') {
    const pts = [...Array(17)].map(() => [30 + r() * 340, 25 + r() * 250]);
    body = <>
      {pts.flatMap((a, i) => pts.slice(i + 1).map((b, j) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 105 && <line key={i + '-' + j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="currentColor" strokeOpacity=".4" />))}
      {pts.map((p, i) => <circle key={i} className="fa-pulse" cx={p[0]} cy={p[1]} r={3 + r() * 5} fill="currentColor" style={{ animationDelay: r() * 3 + 's' }} />)}
    </>;
  } else if (kind === 'grid') {
    body = [...Array(54)].map((_, i) => { const v = r(); return <rect key={i} className={v > 0.8 ? 'fa-pulse' : ''} x={22 + (i % 9) * 40} y={18 + Math.floor(i / 9) * 46} width="32" height="38" rx="5" fill="currentColor" fillOpacity={v > 0.55 ? v * 0.9 : 0.07} stroke="currentColor" strokeOpacity=".35" style={{ animationDelay: r() * 3 + 's' }} />; });
  } else {
    body = <>
      {[...Array(14)].map((_, i) => <ellipse key={i} cx="200" cy={150 - (62 + r() * 30)} rx={12 + r() * 6} ry={58 + r() * 32} transform={`rotate(${(i * 360) / 14} 200 150)`} fill="currentColor" fillOpacity={0.12 + r() * 0.2} stroke="currentColor" strokeOpacity=".7" />)}
      {[...Array(18)].map((_, i) => <circle key={'b' + i} className="fa-pulse" cx={r() * 400} cy={r() * 300} r={1.5 + r() * 3} fill="currentColor" style={{ animationDelay: r() * 3 + 's' }} />)}
      <circle cx="200" cy="150" r="16" fill="currentColor" />
    </>;
  }
  return (
    <svg viewBox="0 0 400 300" className="fa-art-svg" style={{ color: accent }} role="img" aria-label={`Generated artwork for ${year}`}>
      <defs><radialGradient id="faGlow"><stop offset="0" style={{ stopColor: 'currentColor', stopOpacity: 0.28 }} /><stop offset="1" style={{ stopColor: 'currentColor', stopOpacity: 0 }} /></radialGradient></defs>
      <rect width="400" height="300" fill="url(#faGlow)" />{body}
    </svg>
  );
}

function Type({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => { setN(0); const t = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), 14); return () => clearInterval(t); }, [text]);
  return <>{text.slice(0, n)}<i className="fa-caret" /></>;
}

/* ---------- the archive ---------- */
export default function FutureArchive({ onMenu }) {
  const data = useJson('/data/futureArchive.json');
  const rootRef = useRef(null);
  const [view, setView] = useState('boot'); const [year, setYear] = useState(2027);
  const [sel, setSel] = useState(null); const [idx, setIdx] = useState(0);
  const [hover, setHover] = useState(null); const [fly, setFly] = useState(false);
  const [blast, setBlast] = useState(null);

  useEffect(() => {
    if (view !== 'boot') return;
    let raf, tm; const t0 = performance.now();
    const f = (t) => {
      const p = Math.min(1, (t - t0) / 2300);
      setYear(2027 + Math.round((1 - Math.pow(1 - p, 3)) * 19));
      if (p < 1) raf = requestAnimationFrame(f); else tm = setTimeout(() => setView('map'), 450);
    };
    raf = requestAnimationFrame(f);
    return () => { cancelAnimationFrame(raf); clearTimeout(tm); };
  }, [view]);

  const cats = data ? data.categories : [];
  const cat = cats.find((c) => c.id === sel);
  const entries = cat ? [...cat.entries].sort((a, b) => a.year - b.year) : [];
  const jump = (fn) => { setFly(true); setTimeout(fn, 350); setTimeout(() => setFly(false), 1000); };
  const open = (id, entryIdx = 0) => jump(() => { setSel(id); setIdx(entryIdx); setHover(null); setView('cat'); });
  const toMap = () => jump(() => setView('map'));
  const shift = (d) => jump(() => { setSel(cats[(cats.findIndex((c) => c.id === sel) + d + cats.length) % cats.length].id); setIdx(0); });
  const triggerBreach = (origin) => {
    if (blast) return;
    setHover(null);
    setBlast(origin);
    playShatterExplosion();
  };

  useEffect(() => {
    if (view !== 'cat') return;
    const k = (e) => {
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(entries.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
      if (e.key === 'Escape') toMap();
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }); // eslint-disable-line

  if (!data) return null;
  const hv = hover === ANOMALY_NODE.id ? ANOMALY_NODE : cats.find((c) => c.id === hover);
  const INNER = ['informatics', 'ai', 'technology'];
  const rings = [
    { cls: 'out', list: [...cats.filter((c) => !INNER.includes(c.id)), ANOMALY_NODE], rad: 0.5, off: -90 },
    { cls: 'in', list: cats.filter((c) => INNER.includes(c.id)), rad: 0.29, off: -30 }
  ];
  const ent = entries[idx];

  return (
    <main className={'fa' + (blast && view === 'map' ? ' fa-blasting' : '') + (view === 'broken' ? ' fa-is-broken' : '')} ref={rootRef}>
      <Warp boost={view === 'boot' || fly || !!blast} dead={view === 'broken'} />
      {view !== 'broken' && (
        <header className="fa-top">
          <button className="fa-btn" onClick={onMenu}>Back to menu</button>
          <span className="fa-badge"><i />Imagined futures, not facts</span>
        </header>
      )}

      {view === 'boot' && (
        <section className="fa-view fa-boot" onClick={() => setView('map')}>
          <div><div className="fa-count">{year}</div><p className="fa-mono">Rebuilding twenty years that haven't happened yet</p></div>
        </section>
      )}

      {view === 'map' && (
        <section className="fa-view fa-map">
          <div className="fa-left">
            <h1 className="fa-h1">Twenty years that haven't happened yet.</h1>
            <p className="fa-lead">You recovered the past. Now step into the memories humanity has yet to create: eight worlds, 2027 to 2046.</p>
            <div className={'fa-read' + (hv?.isAnomaly ? ' is-anomaly' : '')} style={{ '--a': hv ? hv.accent : '#3ef2c1' }}>
              {hv ? <>
                <span className="fa-ico"><Glyph id={hv.id} size={34} /></span>
                <div><h3>{hv.name}</h3><p className="fa-mono">{hv.tagline}</p><p>{hv.description}</p></div>
              </> : <div><h3>Pick a world</h3><p>Hover a planet to preview it. Click to fly in.</p></div>}
            </div>
          </div>
          <div className="fa-orbit">
            <div className="fa-track out" /><div className="fa-track in" />
            {rings.map((rg) => (
              <div key={rg.cls} className={'fa-ring ' + rg.cls}>
                {rg.list.map((c, i) => (
                  <div key={c.id} className="fa-slot" style={{ '--a': rg.off + (360 / rg.list.length) * i + 'deg', '--rad': rg.rad }}>
                    <button
                      className={'fa-node' + (c.isAnomaly ? ' fa-node-anomaly' : '')}
                      aria-label={c.name}
                      style={{ '--c': c.accent }}
                      disabled={!!blast}
                      onMouseEnter={() => setHover(c.id)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(c.id)}
                      onBlur={() => setHover(null)}
                      onClick={(e) => {
                        if (c.isAnomaly) {
                          const r = e.currentTarget.getBoundingClientRect();
                          triggerBreach({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
                        } else {
                          open(c.id);
                        }
                      }}
                    >
                      <span className="fa-disc">
                        {c.isAnomaly && <span className="fa-anom-ring" aria-hidden />}
                        <Glyph id={c.id} />
                      </span>
                      <span className="fa-lab">{c.name}</span>
                    </button>
                  </div>
                ))}
              </div>
            ))}
            <div className="fa-core"><b>2046</b></div>
          </div>
        </section>
      )}

      {view === 'cat' && cat && (
        <section className="fa-view fa-cat" style={{ '--a': cat.accent }}>
          <aside className="fa-side">
            <span className="fa-ico big"><Glyph id={cat.id} size={64} /></span>
            <h2>{cat.name}</h2>
            <p className="fa-mono fa-tag">{cat.tagline}</p>
            <p className="fa-lead">{cat.description}</p>
            <div className="fa-actions">
              <button className="fa-btn solid" onClick={toMap}>All worlds</button>
              <button className="fa-btn" onClick={() => shift(-1)} aria-label="Previous world">Prev</button>
              <button className="fa-btn" onClick={() => shift(1)} aria-label="Next world">Next</button>
            </div>
          </aside>
          <div className="fa-stage">
            <div className="fa-rail" role="tablist" aria-label="Timeline 2027 to 2046">
              <div className="fa-line" />
              {Array.from({ length: 20 }, (_, i) => <span key={i} className="fa-tick" style={{ left: (i / 19) * 100 + '%' }}>{i % 5 === 0 || i === 19 ? <em>{2027 + i}</em> : null}</span>)}
              {entries.map((e, i) => (
                <button key={e.year} role="tab" aria-selected={i === idx} className={'fa-dot' + (i === idx ? ' on' : '')} style={{ left: ((e.year - 2027) / 19) * 100 + '%' }} onClick={() => setIdx(i)} title={`${e.year} · ${e.title}`}>
                  <b>{e.year}</b>
                </button>
              ))}
            </div>
            {ent && (
              <article className="fa-feature" key={cat.id + ent.year}>
                <div className="fa-art"><Art id={cat.id} year={ent.year} accent={cat.accent} /><span className="fa-year">{ent.year}</span></div>
                <div className="fa-info">
                  <span className="fa-tagline fa-mono">Imagined scenario</span>
                  <h3>{ent.title}</h3>
                  <p><Type text={ent.description.replace(/^Imagined: /, '').replace(/^./, (ch) => ch.toUpperCase())} /></p>
                  <div className="fa-pager">
                    <span className="fa-mono">Entry {idx + 1} of {entries.length}</span>
                    <span><button className="fa-btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Earlier</button>
                      <button className="fa-btn solid" disabled={idx === entries.length - 1} onClick={() => setIdx(idx + 1)}>Later</button></span>
                  </div>
                </div>
              </article>
            )}
            <div className="fa-chips">
              {entries.map((e, i) => <button key={e.year} className={'fa-chip' + (i === idx ? ' on' : '')} onClick={() => setIdx(i)}><span className="fa-mono">{e.year}</span>{e.title}</button>)}
            </div>
          </div>
        </section>
      )}

      {view === 'broken' && <BrokenSite404 />}

      {blast && (
        <ShatterExplosion
          rootRef={rootRef}
          origin={blast}
          onReveal={() => setView('broken')}
          onDone={() => setBlast(null)}
        />
      )}
    </main>
  );
}
