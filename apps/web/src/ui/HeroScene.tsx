// The painted sunset shows at once; the live three.js scene loads on its own and fades in over it.
import { lazy, Suspense, useState } from 'react';
import { ART } from '../lib/content';

const Live = lazy(() => import('./HeroSceneImpl'));

export function HeroScene() {
  const [ready, setReady] = useState(false);
  return (
    <div className="absolute inset-0 overflow-hidden">
      <img src={ART.sunset} alt="" className="absolute inset-0 size-full object-cover" />
      <div className={`absolute inset-0 transition-opacity duration-[1400ms] ${ready ? 'opacity-100' : 'opacity-0'}`}>
        <Suspense fallback={null}><Live onReady={() => setReady(true)} /></Suspense>
      </div>
    </div>
  );
}
