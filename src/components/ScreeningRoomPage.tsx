import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useStageImageReady } from '../utils/imagePreload';
import { playSfx } from '../utils/sfx';
import { useSingleTap } from '../utils/singleTap';

const BASE = import.meta.env.BASE_URL;

const DESKTOP_SCREENING_IMAGE_SRC = `${BASE}assets/aistudio/recreate_6e9b067a_2K_ac6d2cde.webp`;
const DESKTOP_IMAGE_WIDTH = 1920;
const DESKTOP_IMAGE_HEIGHT = 1071;
const DESKTOP_IMAGE_ASPECT = DESKTOP_IMAGE_WIDTH / DESKTOP_IMAGE_HEIGHT;

const MOBILE_SCREENING_IMAGE_SRC = `${BASE}assets/aistudio/mobile_preview_screening_room_e6e7c4a8.webp`;
const MOBILE_IMAGE_WIDTH = 1080;
const MOBILE_IMAGE_HEIGHT = 1935;
const MOBILE_IMAGE_ASPECT = MOBILE_IMAGE_WIDTH / MOBILE_IMAGE_HEIGHT;

// Cover fills standard desktop/laptop viewports edge-to-edge while keeping the
// chalkboard, all 6 framed boxes, and row 2 captions completely inside the frame.
const DESKTOP_MIN_COVER_ASPECT = 1.48;
const DESKTOP_MAX_COVER_ASPECT = 1.82;

// Cover fills standard 9:16 mobile viewports edge-to-edge while keeping the
// chalkboard, all 6 yarn frames, and every caption inside the visible frame.
const MOBILE_MIN_COVER_ASPECT = 0.51;
const MOBILE_MAX_COVER_ASPECT = 0.63;

// Match HeroStage's breakpoint so hero and screening room switch to portrait mobile together.
const MOBILE_LAYOUT_MAX_ASPECT = 0.92;

interface BoxRect {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  borderRadius: string;
}

interface ScreeningBoxConfig {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  desktop: BoxRect;
  mobile: BoxRect;
  youtubeUrl?: string;
  youtubeEmbedId?: string;
}

const SCREENING_BOXES: ScreeningBoxConfig[] = [
  {
    id: 'vox-style-explainer',
    number: '01',
    title: 'Vox Style Explainer',
    subtitle: 'Editorial & Info',
    desktop: {
      leftPct: 11.63,
      topPct: 25.52,
      widthPct: 23.98,
      heightPct: 27.86,
      borderRadius: '4.5% / 7.5%',
    },
    mobile: {
      leftPct: 9.11,
      topPct: 17.55,
      widthPct: 40.76,
      heightPct: 14.68,
      borderRadius: '4.5% / 7%',
    },
    youtubeUrl: 'https://youtu.be/rgPs0rq3QY0?si=jeawne9NLsY-LeJ1',
    youtubeEmbedId: 'rgPs0rq3QY0',
  },
  {
    id: 'saas-animation',
    number: '02',
    title: 'SaaS Animation',
    subtitle: 'Product & Mixed Media',
    desktop: {
      leftPct: 38.08,
      topPct: 25.52,
      widthPct: 23.84,
      heightPct: 27.86,
      borderRadius: '4.5% / 7.5%',
    },
    mobile: {
      leftPct: 52.28,
      topPct: 17.59,
      widthPct: 40.69,
      heightPct: 14.68,
      borderRadius: '4.5% / 7%',
    },
    youtubeUrl: 'https://youtu.be/0_36S0oOXqw?si=RasfMfCttH-bxuIE',
    youtubeEmbedId: '0_36S0oOXqw',
  },
  {
    id: 'infused-talking-head',
    number: '03',
    title: 'Infused Talking Head',
    subtitle: 'Video Editing & Graphics',
    desktop: {
      leftPct: 64.24,
      topPct: 25.52,
      widthPct: 23.84,
      heightPct: 27.86,
      borderRadius: '4.5% / 7.5%',
    },
    mobile: {
      leftPct: 8.98,
      topPct: 40.66,
      widthPct: 40.76,
      heightPct: 15.33,
      borderRadius: '4.5% / 7%',
    },
    youtubeUrl: 'https://youtu.be/jc0USSRXQzw',
    youtubeEmbedId: 'jc0USSRXQzw',
  },
  {
    id: 'stop-motion-animation',
    number: '04',
    title: 'Stop-Motion Animation',
    subtitle: 'Puppet & Frame-by-Frame',
    desktop: {
      leftPct: 11.63,
      topPct: 63.8,
      widthPct: 23.98,
      heightPct: 27.08,
      borderRadius: '4.5% / 7.5%',
    },
    mobile: {
      leftPct: 52.28,
      topPct: 40.7,
      widthPct: 40.69,
      heightPct: 15.3,
      borderRadius: '4.5% / 7%',
    },
    youtubeUrl: 'https://youtube.com/shorts/zhLhAiBgrMM?si=muAutZAq_60N-_Z1',
    youtubeEmbedId: 'zhLhAiBgrMM',
  },
  {
    id: 'storytelling-motion',
    number: '05',
    title: 'Storytelling Motion',
    subtitle: 'Narrative Anim & Story',
    desktop: {
      leftPct: 38.08,
      topPct: 63.8,
      widthPct: 23.84,
      heightPct: 27.08,
      borderRadius: '4.5% / 7.5%',
    },
    mobile: {
      leftPct: 8.72,
      topPct: 67.48,
      widthPct: 41.02,
      heightPct: 16.86,
      borderRadius: '4.5% / 7%',
    },
    youtubeUrl: 'https://youtu.be/0fhFIwlfK9I',
    youtubeEmbedId: '0fhFIwlfK9I',
  },
  {
    id: 'song-lyrics-mo-graphs',
    number: '06',
    title: 'Song Lyrics Mo-Graphs',
    subtitle: 'Lyrics & Music Anim',
    desktop: {
      leftPct: 64.24,
      topPct: 63.8,
      widthPct: 23.84,
      heightPct: 27.08,
      borderRadius: '4.5% / 7.5%',
    },
    mobile: {
      leftPct: 52.08,
      topPct: 67.44,
      widthPct: 40.76,
      heightPct: 16.9,
      borderRadius: '4.5% / 7%',
    },
    youtubeUrl: 'https://youtu.be/qZFCcdkIrck?si=aL591Ny-NKDjhaWP',
    youtubeEmbedId: 'qZFCcdkIrck',
  },
];

interface StageDimensions {
  width: number;
  height: number;
  isContained: boolean;
  isMobile: boolean;
}

function computeStageDimensions(viewportWidth: number, viewportHeight: number): StageDimensions {
  if (viewportWidth <= 0 || viewportHeight <= 0) {
    return {
      width: 1440,
      height: 1440 / DESKTOP_IMAGE_ASPECT,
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

interface ScreeningBoxHotspotProps {
  box: ScreeningBoxConfig;
  rect: BoxRect;
  imageSrc: string;
  isMobile: boolean;
  isSelected: boolean;
  onSelect: (box: ScreeningBoxConfig) => void;
}

function ScreeningBoxHotspot({
  box,
  rect,
  imageSrc,
  isMobile,
  isSelected,
  onSelect,
}: ScreeningBoxHotspotProps) {
  const spriteWidthPct = (100 / rect.widthPct) * 100;
  const spriteHeightPct = (100 / rect.heightPct) * 100;
  const spriteLeftPct = (-rect.leftPct / rect.widthPct) * 100;
  const spriteTopPct = (-rect.topPct / rect.heightPct) * 100;
  const tapHandlers = useSingleTap(() => onSelect(box));

  return (
    <button
      type="button"
      aria-label={`${box.number}. ${box.title} — ${box.subtitle}`}
      aria-haspopup="dialog"
      aria-expanded={isSelected}
      {...tapHandlers}
      className="screening-box-hotspot group absolute cursor-pointer border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFE0C9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141313]"
      style={{
        left: `${rect.leftPct}%`,
        top: `${rect.topPct}%`,
        width: `${rect.widthPct}%`,
        height: `${rect.heightPct}%`,
        borderRadius: rect.borderRadius,
      }}
    >
      {/* Invisible extended tap/click zone covering the caption directly beneath each frame */}
      <span
        aria-hidden="true"
        className={`pointer-events-auto absolute inset-x-0 top-0 ${
          isMobile ? '-bottom-[30%]' : '-bottom-[26%]'
        }`}
      />

      {/* Pixel-aligned yarn frame sprite: hidden at rest so the reference image is 100% untouched, lifting softly on desktop hover or press */}
      <span
        aria-hidden="true"
        className="hotspot-sprite pointer-events-none relative block h-full w-full overflow-hidden"
        style={{ borderRadius: rect.borderRadius }}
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

      <span className="sr-only">
        {box.number}. {box.title} ({box.subtitle})
      </span>
    </button>
  );
}

interface ScreeningRoomPageProps {
  sectionRef?: React.RefObject<HTMLElement | null>;
}

export default function ScreeningRoomPage({ sectionRef }: ScreeningRoomPageProps) {
  const localRef = useRef<HTMLElement | null>(null);
  const [imageError, setImageError] = useState(false);
  const [selectedBox, setSelectedBox] = useState<ScreeningBoxConfig | null>(null);
  const [stageSize, setStageSize] = useState<StageDimensions>(() =>
    typeof window !== 'undefined'
      ? computeStageDimensions(window.innerWidth, window.innerHeight)
      : {
          width: 1440,
          height: 1440 / DESKTOP_IMAGE_ASPECT,
          isContained: false,
          isMobile: false,
        },
  );

  const screeningImageSrc = stageSize.isMobile
    ? MOBILE_SCREENING_IMAGE_SRC
    : DESKTOP_SCREENING_IMAGE_SRC;
  const isImageReady = useStageImageReady(screeningImageSrc);
  const closeModalTapHandlers = useSingleTap(() => {
    playSfx('close');
    setSelectedBox(null);
  });

  useEffect(() => {
    setImageError(false);
  }, [stageSize.isMobile]);

  const setCombinedRef = (node: HTMLElement | null) => {
    localRef.current = node;
    if (sectionRef) {
      sectionRef.current = node;
    }
  };

  useLayoutEffect(() => {
    const el = localRef.current;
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

  useEffect(() => {
    if (!selectedBox) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        playSfx('close');
        setSelectedBox(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBox]);

  return (
    <section
      id="screening-room"
      ref={setCombinedRef}
      aria-label="The Screening Room — 6 Handcrafted Films and Motion Reels"
      className="relative flex h-dvh w-full snap-start items-center justify-center overflow-hidden bg-[#121010] select-none"
    >
      <div className="sr-only">
        <h2>The Screening Room — 6 Handcrafted Films &amp; Motion Reels</h2>
        <ul>
          <li>01. Vox Style Explainer — Editorial &amp; Info</li>
          <li>02. SaaS Animation — Product &amp; Mixed Media</li>
          <li>03. Infused Talking Head — Video Editing &amp; Graphics</li>
          <li>04. Stop-Motion Animation — Puppet &amp; Frame-by-Frame</li>
          <li>05. Storytelling Motion — Narrative Anim &amp; Story</li>
          <li>06. Song Lyrics Mo-Graphs — Lyrics &amp; Music Anim</li>
        </ul>
      </div>
      {/* Ambient matching backdrop visible only when viewport aspect falls outside cover bounds */}
      {stageSize.isContained && !imageError && isImageReady && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            key={`bg-${screeningImageSrc}`}
            src={screeningImageSrc}
            alt=""
            draggable={false}
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full scale-110 object-cover opacity-30 blur-2xl brightness-50"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(12,10,10,0.9)_100%)]" />
        </div>
      )}

      {/* Aspect-locked stage preserving every detail, texture, and exact placement of the 6 boxes */}
      <div
        className="relative shrink-0 overflow-hidden bg-[#141212] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        style={{
          width: `${stageSize.width}px`,
          height: `${stageSize.height}px`,
        }}
      >
        {!imageError ? (
          <img
            key={screeningImageSrc}
            src={screeningImageSrc}
            alt={
              stageSize.isMobile
                ? 'Mobile portrait layout of The Screening Room: 6 Handcrafted Films and Motion Reels arranged in a 2x3 grid of yarn-framed cards pinned to a dark chalkboard surrounded by yarn shelves — Vox Style Explainer, SaaS Animation, Infused Talking Head, Stop-Motion Animation, Storytelling Motion, and Song Lyrics Mo-Graphs'
                : 'The Screening Room: 6 Handcrafted Films and Motion Reels pinned to a dark chalkboard surrounded by yarn shelves — Vox Style Explainer, SaaS Animation, Infused Talking Head, Stop-Motion Animation, Storytelling Motion, and Song Lyrics Mo-Graphs'
            }
            draggable={false}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`pointer-events-none block h-full w-full object-cover select-none transition-opacity duration-150 ${
              isImageReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#181515] p-8 text-center text-[#F2E2CE]">
            <h2 className="font-[var(--font-display)] text-4xl font-semibold tracking-tight">
              The Screening Room
            </h2>
            <p className="mt-2 text-base text-[#C78577]">6 Handcrafted Films &amp; Motion Reels</p>
          </div>
        )}

        {/* 6 pixel-aligned interactive box hotspots */}
        {SCREENING_BOXES.map((box) => (
          <ScreeningBoxHotspot
            key={box.id}
            box={box}
            rect={stageSize.isMobile ? box.mobile : box.desktop}
            imageSrc={screeningImageSrc}
            isMobile={stageSize.isMobile}
            isSelected={selectedBox?.id === box.id}
            onSelect={(clickedBox) => {
              playSfx('open');
              setSelectedBox(clickedBox);
            }}
          />
        ))}
      </div>

      {/* Screening player or work-under-progress dialog when a box is clicked */}
      {selectedBox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="screening-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0909]/82 p-4 backdrop-blur-sm select-text sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              playSfx('close');
              setSelectedBox(null);
            }
          }}
        >
          {selectedBox.youtubeEmbedId ? (
            <div className="flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#EFE0C9]/18 bg-[#191616] text-[#F2E2CE] shadow-[0_32px_90px_rgba(0,0,0,0.82)]">
              <div className="flex items-center justify-between gap-3 border-b border-[#EFE0C9]/12 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <p className="truncate text-xs text-[#C79A8B]">
                    <span className="tabular-nums">{selectedBox.number}.</span> {selectedBox.subtitle}
                  </p>
                  <h3
                    id="screening-modal-title"
                    className="truncate font-[var(--font-display)] text-base font-semibold tracking-tight text-[#F6E8D8] sm:text-xl"
                  >
                    {selectedBox.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
                  {selectedBox.youtubeUrl && (
                    <a
                      href={selectedBox.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playSfx('press')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#7F202B] px-3 py-2 text-xs font-medium text-[#F7ECE0] transition-colors hover:bg-[#962835] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFE0C9] whitespace-nowrap shrink-0 sm:min-h-0 sm:px-3.5 sm:text-sm"
                    >
                      <span className="sm:hidden">YouTube</span>
                      <span className="hidden sm:inline">Watch on YouTube</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    {...closeModalTapHandlers}
                    aria-label="Close video player"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#EFE0C9]/12 bg-[#231E1E] text-[#E6D4C0] transition-colors hover:bg-[#2F2828] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFE0C9] sm:h-9 sm:w-9"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${selectedBox.youtubeEmbedId}?rel=0&autoplay=1`}
                  title={`${selectedBox.number}. ${selectedBox.title}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          ) : (
            <div className="relative w-full max-w-md rounded-2xl border border-[#EFE0C9]/18 bg-[#191616] p-6 text-[#F2E2CE] shadow-[0_28px_80px_rgba(0,0,0,0.78)] sm:p-7">
              <button
                type="button"
                {...closeModalTapHandlers}
                aria-label="Close message"
                className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#EFE0C9]/12 bg-[#231E1E] text-[#E6D4C0] transition-colors hover:bg-[#2F2828] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFE0C9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="pr-10">
                <p className="text-xs text-[#C79A8B]">
                  <span className="tabular-nums">{selectedBox.number}.</span> {selectedBox.title} ·{' '}
                  {selectedBox.subtitle}
                </p>
                <h3
                  id="screening-modal-title"
                  className="mt-2 font-[var(--font-display)] text-2xl font-semibold tracking-tight text-[#F6E8D8]"
                >
                  Work in Progress
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#DFCEBC]">
                  Work in progress — I will be adding my projects soon.
                </p>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  {...closeModalTapHandlers}
                  className="cursor-pointer rounded-lg bg-[#7F202B] px-5 py-2 text-sm font-medium text-[#F7ECE0] transition-colors hover:bg-[#962835] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EFE0C9] whitespace-nowrap shrink-0"
                >
                  Got it
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
