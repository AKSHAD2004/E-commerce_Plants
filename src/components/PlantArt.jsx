// Original, hand-built SVG plant illustrations (no external images needed).
const G = ['#2f6b3a', '#3f8a4a', '#58a55c', '#7fc27a']

const Leaf = ({ x, y, r, s = 1, fill }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0 C-15 -12 -15 -42 0 -60 C15 -42 15 -12 0 0Z" fill={fill} />
    <path d="M0 -4 L0 -50" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" fill="none" />
  </g>
)

const Pot = ({ color, w = 62 }) => (
  <g>
    <path d={`M${100 - w} 140 H${100 + w} L${100 + w - 10} 190 Q100 196 ${110 - w} 190Z`} fill={color} />
    <rect x={100 - w - 4} y="134" width={w * 2 + 8} height="14" rx="4" fill={color} />
    <rect x={100 - w - 4} y="134" width={w * 2 + 8} height="14" rx="4" fill="rgba(255,255,255,.18)" />
    <ellipse cx="100" cy="196" rx={w - 8} ry="4" fill="rgba(0,0,0,.08)" />
  </g>
)

export default function PlantArt({ kind = 'leafy', pot = '#c9784f', bg = '#e3efdc', className = '' }) {
  let plant = null
  switch (kind) {
    case 'monstera':
      plant = (
        <g>
          {[
            [100, 140, 0, 1.3], [100, 140, -35, 1.1], [100, 140, 35, 1.1], [100, 140, -65, 0.85], [100, 140, 65, 0.85],
          ].map(([x, y, r, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
              <path d="M0 0 C-30 -10 -34 -50 0 -78 C34 -50 30 -10 0 0Z" fill={G[i % 3]} />
              <path d="M-14 -34 L-3 -34 M14 -34 L3 -34 M-12 -52 L-2 -50 M12 -52 L2 -50" stroke={bg} strokeWidth="5" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )
      break
    case 'snake':
      plant = (
        <g>
          {[[-24, -6, 0.9], [-10, -2, 1.15], [6, 3, 1.3], [22, 8, 1], [36, 12, 0.8]].map(([dx, r, h], i) => (
            <g key={i} transform={`translate(${100 + dx} 142) rotate(${r})`}>
              <path d={`M-9 0 C-12 -${50 * h} -4 -${96 * h} 0 -${104 * h} C4 -${96 * h} 12 -${50 * h} 9 0Z`} fill={G[i % 3]} />
              <path d={`M-9 -20 C-2 -26 2 -26 9 -20 M-10 -45 C-2 -52 3 -52 10 -45`} stroke="#c8de8c" strokeWidth="2.5" fill="none" opacity=".7" />
            </g>
          ))}
        </g>
      )
      break
    case 'succulent':
      plant = (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Leaf key={i} x={100} y={134} r={-75 + i * 30} s={0.7} fill={G[(i + 1) % 4]} />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <Leaf key={'b' + i} x={100} y={132} r={-48 + i * 24} s={0.5} fill={G[(i + 2) % 4]} />
          ))}
          <circle cx="100" cy="112" r="8" fill="#a8d28a" />
        </g>
      )
      break
    case 'cactus':
      plant = (
        <g>
          <rect x="82" y="50" width="36" height="92" rx="18" fill="#3f8a4a" />
          <path d="M82 100 H62 a12 12 0 0 1 -12 -12 V74 a10 10 0 0 1 20 0 V86 H82Z" fill="#58a55c" />
          <path d="M118 90 H136 a12 12 0 0 0 12 -12 V64 a10 10 0 0 0 -20 0 V76 H118Z" fill="#58a55c" />
          {[70, 88, 106, 124].map((y) => (
            <path key={y} d={`M100 ${y} v-6 M92 ${y + 4} l-4 -4 M108 ${y + 4} l4 -4`} stroke="#e9f3c8" strokeWidth="1.8" strokeLinecap="round" />
          ))}
          <circle cx="100" cy="48" r="7" fill="#e88aa0" />
        </g>
      )
      break
    case 'flower':
      plant = (
        <g>
          {[[-30, -14], [0, 0], [30, 14]].map(([dx, r], i) => (
            <g key={i}>
              <path d={`M${100 + dx * 0.4} 140 Q${100 + dx * 0.9} 100 ${100 + dx} ${70 + Math.abs(dx) / 3}`} stroke="#3f8a4a" strokeWidth="4" fill="none" />
              <g transform={`translate(${100 + dx} ${70 + Math.abs(dx) / 3})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cx="0" cy="-14" rx="9" ry="14" fill={i === 1 ? '#f4a6b5' : '#fbd0d9'} transform={`rotate(${a})`} />
                ))}
                <circle r="6" fill="#f7c948" />
              </g>
            </g>
          ))}
          <Leaf x={92} y={138} r={-55} s={0.6} fill={G[1]} />
          <Leaf x={108} y={138} r={55} s={0.6} fill={G[2]} />
        </g>
      )
      break
    case 'herb':
      plant = (
        <g>
          {[-50, -30, -10, 10, 30, 50, -20, 20, 0].map((r, i) => (
            <g key={i} transform={`translate(100 140) rotate(${r})`}>
              <path d={`M0 0 L0 -${40 + (i % 3) * 14}`} stroke="#3f8a4a" strokeWidth="2.5" />
              <ellipse cx="0" cy={-(48 + (i % 3) * 14)} rx="11" ry="15" fill={G[i % 4]} />
            </g>
          ))}
        </g>
      )
      break
    case 'palm':
      plant = (
        <g>
          {[-70, -45, -20, 0, 20, 45, 70].map((r, i) => (
            <g key={i} transform={`translate(100 140) rotate(${r})`}>
              <path d="M0 0 Q-6 -60 0 -100" stroke="#3f8a4a" strokeWidth="3" fill="none" />
              {[-85, -70, -55, -40, -25].map((y) => (
                <g key={y}>
                  <path d={`M0 ${y} l-16 -8`} stroke={G[i % 4]} strokeWidth="5" strokeLinecap="round" />
                  <path d={`M0 ${y} l16 -8`} stroke={G[(i + 1) % 4]} strokeWidth="5" strokeLinecap="round" />
                </g>
              ))}
            </g>
          ))}
        </g>
      )
      break
    case 'rubber':
      plant = (
        <g>
          <path d="M100 140 V50" stroke="#6b3a3a" strokeWidth="5" />
          {[[-30, 120, -60], [30, 105, 60], [-34, 85, -70], [34, 70, 70], [-24, 58, -45], [24, 48, 45], [0, 36, 0]].map(([dx, y, r], i) => (
            <g key={i} transform={`translate(${100 + dx * 0.2} ${y}) rotate(${r})`}>
              <ellipse cx="0" cy="-22" rx="14" ry="26" fill={i % 2 ? '#7a2f3b' : '#5a2430'} />
              <path d="M0 0 V-44" stroke="rgba(255,255,255,.25)" strokeWidth="1.5" />
            </g>
          ))}
        </g>
      )
      break
    case 'pot':
      plant = (
        <g>
          <path d="M100 140 Q92 120 96 100" stroke="#3f8a4a" strokeWidth="3" fill="none" />
          <Leaf x={96} y={104} r={-30} s={0.6} fill={G[2]} />
          <Leaf x={96} y={110} r={30} s={0.55} fill={G[1]} />
        </g>
      )
      break
    default: // leafy
      plant = (
        <g>
          {[-60, -38, -18, 0, 18, 38, 60].map((r, i) => (
            <Leaf key={i} x={100} y={140} r={r} s={1.15 - Math.abs(r) / 160} fill={G[i % 4]} />
          ))}
        </g>
      )
  }
  const bigPot = kind === 'pot'
  return (
    <svg className={'plant-art ' + className} viewBox="0 0 200 210" role="img" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      <rect width="200" height="210" fill={bg} />
      <circle cx="100" cy="110" r="84" fill="rgba(255,255,255,.45)" />
      {plant}
      <Pot color={pot} w={bigPot ? 70 : 56} />
    </svg>
  )
}
