import { useEffect, useMemo } from 'react';
import { sfx } from '../utils/sound';
import PortalScene from './PortalScene';

export default function LevelComplete({ total, onEnter }) {
  useEffect(() => { sfx('door'); const t = setTimeout(() => sfx('ok'), 2200); return () => clearTimeout(t); }, []);
  const word = 'MEMORIES RESTORED';
  const shards = useMemo(() => Array.from({ length: 44 }, (_, i) => {
    const a = i * 2.4, d = 240 + ((i * 53) % 420);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7, r: (i * 97) % 360, c: ['#a855f7', '#ff3d9a', '#22d3ee'][i % 3], dl: 0.9 + (i % 7) * 0.03 };
  }), []);
  return (
    <main className="screen complete">
      <PortalScene />
      <div className="shade" /><div className="flash" />
      {shards.map((s, i) => <i key={i} className="shard" style={{ '--x': s.x + 'px', '--y': s.y + 'px', '--r': s.r + 'deg', background: s.c, animationDelay: s.dl + 's' }} />)}
      <h1 className="vtitle" aria-label={word}>{word.split('').map((ch, i) => <span key={i} aria-hidden style={{ animationDelay: 2.2 + i * 0.05 + 's' }}>{ch === ' ' ? '\u00a0' : ch}</span>)}</h1>
      <div className="vfoot">
        <p className="mono cyan">{total} of {total} memories recovered</p>
        <p>The past is back. Before the gate opens, remember what it held.</p>
        <button className="btn primary" onClick={onEnter}>Relive 2006 to 2026</button>
      </div>
    </main>
  );
}
