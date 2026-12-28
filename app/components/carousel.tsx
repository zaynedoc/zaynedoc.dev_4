import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { FadeImage } from "./fade-image";
import styles from "./carousel.module.css";

type Slide = {
  src: string;
  label: string;
  position?: string;
  href?: string;
};

type CarouselProps = {
  children: ReactNode;
  label: string;
  itemName: "photo" | "album" | "clip";
  slides: readonly Slide[];
  activeIndex: number;
  activePreview?: ReactNode;
  onChange: (index: number) => void;
  onOpen?: () => void;
};

export function Carousel({
  children, label, itemName, slides, activeIndex, activePreview, onChange, onOpen,
}: CarouselProps) {
  const pressedArrow = useRef<HTMLButtonElement | null>(null);
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const last = slides.length - 1;

  function select(index: number) {
    const next = Math.max(0, Math.min(last, index));
    if (next === activeIndex) return;
    onChange(next);
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = Math.max(0, activeIndex - 1); break;
      case "ArrowRight": next = Math.min(last, activeIndex + 1); break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    select(next);
    const target = event.currentTarget.children[next] as HTMLElement;
    target.focus({ preventScroll: true });
  }

  return (
    <div className={`${styles.carousel} fade-group`} role="group" aria-roledescription="carousel" aria-label={label}>
      {children}
      <div className={styles.controls}>
        {[-1, 1].map((step) => (
          <button
            key={step}
            type="button"
            aria-label={`Show ${step < 0 ? "previous" : "next"} ${itemName}`}
            disabled={step < 0 ? activeIndex === 0 : activeIndex === last}
            onPointerDown={(event) => {
              if (event.isPrimary && event.button === 0) pressedArrow.current = event.currentTarget;
            }}
            onPointerCancel={() => { pressedArrow.current = null; }}
            onClick={(event) => {
              // Consume each pointer press once. Keyboard and assistive clicks have zero detail.
              if (event.detail !== 0 && pressedArrow.current !== event.currentTarget) return;
              pressedArrow.current = null;
              select(activeIndex + step);
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d={step < 0 ? "M20 12H4m7-7-7 7 7 7" : "M4 12h16m-7-7 7 7-7 7"}
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
      <div className={styles.viewport}>
        <div
          className={styles.track}
          style={{ "--index": activeIndex } as CSSProperties}
          onKeyDown={navigate}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            swiped.current = false;
            start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            const target = event.target as Element;
            target.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={() => { start.current = null; }}
          onPointerUp={(event) => {
            if (start.current?.id !== event.pointerId) return;
            const dx = event.clientX - start.current.x;
            const dy = event.clientY - start.current.y;
            start.current = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
            swiped.current = true;
            if (Math.abs(dx) >= 32 && Math.abs(dx) > Math.abs(dy)) {
              select(activeIndex + (dx < 0 ? 1 : -1));
            }
          }}
          onClickCapture={(event) => {
            // A swipe can end with a synthetic click on the newly expanded card.
            if (swiped.current && event.detail !== 0) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          {slides.map((slide, index) => {
            const active = index === activeIndex;
            const props = {
              className: `${styles.card} media-frame`,
              "aria-current": active,
              tabIndex: active ? 0 : -1,
              draggable: false,
            };
            const preview = (
              <>
                <FadeImage
                  alt=""
                  src={slide.src}
                  fill
                  draggable={false}
                  style={{ objectPosition: slide.position }}
                  loading={index === 0 ? "eager" : "lazy"}
                  unoptimized={itemName === "clip"}
                  sizes="clamp(11.5rem, min(54vw, 29svh), 15rem)"
                />
                {active && activePreview}
                {itemName === "clip" && (
                  <span className={styles.play} aria-hidden="true">
                    <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor">
                      <path d="M1 1a1 1 0 0 1 1.5-.86l11 7a1 1 0 0 1 0 1.72l-11 7A1 1 0 0 1 1 15Z" />
                    </svg>
                    {slide.label}
                  </span>
                )}
              </>
            );
            const showLabel = `Show ${slide.label}, ${index + 1} of ${slides.length}`;

            return slide.href ? (
              <a
                {...props}
                key={slide.href}
                aria-label={active ? `Search for ${slide.label}` : showLabel}
                href={slide.href}
                rel="noreferrer"
                target="_blank"
                onClick={(event) => {
                  if (active || event.ctrlKey || event.metaKey || event.shiftKey) return;
                  event.preventDefault();
                  select(index);
                }}
              >
                {preview}
              </a>
            ) : (
              <button
                {...props}
                key={slide.src}
                type="button"
                aria-label={active ? `${itemName === "clip" ? "Play" : "View"} ${slide.label}` : showLabel}
                aria-haspopup={active ? "dialog" : undefined}
                onClick={() => active ? onOpen?.() : select(index)}
              >
                {preview}
              </button>
            );
          })}
        </div>
      </div>
      {itemName !== "album" && (
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {slides[activeIndex].label}, {activeIndex + 1} of {slides.length}
        </span>
      )}
    </div>
  );
}
