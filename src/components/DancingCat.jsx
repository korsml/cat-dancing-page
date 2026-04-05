import catSvg from '../assets/images/cat.svg';
import '../styles/animations.css';

const NOTES = ['♩', '♪', '♫', '♬'];

export default function DancingCat({ animationStyle, isPlaying }) {
  return (
    <div className="stage">
      {/* 배경 펄스 링 */}
      {isPlaying && (
        <>
          <div className="pulse-ring pulse-ring--1" />
          <div className="pulse-ring pulse-ring--2" />
        </>
      )}

      {/* 무대 조명 */}
      <div className="spotlight" />

      {/* 음표 파티클 */}
      {isPlaying &&
        NOTES.map((note, i) => (
          <span
            key={i}
            className="music-note"
            style={{
              left: `${15 + i * 20}%`,
              animationDelay: `${i * 0.4}s`,
              fontSize: `${1.2 + (i % 2) * 0.4}rem`,
            }}
          >
            {note}
          </span>
        ))}

      {/* 고양이 */}
      <div className="cat-wrapper" style={animationStyle}>
        <img src={catSvg} alt="춤추는 고양이" className="cat-image" />
      </div>

      {/* 그림자 */}
      <div className={`cat-shadow ${isPlaying ? 'cat-shadow--active' : ''}`} />
    </div>
  );
}
