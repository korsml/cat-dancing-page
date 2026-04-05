import { useState, useCallback } from 'react';

export default function AnimationControls({
  isPlaying,
  togglePlay,
  currentMode,
  nextMode,
  speed,
  adjustSpeed,
  isMuted,
  toggleMute,
  soundReady,
  hitDrum,
}) {
  const [drumActive, setDrumActive] = useState(false);

  const handleDrum = useCallback(() => {
    hitDrum();
    setDrumActive(true);
    setTimeout(() => setDrumActive(false), 150);
  }, [hitDrum]);
  return (
    <div className="controls">
      <h1 className="title">
        <span className="title-cat">🐱</span> 고양이 댄스
      </h1>
      <p className="subtitle">
        {isPlaying
          ? `${currentMode.icon} ${currentMode.label} 중...`
          : '⏸ 일시정지'}
      </p>

      <div className="btn-row">
        {/* 시작/정지 */}
        <button
          className={`btn btn--primary ${isPlaying ? 'btn--pause' : 'btn--play'}`}
          onClick={togglePlay}
          aria-label={isPlaying ? '애니메이션 정지' : '애니메이션 시작'}
        >
          {isPlaying ? '⏸ 정지' : '▶ 시작'}
        </button>

        {/* 댄스 모드 변경 */}
        <button
          className="btn btn--secondary"
          onClick={nextMode}
          aria-label="댄스 모드 변경"
        >
          🔀 모드 변경
        </button>

        {/* 음악 뮤트 토글 */}
        <button
          className={`btn btn--music ${isMuted ? 'btn--muted' : ''}`}
          onClick={toggleMute}
          aria-label={isMuted ? '음악 켜기' : '음악 끄기'}
          title={isMuted ? '음악 켜기' : '음악 끄기'}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>

        {/* 드럼 히트 버튼 */}
        <button
          className={`btn btn--drum ${drumActive ? 'btn--drum-active' : ''}`}
          onClick={handleDrum}
          disabled={!isPlaying}
          aria-label="드럼 치기"
          title="드럼 치기"
        >
          🥁
        </button>
      </div>

      {/* 속도 조절 */}
      <div className="speed-row">
        <span className="speed-label">속도 / BPM</span>
        <button
          className="btn btn--icon"
          onClick={() => adjustSpeed(-0.2)}
          aria-label="속도 감소"
          disabled={speed <= 0.3}
        >
          −
        </button>
        <span className="speed-value">{speed.toFixed(1)}x</span>
        <button
          className="btn btn--icon"
          onClick={() => adjustSpeed(0.2)}
          aria-label="속도 증가"
          disabled={speed >= 3}
        >
          +
        </button>
      </div>

      {/* 소리 활성화 힌트 */}
      {isPlaying && !isMuted && !soundReady && (
        <p className="sound-hint">🎵 버튼을 클릭하면 음악이 시작돼요</p>
      )}
    </div>
  );
}
