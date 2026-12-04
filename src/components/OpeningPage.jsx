import Mute from './Mute';
import Globe3DDemo from './3d-globe-demo';

export default function Opening({ onStart, onResume, canResume, onHow }) {
  return (
    <main className="screen opening">
      <div className="stars" />
      <section className="hero">
        <p className="mono dim">Year 2046</p>
        <h1 className="logo">CASSE<span>-</span>SITE</h1>
        <p className="mono tag">The time breaker</p>
        <h2>You have forgotten everything.</h2>
        <div className="story">
          <p>You wake up in a world you barely recognize. Humanity lived through extraordinary things, and you remember none of them.</p>
          <p>Somewhere in the lost digital archive, your memories are still hidden. Break the barriers. Recover the fragments. Find out what happened between 2006 and 2026.</p>
        </div>
        <div className="row">
          {canResume && <button className="btn primary" onClick={onResume}>Resume journey</button>}
          <button className={'btn ' + (canResume ? 'ghost' : 'primary')} onClick={onStart}>{canResume ? 'New journey' : 'Start journey'}</button>
          <button className="btn ghost" onClick={onHow}>How to play</button>
          <Mute />
        </div>
      </section>
      <div className="orb-globe">
        <Globe3DDemo />
      </div>
    </main>
  );
}
