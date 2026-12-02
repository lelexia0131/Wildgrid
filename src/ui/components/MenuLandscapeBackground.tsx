import { art } from '../../assets/art';
import '../styles/menu-landscape.css';

export function MenuLandscapeBackground({ scene }: { scene: 'diary' | 'survival' }) {
  return <div className="menu-landscape-background" data-scene={scene} aria-hidden="true"><img src={scene === 'diary' ? art.backgrounds.diary : art.backgrounds.survival} alt="" draggable={false}/></div>;
}
