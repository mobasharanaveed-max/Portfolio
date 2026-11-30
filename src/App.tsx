/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import HeroStage from './components/HeroStage';
import LeatherStrapDivider from './components/LeatherStrapDivider';
import ScreeningRoomPage from './components/ScreeningRoomPage';
import type { PortfolioSection } from './data/portfolioData';
import { preloadStageImages } from './utils/imagePreload';

const BASE = import.meta.env.BASE_URL;

const HERO_IMAGES = {
  desktop: `${BASE}assets/hero/hero-poster.webp`,
  mobile: `${BASE}assets/aistudio/image_257b689d.webp`,
} as const;

export default function App() {
  const screeningRoomRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Preload only the hero image for the current viewport. Other stage
    // images load when their section mounts via useStageImageReady, so
    // mobile visitors do not download desktop artwork and vice versa.
    const isMobileViewport =
      window.innerHeight > 0 && window.innerWidth / window.innerHeight < 0.92;
    preloadStageImages([isMobileViewport ? HERO_IMAGES.mobile : HERO_IMAGES.desktop]);
  }, []);

  const handleSelectSection = (section: PortfolioSection) => {
    if (section === 'work') {
      screeningRoomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <main className="h-dvh w-full snap-y snap-proximity overflow-x-hidden overflow-y-auto scroll-smooth bg-[#160507]">
        <HeroStage onSelectSection={handleSelectSection} />
        <LeatherStrapDivider />
        <ScreeningRoomPage sectionRef={screeningRoomRef} />
      </main>
    </>
  );
}
