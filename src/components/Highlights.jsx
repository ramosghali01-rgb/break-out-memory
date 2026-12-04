import { useRef, useState } from 'react';
import useJson from '../utils/useJson';

const TAGS = { Science: '#22d3ee', Space: '#a855f7', Technology: '#ff3d9a', Culture: '#ffb020', Humanity: '#5eead4', Health: '#86efac', Sports: '#fb7185' };

export default function Highlights({ onEnter }) {
  const items = useJson('/data/highlights.json');
  const strip = useRef(null); const [pct, setPct] = useState(0);
  if (!items) return null;
  const move = (d) => strip.current.scrollBy({ left: d * 380, behavior: 'smooth' });
  const onScroll = (e) => { const el = e.currentTarget; setPct(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)); };
  return (
    <main className="screen hl">
      <header>
        <div><p className="mono pink">Memory reel</p><h1>The best of 2006 to 2026</h1>
          <p className="dim sub">Twenty years of people doing remarkable things. Scroll sideways.</p></div>
        <div className="row"><button className="btn ghost small" onClick={() => move(-1)} aria-label="Previous">Back</button>
          <button className="btn ghost small" onClick={() => move(1)} aria-label="Next">Next</button>
          <button className="btn primary small" onClick={onEnter}>Enter the Future Archive</button></div>
      </header>
      <div className="hstrip" ref={strip} onScroll={onScroll}
        onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) strip.current.scrollLeft += e.deltaY; }}>
        {items.map((it) => (
          <article className="hcard" key={it.year} style={{ '--c': TAGS[it.tag] || '#a855f7' }}>
            <span className="hyear">{it.year}</span>
            <div className="hbody"><span className="hcat mono">{it.tag}</span><h3>{it.title}</h3><p>{it.text}</p></div>
          </article>
        ))}
        <article className="hcard last"><span className="hyear">2027</span>
          <div className="hbody"><h3>The door is open.</h3><p>Everything so far was remembered. What comes next is imagined.</p>
            <button className="btn primary" onClick={onEnter}>Enter the Future Archive</button></div></article>
      </div>
      <div className="rail"><i style={{ width: pct * 100 + '%' }} /></div>
    </main>
  );
}
