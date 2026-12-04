import { useEffect, useRef, useState } from 'react';

// Presentation only: never writes to XP storage or reward state.
export default function useAnimatedProgress(xp, progress, duration = 1800, initial = {xp:0,progress:0}) {
  const [display, setDisplay] = useState(initial);
  const latest = useRef(initial);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    let start;
    const from = latest.current;
    const target = { xp, progress };
    const update = value => { latest.current = value; setDisplay(value); };
    const finish = () => { cancelAnimationFrame(frame); update(target); };
    const tick = now => {
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      update({ xp: Math.round(from.xp + (xp - from.xp) * ease), progress: from.progress + (progress - from.progress) * ease });
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    const preferenceChanged = () => { if (media.matches) finish(); };
    if (media.matches) finish(); else frame = requestAnimationFrame(tick);
    media.addEventListener('change', preferenceChanged);
    return () => { cancelAnimationFrame(frame); media.removeEventListener('change', preferenceChanged); };
  }, [xp, progress, duration]);
  return display;
}
