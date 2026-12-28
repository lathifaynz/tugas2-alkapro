import { useEffect, useRef, useState } from "react";

/**
 * Komponen animasi muncul halus saat elemen masuk area layar (IntersectionObserver).
 * Ringan tanpa dependensi tambahan dan otomatis menghormati prefers-reduced-motion.
 */
export function Reveal({
  children,
  direction = "up",
  delay = 0,
  className = "",
  as: Tag = "div",
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof window === "undefined" ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const dirClass =
    direction === "left"
      ? "reveal-left"
      : direction === "right"
        ? "reveal-right"
        : direction === "none"
          ? "reveal-none"
          : "reveal-up";

  return (
    <Tag
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`min-w-0 reveal-base ${dirClass} ${visible ? "reveal-visible" : ""} ${className}`}
    >
      {children}
    </Tag>
  );
}

/**
 * Animasi hitung naik halus untuk nilai angka statistik (mis. 41, 344).
 * Nilai non-angka (mis. "A") langsung ditampilkan apa adanya.
 */
export function AnimatedStatValue({ value }) {
  const ref = useRef(null);
  const raw = String(value ?? "").trim();
  const match = raw.match(/^(\d+)(.*)$/);
  const targetNum = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";

  const [display, setDisplay] = useState(raw);
  const hasAnimated = useRef(false);

  useEffect(() => {
    setDisplay(raw);
    hasAnimated.current = false;
  }, [raw]);

  useEffect(() => {
    if (targetNum === null || targetNum <= 0) return;
    const node = ref.current;
    if (!node) return;

    if (
      typeof window === "undefined" ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          observer.disconnect();

          const duration = 900;
          const start = performance.now();

          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * targetNum);
            setDisplay(`${current}${suffix}`);
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setDisplay(raw);
            }
          };

          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [targetNum, suffix, raw]);

  return <span ref={ref}>{display}</span>;
}

/**
 * Penanda judul seksi bergaya editorial (garis aksen bersih, bukan badge kapsul).
 */
export function SectionKicker({ children, centered = false, light = false }) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] ${
        centered ? "justify-center" : ""
      } ${light ? "text-emerald-300" : "text-brand-dark"}`}
    >
      <span
        className={`h-[2px] w-6 rounded-full ${light ? "bg-emerald-300" : "bg-brand"}`}
        aria-hidden="true"
      />
      <span>{children}</span>
    </div>
  );
}
