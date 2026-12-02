import { art } from '../../assets/art';
import { useHeroMotion } from '../hooks/useHeroMotion';

export function HeroArt() {
  const running = useHeroMotion();
  return <picture className="home-landscape" aria-hidden="true">
    <source media="(orientation: portrait)" srcSet={art.modelScene(running ? 'home-motion-portrait' : 'home-portrait')}/>
    <img className="hero-art" data-motion={running ? 'running' : 'paused'}
      src={art.modelScene(running ? 'home-motion' : 'home')}
      alt="" fetchPriority={running ? 'auto' : 'high'} decoding="async" draggable={false}/>
  </picture>;
}
