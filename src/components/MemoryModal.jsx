import { useEffect, useState } from 'react';
import { sfx } from '../utils/sound';

function Typewriter({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), 16);
    return () => clearInterval(t);
  }, [text]);
  return <>{text.slice(0, n)}<span className="caret" /></>;
}

export default function MemoryModal({ ev, index, total, onCorrect }) {
  const [phase, setPhase] = useState('load');
  const [val, setVal] = useState(''); const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState(''); const [ok, setOk] = useState(false);
  useEffect(() => { const t = setTimeout(() => setPhase('show'), 2000); return () => clearTimeout(t); }, []);
  if (phase === 'load') {
    return (
      <div className="overlay decrypt" role="status">
        <div className="core">
          <i className="ring r1" /><i className="ring r2" /><i className="ring r3" />
          <svg viewBox="0 0 100 100" className="hex"><polygon points="50,6 90,28 90,72 50,94 10,72 10,28" /><polygon points="50,24 74,37 74,63 50,76 26,63 26,37" /></svg>
          <span className="sweep" />
        </div>
        <p className="mono cyan">Decrypting memory fragment</p>
        <div className="loadbar"><i /></div>
      </div>
    );
  }
  const submit = (e) => {
    e.preventDefault();
    const y = Number(val);
    if (val.length !== 4 || y < 2006 || y > 2026) { setMsg('Enter a year between 2006 and 2026.'); return; }
    if (y === ev.year) { sfx('ok'); setOk(true); setMsg('MEMORY RESTORED!'); setTimeout(onCorrect, 1100); return; }
    sfx('bad'); const n = tries + 1; setTries(n); setVal('');
    setMsg(['Incorrect year. Try again!', 'Not that one. Look at the clues.', 'Still not right. Here is a hint.'][Math.min(n, 3) - 1] || 'Incorrect. Keep trying!');
  };
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <div className="overlay"><form className={'panel memory2 ' + (ok ? 'solved' : '')} onSubmit={submit}>
      <span className="br tl" /><span className="br tr" /><span className="br bl" /><span className="br bb" />
      <span className="scanline" />
      <div className="mhead">
        <span className="frag mono">Fragment {pad(index)} / {total}</span>
        <span className="chip mono">{ev.category}</span>
      </div>
      <div className="mtitle">
        <svg viewBox="0 0 100 100" className="hex small"><polygon points="50,6 90,28 90,72 50,94 10,72 10,28" /><circle cx="50" cy="50" r="12" /></svg>
        <h2>{ev.title}</h2>
      </div>
      <p className="desc"><Typewriter text={ev.description} /></p>
      <div className="qline"><span className="mono">Question</span><b>In which year did this happen?</b></div>
      <label className="slots" htmlFor="yr">
        {[0, 1, 2, 3].map((i) => <b key={i} className={i === val.length && !ok ? 'cur' : ''}>{val[i] || ''}</b>)}
        <input id="yr" autoFocus disabled={ok} inputMode="numeric" maxLength={4} autoComplete="off" value={val}
          onChange={(e) => setVal(e.target.value.replace(/\D/g, '').slice(0, 4))} aria-label="Year" />
      </label>
      <p className={'feedback ' + (ok ? 'good' : '')} role="status">{msg}</p>
      {tries >= 3 && !ok && <p className="hint"><span className="mono">Hint</span>{ev.hint}</p>}
      <div className="row between">
        <span className="mono dim">{tries < 3 ? `${3 - tries} attempts before a hint` : 'Unlimited attempts'}</span>
        <button className="btn primary" disabled={ok || val.length < 4}>Submit year</button>
      </div>
    </form></div>
  );
}
