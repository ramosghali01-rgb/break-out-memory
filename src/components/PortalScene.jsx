const rnd = (i, n) => { const x = Math.sin(i * 97.13 + n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const stars = Array.from({ length: 100 }, (_, i) => ({ x: rnd(i, 1) * 1200, y: rnd(i, 2) * 440, s: .6 + rnd(i, 3) * 1.6, d: rnd(i, 4) * 4 }));
const tower = (x0, count, dir) => Array.from({ length: count }, (_, i) => {
  const w = 22 + rnd(i + x0, 5) * 26, h = 70 + rnd(i + x0, 6) * 190;
  return { x: x0 + dir * i * 40, w, h, id: i + x0 };
});
const city = [...tower(0, 11, 1), ...tower(1200 - 40, 11, -1)];
const bricks = [[150, 330, -18, '#ff3d9a'], [260, 250, 12, '#a855f7'], [980, 300, 20, '#22d3ee'], [900, 210, -10, '#ff3d9a'], [1060, 400, 8, '#a855f7'], [330, 420, 16, '#22d3ee']];

export default function PortalScene() {
  return (
    <svg className="portal-scene" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="A glowing portal opens above a city skyline while a lone figure watches">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04010d" /><stop offset=".6" stopColor="#1a0a3d" /><stop offset="1" stopColor="#5a1f8a" /></linearGradient>
        <radialGradient id="core"><stop offset="0" stopColor="#fff" /><stop offset=".22" stopColor="#a5f0ff" /><stop offset=".6" stopColor="#a855f7" /><stop offset="1" stopColor="#a855f7" stopOpacity="0" /></radialGradient>
        <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#22d3ee" stopOpacity=".5" /><stop offset="1" stopColor="#22d3ee" stopOpacity="0" /></linearGradient>
        <radialGradient id="planet" cx=".35" cy=".35" r=".85"><stop offset="0" stopColor="#ff9ad0" /><stop offset=".55" stopColor="#7a2c9e" /><stop offset="1" stopColor="#25104a" /></radialGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c0b3d" /><stop offset="1" stopColor="#05010d" /></linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#sky)" />
      {stars.map((s, i) => <circle key={i} className="tw" cx={s.x} cy={s.y} r={s.s} fill="#fff" style={{ animationDelay: s.d + 's' }} />)}
      <g transform="translate(150 270)"><circle r="64" fill="url(#planet)" /><ellipse rx="112" ry="20" fill="none" stroke="#ffd0ea" strokeOpacity=".55" strokeWidth="3" transform="rotate(-18)" /></g>
      <g transform="translate(1080 250)"><circle r="24" fill="#eadffb" opacity=".9" /><circle cx="-7" cy="-5" r="5" fill="#c8b6e6" /><circle cx="8" cy="8" r="7" fill="#c8b6e6" /></g>
      <path d="M0 520 L120 430 L230 500 L360 400 L480 490 L600 450 L720 500 L850 410 L980 490 L1100 430 L1200 480 V700 H0Z" fill="#2b1255" />
      <rect y="560" width="1200" height="140" fill="url(#ground)" />
      {city.map((b) => (
        <g key={b.id + '-' + b.x}>
          <rect x={b.x} y={600 - b.h} width={b.w} height={b.h} fill="#10052a" />
          {[0, 1, 2].map((k) => <rect key={k} x={b.x + 5 + (k % 2) * (b.w / 2 - 2)} y={600 - b.h + 14 + k * 28} width="4" height="5" fill={rnd(b.id, k + 9) > .5 ? '#22d3ee' : '#ff3d9a'} opacity=".8" />)}
        </g>
      ))}
      <polygon className="beam" points="520,480 680,480 800,0 400,0" fill="url(#beam)" />
      <ellipse cx="600" cy="530" rx="340" ry="52" fill="url(#core)" opacity=".45" />
      <g className="gate">
        <circle cx="600" cy="330" r="200" fill="url(#core)" opacity=".5" />
        <ellipse cx="600" cy="330" rx="122" ry="170" fill="none" stroke="#22d3ee" strokeWidth="5" />
        <ellipse className="spin" cx="600" cy="330" rx="104" ry="146" fill="none" stroke="#ff3d9a" strokeWidth="3" strokeDasharray="18 12" />
        <ellipse cx="600" cy="330" rx="82" ry="118" fill="url(#core)" />
        <path className="spin" d="M600 330 a8 8 0 0 1 16 0 a22 22 0 0 1 -44 0 a40 40 0 0 1 80 0 a62 62 0 0 1 -124 0" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2" />
      </g>
      {bricks.map(([x, y, r, c], i) => <rect key={i} className="floatb" x={x} y={y} width="44" height="18" rx="3" fill={c} transform={`rotate(${r} ${x + 22} ${y + 9})`} style={{ animationDelay: i * .7 + 's' }} />)}
      <ellipse cx="600" cy="530" rx="210" ry="26" fill="#1a0a3d" stroke="#22d3ee" strokeWidth="2" />
      <ellipse cx="600" cy="530" rx="150" ry="17" fill="none" stroke="#ff3d9a" strokeOpacity=".7" />
      <g transform="translate(600 532) scale(1.55)">
        <path d="M-17 0 L-15 -46 Q-15 -58 0 -58 Q15 -58 15 -46 L17 0Z" fill="#04010d" stroke="#a5f0ff" strokeOpacity=".6" />
        <circle cy="-70" r="11" fill="#04010d" stroke="#a5f0ff" strokeOpacity=".6" />
        <path d="M-14 -46 L-30 -58" stroke="#04010d" strokeWidth="6" strokeLinecap="round" />
        <rect x="-38" y="-70" width="14" height="10" rx="2" fill="#22d3ee" /><rect x="-38" y="-70" width="14" height="10" rx="2" fill="#fff" opacity=".5" />
      </g>
    </svg>
  );
}
