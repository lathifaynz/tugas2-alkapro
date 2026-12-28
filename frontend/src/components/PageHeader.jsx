import { useSite } from "./Layout";
import { SectionKicker } from "./Reveal";

export default function PageHeader({ eyebrow, title, description, children }) {
  const { profil } = useSite();
  const bgImage = profil?.gambar_utama || "/hero-gedung.jpg";

  return (
    <section className="hero-ambient relative overflow-hidden border-b border-emerald-900/[0.08] pt-24 pb-10 sm:pt-32 sm:pb-16">
      {/* Foto gedung sangat lembut di belakang efek glass + gradasi */}
      <img
        src={bgImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_35%] opacity-20"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/90 via-white/75 to-[#f8fbfa]/95" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#0ca678]/15 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <div className="animate-hero-1">
                <SectionKicker>{eyebrow}</SectionKicker>
              </div>
            )}
            <h1 className="animate-hero-2 mt-2.5 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-[42px]">
              {title}
            </h1>
            {description && (
              <p className="animate-hero-3 mt-3 text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg">
                {description}
              </p>
            )}
          </div>
          {children && (
            <div className="animate-hero-3 w-full md:w-auto">{children}</div>
          )}
        </div>
      </div>
    </section>
  );
}
