const BASE = import.meta.env.BASE_URL;

const LEATHER_STRAP_IMAGE_SRC = `${BASE}assets/aistudio/image_a2acce8a.webp`;

export default function LeatherStrapDivider() {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className="relative z-20 h-[26px] w-full shrink-0 overflow-hidden bg-[#2B1C14] shadow-[0_10px_22px_rgba(0,0,0,0.85),0_-6px_16px_rgba(0,0,0,0.72)] select-none sm:h-[32px] lg:h-[36px]"
    >
      {/* Fallback stitched leather appearance if the image asset is still loading or unavailable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border-y border-black/60 bg-gradient-to-b from-[#4C3629] via-[#2F1F16] to-[#1A100B]"
      >
        <div className="absolute inset-x-0 top-1/2 h-0 -translate-y-1/2 border-t-2 border-dashed border-[#E6DAC7]/85 drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]" />
      </div>

      {/* Exact pebbled dark brown leather strap with center cream saddle-stitching cropped cleanly from the reference texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-repeat-x"
        style={{
          backgroundImage: `url('${LEATHER_STRAP_IMAGE_SRC}')`,
          backgroundPosition: 'center 49.7%',
          backgroundSize: 'auto 292%',
        }}
      />

      {/* Subtle studio bevel shading so the strap binds cleanly against adjacent dark velvet and chalkboard sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,235,214,0.22),inset_0_-2px_4px_rgba(0,0,0,0.72)]"
      />
    </div>
  );
}
