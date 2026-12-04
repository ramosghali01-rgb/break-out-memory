
export default function GameOver({ s, total, onRestart, onMenu }) {
  return (
    <main className="screen center"><div className="panel over">
      <p className="mono pink">Run ended</p>
      <h1>MEMORY RECOVERY FAILED</h1>
      <dl>
        <div><dt>Score</dt><dd>{s.score}</dd></div>
        <div><dt>Memories recovered</dt><dd>{s.memories}/{total}</dd></div>
        <div><dt>Barriers destroyed</dt><dd>{s.destroyed}</dd></div>
        <div><dt>Correct answers</dt><dd>{s.memories}</dd></div>
      </dl>
      <div className="row"><button className="btn primary" onClick={onRestart}>Restart</button>
        <button className="btn ghost" onClick={onMenu}>Back to menu</button></div>
    </div></main>
  );
}
