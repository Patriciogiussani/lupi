'use client';
import { motion } from 'framer-motion';

export type LupeState = 'IDLE_HAPPY'|'EXCITED_EATING'|'CURIOUS_SCANNING'|'PLAYFUL_CHEAT'|'ZEN_FASTING'|'THIRSTY_HYDRATED'|'SAD_HUNGRY';

const FUR = '#FDFAF6', SHADE = '#E8E0D5', INK = '#1E1A17';
// Contorno rizado: círculos superpuestos = pelaje de bichón
const curls = (cx: number, cy: number, r: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={r * 0.32} fill={FUR} stroke={INK} strokeWidth={4} />;
  });

export default function LupeAvatar({ state = 'IDLE_HAPPY', size = 260, accessory }: { state?: LupeState; size?: number; accessory?: string }) {
  const happyEyes = state === 'EXCITED_EATING' || state === 'THIRSTY_HYDRATED';
  const closed = state === 'ZEN_FASTING';
  const sad = state === 'SAD_HUNGRY';
  const wink = state === 'PLAYFUL_CHEAT';
  const tilt = state === 'CURIOUS_SCANNING' ? 12 : sad ? -4 : 0;
  const lying = state === 'ZEN_FASTING';

  const Eye = ({ x }: { x: number }) => (happyEyes || closed)
    ? <path d={closed ? `M${x-14} 108 q14 10 28 0` : `M${x-14} 112 q14 -16 28 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    : <g>
        <ellipse cx={x} cy={108} rx={15} ry={sad ? 18 : 16} fill={INK} />
        <circle cx={x + 5} cy={101} r={5} fill="#fff" /><circle cx={x - 5} cy={115} r={2.5} fill="#fff" />
        <motion.rect x={x - 17} y={90} width={34} height={34} fill={FUR}
          animate={{ scaleY: [0, 0, 1, 0, 0] }} style={{ originY: 0 }}
          transition={{ duration: 4, repeat: Infinity, times: [0, .93, .96, .99, 1] }} />
      </g>;

  return (
    <svg viewBox="0 0 300 300" width={size} height={size} role="img" aria-label={`Lupe ${state}`}>
      <ellipse cx={150} cy={278} rx={90} ry={10} fill="#00000018" />
      {/* Cola pompón */}
      <motion.g animate={{ rotate: sad ? [0, 3, 0] : [-14, 14, -14] }} style={{ originX: '70px', originY: '215px' }}
        transition={{ duration: state === 'EXCITED_EATING' ? .4 : 1.6, repeat: Infinity }}>
        <circle cx={52} cy={190} r={30} fill={FUR} stroke={INK} strokeWidth={5} />
        <circle cx={44} cy={182} r={9} fill={SHADE} opacity={.6} />
      </motion.g>
      {/* Cuerpo con respiración */}
      <motion.g animate={{ scaleY: [1, 1.025, 1] }} style={{ originY: '280px' }} transition={{ duration: 3, repeat: Infinity }}>
        <ellipse cx={150} cy={lying ? 235 : 220} rx={lying ? 100 : 68} ry={lying ? 38 : 58} fill={FUR} stroke={INK} strokeWidth={5} />
        {!lying && <><ellipse cx={120} cy={270} rx={18} ry={12} fill={FUR} stroke={INK} strokeWidth={4} />
        <ellipse cx={180} cy={270} rx={18} ry={12} fill={FUR} stroke={INK} strokeWidth={4} /></>}
      </motion.g>
      {/* Cabeza */}
      <motion.g animate={{ y: state === 'EXCITED_EATING' ? [0, -22, 0] : [0, -3, 0], rotate: tilt }}
        style={{ originX: '150px', originY: '150px' }}
        transition={{ duration: state === 'EXCITED_EATING' ? .5 : 3, repeat: Infinity }}>
        {/* Orejas-rizo */}
        <motion.g animate={{ rotate: sad ? 0 : [-2, 2, -2] }} style={{ originX: '90px', originY: '90px' }} transition={{ duration: 2.5, repeat: Infinity }}>
          <ellipse cx={78} cy={125} rx={30} ry={42} fill={FUR} stroke={INK} strokeWidth={5} transform={sad ? 'translate(-4 14)' : ''} />
        </motion.g>
        <ellipse cx={222} cy={125} rx={30} ry={42} fill={FUR} stroke={INK} strokeWidth={5} transform={sad ? 'translate(4 14)' : ''} />
        {curls(150, 105, 68, 14)}
        <circle cx={150} cy={108} r={66} fill={FUR} />
        <path d="M110 70 q10 -12 22 0 M170 66 q10 -12 22 0" stroke={SHADE} strokeWidth={5} fill="none" strokeLinecap="round" />
        <Eye x={118} />
        {wink
          ? <path d="M168 110 q14 -10 28 0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          : <Eye x={182} />}
        {/* Hocico */}
        <ellipse cx={150} cy={134} rx={13} ry={9} fill={INK} />
        <ellipse cx={146} cy={131} rx={4} ry={2.5} fill="#fff" opacity={.8} />
        {sad
          ? <path d="M136 156 q14 -10 28 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          : closed
          ? <path d="M138 150 q12 6 24 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          : <g><path d="M134 146 q16 22 32 0 Z" fill={INK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M142 152 q8 14 16 0 Z" fill="#F29B9B" /></g>}
        {accessory === 'sunglasses' && <g><rect x={96} y={94} width={46} height={26} rx={10} fill={INK} /><rect x={158} y={94} width={46} height={26} rx={10} fill={INK} /><path d="M142 104h16" stroke={INK} strokeWidth={4} /></g>}
        {accessory === 'bow' && <path d="M150 62 l-22 -14 v28 z M150 62 l22 -14 v28 z" fill="#F472B6" stroke={INK} strokeWidth={3} />}
        {accessory === 'crown' && <path d="M115 56 l10 -26 l25 18 l25 -18 l10 26 z" fill="#FFB800" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      </motion.g>
      {/* Efectos por estado */}
      {state === 'EXCITED_EATING' && [0, 1, 2].map(i => (
        <motion.text key={i} x={70 + i * 70} y={60} fontSize={26} animate={{ y: [60, 10], opacity: [1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: i * .5 }}>❤️</motion.text>))}
      {state === 'ZEN_FASTING' && <motion.text x={215} y={170} fontSize={30} fontWeight={800} fill={INK}
        animate={{ y: [170, 140], opacity: [1, 0] }} transition={{ duration: 2.2, repeat: Infinity }}>zZz</motion.text>}
      {state === 'CURIOUS_SCANNING' && <text x={225} y={60} fontSize={44} fontWeight={800} fill={INK}>?</text>}
      {state === 'THIRSTY_HYDRATED' && [0, 1, 2].map(i => (
        <motion.text key={i} x={210 + i * 16} y={150} fontSize={22} animate={{ y: [150, 110], opacity: [1, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * .3 }}>💧</motion.text>))}
      {state === 'PLAYFUL_CHEAT' && <motion.text x={215} y={70} fontSize={30} animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1, repeat: Infinity }}>✨</motion.text>}
      {sad && <text x={215} y={70} fontSize={28}>🍖</text>}
    </svg>
  );
}
