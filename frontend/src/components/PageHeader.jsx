import { useSite } from "./Layout";
import { SectionKicker } from "./Reveal";

export default function PageHeader({ eyebrow, title, description, children }) {
  const { profil } = useSite();
  const bgImage = profil?.gambar_utama || "/hero-gedung.jpg";

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-24 pb-10 sm:pt-32 sm:pb-16">
      {/* Foto gedung lembut sebagai latar belakang header halaman */}
      <img
        src={bgImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_35%] opacity-40"
      />
      {/* Gradasi terang lembut agar teks selalu tajam di layar HP maupun desktop */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-white/60 via-40% to-[#fafbfa]/90" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/90 via-white/45 to-transparent" />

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
