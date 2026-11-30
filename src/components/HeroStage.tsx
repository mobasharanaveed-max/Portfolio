import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PortfolioSection } from '../data/portfolioData';
import { useStageImageReady } from '../utils/imagePreload';
import { playSfx } from '../utils/sfx';
import { useSingleTap } from '../utils/singleTap';

const BASE = import.meta.env.BASE_URL;

const DESKTOP_HERO_IMAGE_SRC = `${BASE}assets/hero/hero-poster.webp`;
const DESKTOP_HERO_VIDEO_MP4 = `${BASE}assets/hero/hero-desktop.mp4`;
const DESKTOP_HERO_VIDEO_WEBM = `${BASE}assets/hero/hero-desktop.webm`;
const DESKTOP_IMAGE_WIDTH = 1280;
const DESKTOP_IMAGE_HEIGHT = 720;
const DESKTOP_IMAGE_ASPECT = DESKTOP_IMAGE_WIDTH / DESKTOP_IMAGE_HEIGHT;

const MOBILE_HERO_IMAGE_SRC = `${BASE}assets/aistudio/image_257b689d.webp`;
const MOBILE_IMAGE_WIDTH = 768;
const MOBILE_IMAGE_HEIGHT = 1376;
const MOBILE_IMAGE_ASPECT = MOBILE_IMAGE_WIDTH / MOBILE_IMAGE_HEIGHT;

// Cover fills standard desktop/laptop viewports edge-to-edge while keeping all
// knitted buttons, typography, and the felt character inside the visible frame.
const DESKTOP_MIN_COVER_ASPECT = 1.44;
const DESKTOP_MAX_COVER_ASPECT = 1.88;

// Cover fills standard 9:16 mobile viewports edge-to-edge while preventing horizontal
// clipping of MOBASHARA NAVEED or VIEW MY WORK on taller smartphone screens.
const MOBILE_MIN_COVER_ASPECT = 0.52;
const MOBILE_MAX_COVER_ASPECT = 0.67;

// Switch to the portrait mobile hero composition on portrait mobile/narrow viewports.
const MOBILE_LAYOUT_MAX_ASPECT = 0.92;

interface KnittedButtonConfig {
  id: string;
  label: string;
  section: PortfolioSection;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  borderRadius: string;
}

const DESKTOP_HERO_CTA_BUTTON: KnittedButtonConfig = {
  id: 'cta-view-work',
  label: 'View My Work',
  section: 'work',
  leftPct: 9.6,
  topPct: 86.1,
  widthPct: 20.3,
  heightPct: 10.0,
  borderRadius: '16% / 50%',
};

const MOBILE_HERO_CTA_BUTTON: KnittedButtonConfig = {
  id: 'mobile-cta-view-work',
  label: 'View My Work',
  section: 'work',
  leftPct: 6.38,
  topPct: 79.72,
  widthPct: 39.19,
  heightPct: 5.53,
  borderRadius: '13% / 50%',
};

interface StageDimensions {
  width: number;
  height: number;
  isContained: boolean;
  isMobile: boolean;
}

function computeStageDimensions(viewportWidth: number, viewportHeight: number): StageDimensions {
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return {
      width: DESKTOP_IMAGE_WIDTH,
      height: DESKTOP_IMAGE_HEIGHT,
      isContained: false,
      isMobile: false,
    };
  }

  const viewportAspect = viewportWidth / viewportHeight;
  const isMobile = viewportAspect < MOBILE_LAYOUT_MAX_ASPECT;

  const imageAspect = isMobile ? MOBILE_IMAGE_ASPECT : DESKTOP_IMAGE_ASPECT;
  const minCoverAspect = isMobile ? MOBILE_MIN_COVER_ASPECT : DESKTOP_MIN_COVER_ASPECT;
  const maxCoverAspect = isMobile ? MOBILE_MAX_COVER_ASPECT : DESKTOP_MAX_COVER_ASPECT;
  const shouldCover = viewportAspect >= minCoverAspect && viewportAspect <= maxCoverAspect;

  if (shouldCover) {
    if (viewportAspect > imageAspect) {
      return {
        width: viewportWidth,
        height: viewportWidth / imageAspect,
        isContained: false,
        isMobile,
      };
    }
    return {
      width: viewportHeight * imageAspect,
      height: viewportHeight,
      isContained: false,
      isMobile,
    };
  }

  if (viewportAspect > imageAspect) {
    return {
      width: viewportHeight * imageAspect,
      height: viewportHeight,
      isContained: true,
      isMobile,
    };
  }

  return {
    width: viewportWidth,
    height: viewportWidth / imageAspect,
    isContained: true,
    isMobile,
  };
}

interface KnittedHotspotProps {
  button: KnittedButtonConfig;
  imageSrc: string;
  isActive: boolean;
  onSelect: (section: PortfolioSection) => void;
}

function KnittedHotspot({ button, imageSrc, isActive, onSelect }: KnittedHotspotProps) {
  const spriteWidthPct = (100 / button.widthPct) * 100;
  const spriteHeightPct = (100 / button.heightPct) * 100;
  const spriteLeftPct = (-button.leftPct / button.widthPct) * 100;
  const spriteTopPct = (-button.topPct / button.heightPct) * 100;

  const tapHandlers = useSingleTap(() => {
    playSfx('press');
    onSelect(button.section);
  });

  return (
    <button
      type="button"
      aria-label={button.label}
      {...tapHandlers}
      className="knitted-hotspot group absolute cursor-pointer border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F3DEC8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B0608]"
      style={{
        left: `${button.leftPct}%`,
        top: `${button.topPct}%`,
        width: `${button.widthPct}%`,
        height: `${button.heightPct}%`,
        borderRadius: button.borderRadius,
      }}
    >
      {/* Expanded invisible tap target on compact viewports without shifting the knitted patch */}
      <span
        aria-hidden="true"
        className="pointer-events-auto absolute -inset-x-2 -inset-y-2.5 sm:inset-0"
      />

      {/* Pixel-aligned knitted patch sprite: invisible at rest so the reference image is 100% untouched, lifting softly on desktop hover or press */}
      <span
        aria-hidden="true"
        className="hotspot-sprite pointer-events-none relative block h-full w-full overflow-hidden"
        style={{ borderRadius: button.borderRadius }}
      >
        <img
          key={imageSrc}
          src={imageSrc}
          alt=""
          draggable={false}
          decoding="async"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute max-w-none select-none"
          style={{
            width: `${spriteWidthPct}%`,
            height: `${spriteHeightPct}%`,
            left: `${spriteLeftPct}%`,
            top: `${spriteTopPct}%`,
          }}
        />
      </span>

      <span className="sr-only">{button.label}</span>
    </button>
  );
}

interface HeroStageProps {
  onSelectSection: (section: PortfolioSection) => void;
}

export default function HeroStage({ onSelectSection }: HeroStageProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [imageError, setImageError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [stageSize, setStageSize] = useState<StageDimensions>(() =>
    typeof window !== 'undefined'
      ? computeStageDimensions(window.innerWidth, window.innerHeight)
      : {
          width: DESKTOP_IMAGE_WIDTH,
          height: DESKTOP_IMAGE_HEIGHT,
          isContained: false,
          isMobile: false,
        },
  );

  const heroImageSrc = stageSize.isMobile ? MOBILE_HERO_IMAGE_SRC : DESKTOP_HERO_IMAGE_SRC;
  const isImageReady = useStageImageReady(heroImageSrc);

  useEffect(() => {
    setImageError(false);
    setVideoError(false);
    setVideoPlaying(false);
  }, [stageSize.isMobile]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(query.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  // Pause the hero video when the hero is scrolled out of view (battery/data).
  useEffect(() => {
    const video = videoRef.current;
    const section = containerRef.current;
    if (!video || !section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [stageSize.isMobile, prefersReducedMotion, videoError]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      setStageSize(computeStageDimensions(rect.width, rect.height));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const showHeroVideo = !stageSize.isMobile && !prefersReducedMotion && !videoError;

  return (
    <section
      id="hero"
      ref={containerRef}
      aria-label="Mobashara Naveed — Motion Designer and Puppeteer"
      className="relative flex h-dvh w-full snap-start items-center justify-center overflow-hidden bg-[#160507] select-none"
    >
      {/* Real HTML text matching the artwork, for search engines and screen readers. Visual text remains in the felt artwork until a full visual HTML rebuild is approved. */}
      <div className="sr-only">
        <h1>Mobashara Naveed — Motion Designer &amp; Puppeteer</h1>
        <p>
          Motion designer, editor, and visual storyteller blending tactile stop-motion, puppetry
          aesthetics, and digital motion. Kinetic typography, SaaS and digital explainers,
          editorial and storytelling videos, stop-motion aesthetics and puppetry, video editing
          and sound.
        </p>
      </div>
      {/* Ambient velvet curtain bleed visible only when viewport aspect falls outside cover bounds */}
      {stageSize.isContained && !imageError && isImageReady && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            key={`bg-${heroImageSrc}`}
            src={heroImageSrc}
            alt=""
            draggable={false}
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full scale-110 object-cover opacity-35 blur-2xl brightness-50"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(14,3,5,0.88)_100%)]" />
        </div>
      )}

      {/* Aspect-locked hero stage guaranteeing exact alignment of all textures and interactive buttons */}
      <div
        className="relative shrink-0 overflow-hidden bg-[#1D080A] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        style={{
          width: `${stageSize.width}px`,
          height: `${stageSize.height}px`,
        }}
      >
        {!imageError ? (
          showHeroVideo ? (
            <>
              {/* High-quality poster stays visible until the video is truly playing,
                  so there is no low-quality first-seconds dip on load. */}
              <img
                src={DESKTOP_HERO_IMAGE_SRC}
                alt=""
                aria-hidden="true"
                draggable={false}
                decoding="sync"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 block h-full w-full object-cover select-none"
              />
              <video
                ref={videoRef}
                key="hero-video"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label="Animated stop-motion wool felt workshop featuring Mobashara Naveed puppet in a green knitted sweater, red velvet theater curtains, miniature puppets, yarn spools, and knitted View My Work button"
                onPlaying={() => setVideoPlaying(true)}
                onError={() => setVideoError(true)}
                className={`pointer-events-none absolute inset-0 block h-full w-full object-cover select-none transition-opacity duration-300 ${
                  videoPlaying ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <source src={DESKTOP_HERO_VIDEO_MP4} type="video/mp4" />
                <source src={DESKTOP_HERO_VIDEO_WEBM} type="video/webm" />
              </video>
            </>
          ) : (
            <img
              key={heroImageSrc}
              src={heroImageSrc}
              alt={
                stageSize.isMobile
                  ? 'Portrait stop-motion wool felt workshop featuring Mobashara Naveed puppet in a green knitted sweater seated beside a sunlit workbench with miniature puppets, yarn spools, red velvet theater curtains with rigging pulleys, and knitted View My Work button'
                  : 'Stop-motion wool felt workshop featuring Mobashara Naveed puppet in a green knitted sweater, red velvet theater curtains, miniature puppets, yarn spools, and knitted View My Work button'
              }
              draggable={false}
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="pointer-events-none block h-full w-full object-cover select-none"
            />
          )
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#350D12] via-[#1C0B0D] to-[#120708] p-8 text-center text-[#F2E2CE]">
            <h1 className="font-[var(--font-display)] text-4xl font-semibold tracking-tight">
              Mobashara Naveed
            </h1>
            <p className="mt-2 text-base text-[#D7B9A5]">Motion Designer &amp; Puppeteer</p>
          </div>
        )}


        {stageSize.isMobile ? (
          /* Knitted primary call-to-action button aligned directly over the portrait artwork */
          <KnittedHotspot
            button={MOBILE_HERO_CTA_BUTTON}
            imageSrc={MOBILE_HERO_IMAGE_SRC}
            isActive={false}
            onSelect={onSelectSection}
          />
        ) : (
          /* Knitted primary call-to-action button below the embroidered title */
          <KnittedHotspot
            button={DESKTOP_HERO_CTA_BUTTON}
            imageSrc={DESKTOP_HERO_IMAGE_SRC}
            isActive={false}
            onSelect={onSelectSection}
          />
        )}
      </div>
    </section>
  );
}
