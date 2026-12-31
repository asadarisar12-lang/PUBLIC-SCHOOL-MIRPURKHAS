import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_GALLERY_SECTION } from '../data/psmSectionDefaults';
import type { GallerySectionOverride } from '../utils/adminAuthHelpers';
import { ResilientImage } from './ResilientImage';

interface GallerySectionProps {
  onExploreSchool: () => void;
  onOpenAdmissions: () => void;
  onOpenGalleryLightbox: (items: { src: string; caption: string }[], index: number) => void;
  liveGallery?: GallerySectionOverride | null;
}

export function GallerySection({
  onExploreSchool,
  onOpenAdmissions,
  onOpenGalleryLightbox,
  liveGallery,
}: GallerySectionProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const kicker = liveGallery?.kicker?.trim() || DEFAULT_GALLERY_SECTION.kicker;
  const heading = liveGallery?.heading?.trim() || DEFAULT_GALLERY_SECTION.heading;
  const subtitle = liveGallery?.subtitle?.trim() || DEFAULT_GALLERY_SECTION.subtitle;
  const footerText = liveGallery?.footerText?.trim() || DEFAULT_GALLERY_SECTION.footerText;
  const items =
    liveGallery?.items && liveGallery.items.length > 0
      ? liveGallery.items
      : DEFAULT_GALLERY_SECTION.items;

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const GALLERY_SPEED = 0.8;
    let offset = 0;
    let velocity = 0;
    let isDragging = false;
    let dragTravel = 0;
    let startX = 0;
    let startOffset = 0;
    let lastPointerX = 0;
    let lastTime = 0;
    let downTarget: Element | null = null;
    let rafId = 0;

    const wrapOffset = () => {
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth <= 0) return;
      while (offset <= -halfWidth) offset += halfWidth;
      while (offset > 0) offset -= halfWidth;
    };

    const tick = () => {
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (!isDragging) {
          if (Math.abs(velocity) > 0.1) {
            offset += velocity;
            velocity *= 0.95;
          } else {
            velocity = 0;
            offset -= GALLERY_SPEED;
          }
        }
        wrapOffset();
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') e.preventDefault();
      isDragging = true;
      velocity = 0;
      dragTravel = 0;
      startX = e.clientX;
      startOffset = offset;
      lastPointerX = e.clientX;
      lastTime = performance.now();
      downTarget = (e.target as HTMLElement | null)?.closest('[data-gallery-index]') ?? null;
      viewport.style.cursor = 'grabbing';
      try {
        viewport.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture failures on unsupported devices
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      const dx = e.clientX - lastPointerX;
      dragTravel += Math.abs(dx);
      velocity = (dx / dt) * 16;
      offset = startOffset + (e.clientX - startX);
      lastPointerX = e.clientX;
      lastTime = now;
      wrapOffset();
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      viewport.style.cursor = 'grab';
      try {
        if (viewport.hasPointerCapture(e.pointerId)) {
          viewport.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      if (dragTravel < 6 && downTarget) {
        const idx = parseInt(downTarget.getAttribute('data-gallery-index') || '0', 10);
        if (!Number.isNaN(idx)) {
          onOpenGalleryLightbox(items, idx);
        }
      }
      downTarget = null;
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        offset -= e.deltaX * 0.85;
        velocity = -e.deltaX * 0.22;
        wrapOffset();
      }
    };

    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove);
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(rafId);
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('pointermove', onPointerMove);
      viewport.removeEventListener('pointerup', endDrag);
      viewport.removeEventListener('pointercancel', endDrag);
      viewport.removeEventListener('wheel', onWheel);
    };
  }, [onOpenGalleryLightbox, items]);

  return (
    <section
      id="view-gallery"
      className="flex-1 flex flex-col justify-between py-8 gap-6 gallery-entrance bg-surface"
    >
      {/* Centered Heading */}
      <div className="max-w-[1260px] w-full mx-auto px-4 md:px-8 text-center flex flex-col items-center gap-2 pt-4">
        <span className="font-label text-label-sm uppercase text-on-surface-variant">
          {kicker}
        </span>
        <h2 className="font-display text-display-xl-mobile md:text-[42px] xl:text-[52px] font-black leading-[1.02] uppercase text-on-surface text-balance">
          {heading}
        </h2>
        <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
          {subtitle}
        </p>
      </div>

      {/* Curved-Mask Horizontal Draggable Marquee */}
      <div aria-label="Life at PSM Photo Marquee" className="relative w-full py-4 overflow-hidden select-none">
        {/* Top Curved SVG Mask */}
        <div
          className="pointer-events-none absolute -top-px left-0 right-0 h-[80px] sm:h-[100px] z-10 text-surface"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            shapeRendering="geometricPrecision"
            className="w-full h-full fill-current block"
          >
            <path d="M0 0H1440V50C1440 50 1200 100 720 100C240 100 0 50 0 50V0Z" />
          </svg>
        </div>

        {/* Viewport */}
        <div ref={viewportRef} className="w-full overflow-hidden cursor-grab touch-pan-y">
          <div ref={trackRef} className="flex w-max gap-3 sm:gap-4 pr-3 sm:pr-4 py-4 select-none will-change-transform">
            {[...items, ...items].map((item, idx) => {
              const originalIndex = idx % items.length;
              return (
                <div
                  key={`gal-${idx}`}
                  data-gallery-index={originalIndex}
                  role="button"
                  tabIndex={idx < items.length ? 0 : -1}
                  aria-label={`Preview ${item.caption}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenGalleryLightbox(items, originalIndex);
                    }
                  }}
                  className="w-64 h-80 sm:w-80 sm:h-[27rem] lg:w-[24rem] lg:h-[30rem] flex-shrink-0 rounded-2xl overflow-hidden bg-surface-variant select-none cursor-zoom-in"
                >
                  <ResilientImage
                    src={item.src}
                    alt={item.caption}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Curved SVG Mask */}
        <div
          className="pointer-events-none absolute -bottom-px left-0 right-0 h-[80px] sm:h-[100px] z-10 text-surface"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            shapeRendering="geometricPrecision"
            className="w-full h-full fill-current block"
          >
            <path d="M0 100H1440V50C1440 50 1200 0 720 0C240 0 0 50 0 50V100Z" />
          </svg>
        </div>
      </div>

      {/* Bottom Description & CTAs */}
      <div className="max-w-[1260px] w-full mx-auto px-4 md:px-8 pb-6 text-center flex flex-col items-center gap-6">
        <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">
          {footerText}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onExploreSchool}
            className="inline-flex items-center gap-2 bg-primary text-on-primary rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <span>Explore Our School</span>
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-accent text-on-accent"
              aria-hidden="true"
            >
              <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAdmissions}
            className="inline-flex items-center gap-2 bg-accent text-on-accent rounded-full pl-6 pr-2 py-2 font-label text-label-lg transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <span>Admissions 2026–27</span>
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary"
              aria-hidden="true"
            >
              <ArrowUpRight className="w-4 h-4" strokeWidth={2.2} />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
