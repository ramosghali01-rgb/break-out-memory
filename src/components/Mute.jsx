import { useState } from 'react';
import { isMuted, setMuted } from '../utils/sound';

export default function Mute() {
  const [m, setM] = useState(isMuted());
  return <button className="btn ghost small" onClick={() => { setMuted(!m); setM(!m); }}>{m ? 'Sound off' : 'Sound on'}</button>;
}
