import { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../utils/sound';
import PhaserGame from '../game/PhaserGame';
import { GOAL } from '../config';
import Mute from './Mute';
import MemoryModal from './MemoryModal';
import { saveRun, setDone } from '../utils/storage';

export default function Game({ events, saved, onOver, onComplete, onMenu }) {
  const api = useRef(null);
  const [st, setSt] = useState({ ...saved, memories: saved.recovered.length });
  const [cap, setCap] = useState(null); const [count, setCount] = useState(0); const [paused, setPaused] = useState(false);
  const cb = useMemo(() => ({
    ready: (a) => { api.current = a; },
    stats: (s) => { setSt(s); saveRun({ recovered: s.recovered, score: s.score, lives: s.lives, destroyed: s.destroyed }); },
    capture: (id) => { sfx('catch'); setCap(events.find((e) => e.id === id)); },
    pause: setPaused,
    over: (s) => onOver(s)
  }), []); // eslint-disable-line
  useEffect(() => {
    if (count <= 0) return;
    const t = setTimeout(() => { if (count === 1) api.current.resume(); setCount(count - 1); }, 1000);
    return () => clearTimeout(t);
  }, [count]);
  const correct = () => {
    const n = api.current.restore(cap.id); setCap(null);
    if (n >= GOAL) { setDone(); onComplete(); } else setCount(3);
  };
  return (
    <main className="screen gamescreen">
      <header className="hud">
        <div><span className="mono dim">Memories</span><strong>{st.memories}/{GOAL}</strong>
          <div className="bar"><i style={{ width: `${(st.memories / GOAL) * 100}%` }} /></div></div>
        <div><span className="mono dim">Score</span><strong>{st.score}</strong></div>
        <div><span className="mono dim">Lives</span><strong className="pink">{'♥'.repeat(Math.max(st.lives, 0))}</strong></div>
        <div className="row"><Mute /><button className="btn ghost small" onClick={() => api.current.togglePause()}>Pause</button></div>
      </header>
      <div className="stage"><PhaserGame cb={cb} events={events} saved={saved} />
        {count > 0 && <div className="countdown">{count}</div>}
      </div>
      {paused && <div className="overlay"><div className="panel">
        <h2>Paused</h2>
        <div className="row"><button className="btn primary" onClick={() => api.current.togglePause()}>Resume</button>
          <button className="btn ghost" onClick={onMenu}>Back to menu</button></div>
      </div></div>}
      {cap && <MemoryModal key={cap.id} ev={cap} index={st.memories + 1} total={GOAL} onCorrect={correct} />}
    </main>
  );
}
