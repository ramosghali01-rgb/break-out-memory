import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import GameScene, { W, H } from './GameScene';

export default function PhaserGame({ cb, events, saved }) {
  const ref = useRef(null);
  useEffect(() => {
    const game = new Phaser.Game({
      type: Phaser.AUTO, parent: ref.current, width: W, height: H, transparent: true,
      physics: { default: 'arcade', arcade: { gravity: { y: 0 } } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [GameScene],
      callbacks: { preBoot: (g) => { g.registry.set({ cb, events, saved }); } }
    });
    window.__breakout = game;
    return () => { delete window.__breakout; game.destroy(true); };
  }, []); // eslint-disable-line
  return <div className="phaser" ref={ref} />;
}
