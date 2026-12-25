import { useSite } from "./Layout";

export default function PageHeader({ eyebrow, title, description, children }) {
  const { profil } = useSite();
  const bgImage = profil?.gambar_utama || "/hero-gedung.jpg";

  return (
    <section className="relative overflow-hidden bg-white pt-32 pb-16 sm:pt-36 sm:pb-20">
      {/* Foto gedung lembut sebagai latar belakang header halaman */}
      <img
        src={bgImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_35%] opacity-50"
      />
      {/* Gradasi putih halus hanya di bagian atas (menyatu dengan navbar) & sisi kiri teks */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-white/35 via-35% to-[#f8faf9]/70" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/75 via-white/25 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              {title}
            </h1>
            {description && (
              <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
                {description}
              </p>
            )}
          </div>
          {children && <div className="w-full md:w-auto">{children}</div>}
        </div>
      </div>
    </section>
  );
}
