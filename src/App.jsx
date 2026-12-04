import { useState } from 'react';
import useJson from './utils/useJson';
import { loadRun, clearRun, fresh } from './utils/storage';
import { GOAL } from './config';
import OpeningPage from './components/OpeningPage';
import HowToPlay from './components/HowToPlay';
import GameScreen from './components/GameScreen';
import GameOver from './components/GameOver';
import LevelComplete from './components/LevelComplete';
import Highlights from './components/Highlights';
import FutureArchive from './components/FutureArchive';

export default function App() {
  const events = useJson('/data/events.json');
  const [screen, setScreen] = useState(() =>
    new URLSearchParams(window.location.search).get('screen') === 'archive' ? 'archive' : 'opening'
  ); const [how, setHow] = useState(false);
  const [saved, setSaved] = useState(fresh()); const [over, setOver] = useState(null); const [run, setRun] = useState(0);
  const prev = loadRun();
  if (!events) return null;
  const begin = (s) => { setSaved(s); setRun((r) => r + 1); setScreen('game'); };
  const restart = () => { clearRun(); begin(fresh()); };
  return (
    <>
      {screen === 'opening' && <OpeningPage canResume={!!prev && prev.recovered.length < GOAL}
        onStart={restart} onResume={() => begin(prev)} onHow={() => setHow(true)} />}
      {screen === 'game' && <GameScreen key={run} events={events} saved={saved}
        onOver={(s) => { setOver(s); clearRun(); setScreen('over'); }}
        onComplete={() => setScreen('complete')} onMenu={() => setScreen('opening')} />}
      {screen === 'over' && over && <GameOver s={over} total={GOAL} onRestart={restart} onMenu={() => setScreen('opening')} />}
      {screen === 'complete' && <LevelComplete total={GOAL} onEnter={() => setScreen('highlights')} />}
      {screen === 'highlights' && <Highlights onEnter={() => setScreen('archive')} />}
      {screen === 'archive' && <FutureArchive onMenu={() => setScreen('opening')} />}
      {how && <HowToPlay onClose={() => setHow(false)} />}
    </>
  );
}
