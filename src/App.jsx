import Layout from './components/Layout';
import DancingCat from './components/DancingCat';
import AnimationControls from './components/AnimationControls';
import { useAnimation } from './hooks/useAnimation';
import { useMusic } from './hooks/useMusic';
import './styles/global.css';
import './App.css';

export default function App() {
  const animation = useAnimation();
  const music = useMusic(animation.isPlaying, animation.currentMode.id, animation.speed);

  return (
    <Layout>
      <div className="card">
        <DancingCat
          animationStyle={animation.animationStyle}
          isPlaying={animation.isPlaying}
        />
        <AnimationControls
          isPlaying={animation.isPlaying}
          togglePlay={animation.togglePlay}
          currentMode={animation.currentMode}
          nextMode={animation.nextMode}
          speed={animation.speed}
          adjustSpeed={animation.adjustSpeed}
          isMuted={music.isMuted}
          toggleMute={music.toggleMute}
          soundReady={music.soundReady}
          hitDrum={music.hitDrum}
        />
      </div>
    </Layout>
  );
}
