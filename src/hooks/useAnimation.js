import { useState, useCallback } from 'react';

const DANCE_MODES = [
  { id: 'dance',  label: '댄스',  icon: '💃', duration: '0.8s' },
  { id: 'shake',  label: '쉐이크', icon: '🕺', duration: '0.6s' },
  { id: 'spin',   label: '스핀',  icon: '🌀', duration: '1.2s' },
  { id: 'bounce', label: '점프',  icon: '⬆️', duration: '0.9s' },
];

export function useAnimation() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [modeIndex, setModeIndex] = useState(0);
  const [speed, setSpeed] = useState(1);

  const currentMode = DANCE_MODES[modeIndex];

  const togglePlay = useCallback(() => setIsPlaying(prev => !prev), []);

  const nextMode = useCallback(() => {
    setModeIndex(prev => (prev + 1) % DANCE_MODES.length);
  }, []);

  const adjustSpeed = useCallback((delta) => {
    setSpeed(prev => Math.min(3, Math.max(0.3, parseFloat((prev + delta).toFixed(1)))));
  }, []);

  const animationStyle = isPlaying
    ? {
        animationName: currentMode.id,
        animationDuration: `${parseFloat(currentMode.duration) / speed}s`,
        animationTimingFunction: 'ease-in-out',
        animationIterationCount: 'infinite',
      }
    : {
        animationName: 'idle-float',
        animationDuration: '2s',
        animationTimingFunction: 'ease-in-out',
        animationIterationCount: 'infinite',
      };

  return {
    isPlaying,
    togglePlay,
    currentMode,
    nextMode,
    speed,
    adjustSpeed,
    DANCE_MODES,
    animationStyle,
  };
}
