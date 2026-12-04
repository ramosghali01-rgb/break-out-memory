
export default function HowTo({ onClose }) {
  const rules = ['Move your paddle left and right.', 'Keep the ball inside the game area.', 'Break the barriers. Some hide memory fragments.',
    'Catch falling capsules with your paddle.', 'Read the event and guess its year.', 'Recover 5 memories. Missing a capsule is fine, more are hidden in the wall.', 'Lose the ball three times and the run ends.'];
  return (
    <div className="overlay"><div className="panel how">
      <h2>How to play</h2>
      <ol>{rules.map((r) => <li key={r}>{r}</li>)}</ol>
      <table><tbody>
        <tr><td>Move</td><td className="mono">← → / A D / mouse</td></tr>
        <tr><td>Launch ball</td><td className="mono">Space / click</td></tr>
        <tr><td>Pause</td><td className="mono">P / Esc</td></tr>
      </tbody></table>
      <button className="btn primary" onClick={onClose}>Got it</button>
    </div></div>
  );
}
