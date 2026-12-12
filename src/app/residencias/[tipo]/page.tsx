import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import es from "@/i18n/locales/es.json";
import { ResidencyApplicationForm } from "./ResidencyApplicationForm";

const residencies = {
  "residencia-artistica": {
    ...es.residenciasPage.modalities.open,
    content: [
      "Dirigidas a artistas, investigadorxs, creadorxs y personas de diferentes lugares del mundo que desean desarrollar procesos de investigación, creación, experimentación o intercambio en Medellín.",
      "Esta modalidad es autogestionada: cada residente asume los costos asociados a su movilidad, alojamiento, alimentación y producción. Desde Platohedro ofrecemos espacios de alojamiento y trabajo, así como distintas posibilidades de orientación, acompañamiento e intercambio cultural, según los acuerdos establecidos y la disponibilidad de nuestro equipo.",
      "Las postulaciones se reciben durante todo el año y se revisan considerando los intereses de cada propuesta, las fechas solicitadas y las posibilidades de alojamiento y acompañamiento. La duración y las actividades de la residencia se acuerdan conjuntamente.",
    ],
    text: "Modalidad autogestionada | Postulaciones abiertas durante el año",
    image: "/media/residencia-abierta.webp",
    alt: "Presentación con proyección en una sala oscura",
    caption: "",
  },
  "residencia-de-investigacion": {
    ...es.residenciasPage.modalities.support,
    content: [
      "Esta modalidad está dirigida a artistas e investigadorxs que cuentan con financiación externa o desean postular a becas, fondos de movilidad, programas de cooperación cultural, universidades u otras instituciones que puedan cubrir total o parcialmente los gastos de su residencia.",
      "Desde Platohedro podemos acompañar estos procesos mediante cartas de invitación, aceptación o respaldo institucional, que faciliten la presentación de propuestas a convocatorias y fondos externos.",
      "Podríamos explorar esta posibilidad para buscar apoyos que contribuyan a cubrir movilidad, alojamiento, manutención y otros gastos asociados a tu investigación.",
      "Aunque actualmente no contamos con un fondo permanente para financiar viajes internacionales, estipendios o presupuestos de producción en las residencias abiertas, estamos dispuestxs a conversar sobre posibles alternativas de colaboración.",
    ],
    image: "/media/clemence-vazard.webp",
    alt: "Clémence Vazard trabajando con materiales en un patio",
    caption: "Residencia de la artista francesa Clémence Vazard, 2025, proyecto «Cuentos de Aguas» en alianza con VillaCreaColombia del Instituto Francés y la Alianza Francesa.",
  },
  "residencia-tecnologica": {
    ...es.residenciasPage.modalities.calls,
    content: [
      "Cada año desarrollamos residencias articuladas a nuestras líneas de investigación, creación y trabajo territorial.",
      "Por ejemplo, durante 2025 trabajamos alrededor de Hidropoéticas Ambientales y en 2026 con la residencia Conectadxs por la Montaña, procesos que exploran las relaciones entre los comunes, lo Humano y lo No-Humano, la memoria, el arte, los territorios y las comunidades.",
      "Estas residencias pueden contar con apoyos de Platohedro o de organizaciones aliadas, que incluyen alojamiento, acompañamiento y otros recursos, dependiendo de las condiciones de cada proyecto.",
      "Su participación se define mediante convocatorias específicas, invitaciones directas, intercambios o procesos de colaboración.",
      "Actualmente esta modalidad no tiene una convocatoria abierta para 2027, pues nos encontramos definiendo las iniciativas y posibilidades de articulación para el próximo año.",
    ],
    image: "/media/juntxs-iii.webp",
    alt: "Instalación con una pieza suspendida frente a una imagen de montañas",
    caption: "Residencia JUNTXS III: Conectadxs por la Montaña, 2026.",
  },
} as const;

type ResidencySlug = keyof typeof residencies;

function getResidency(slug: string) {
  return residencies[slug as ResidencySlug];
}

export function generateStaticParams() {
  return Object.keys(residencies).map((tipo) => ({ tipo }));
}

export async function generateMetadata({ params }: { params: Promise<{ tipo: string }> }): Promise<Metadata> {
  const { tipo } = await params;
  const residency = getResidency(tipo);
  if (!residency) return {};

  return {
    title: `${residency.title} | Platohedro`,
    description: residency.text,
    alternates: { canonical: `/residencias/${tipo}` },
    openGraph: { title: `${residency.title} | Platohedro`, description: residency.text, url: `/residencias/${tipo}`, images: [{ url: residency.image }] },
  };
}

export default async function ResidencyApplicationPage({ params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  const residency = getResidency(tipo);
  if (!residency) notFound();

  return (
    <main className="min-h-screen bg-white text-[#0051A2]">
      <SiteHeader />
      <section className="bg-[#0051A2] px-6 py-16 text-white md:px-10 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-[#99CC33]">Residencias · información preliminar</p>
            <h1 className="text-5xl font-bold leading-none md:text-7xl" style={{ fontFamily: "'DM Serif Display', serif" }}>{residency.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">{residency.text}</p>
          </div>
          <figure>
            <img src={residency.image} alt={residency.alt} className="h-auto w-full" />
            {residency.caption && <figcaption className="mt-3 text-sm">{residency.caption}</figcaption>}
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16 md:px-10 md:py-24">
        <div className="space-y-6 text-lg leading-relaxed text-[#0051A2]/80">
          {residency.content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:px-10 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF46A2]">Postulación</p>
          <h2 className="mt-3 text-4xl font-bold" style={{ fontFamily: "'DM Serif Display', serif" }}>Aplica a esta residencia</h2>
          <p className="mt-5 leading-relaxed text-[#0051A2]/75">Por ahora, las postulaciones para todas las modalidades de residencia se reciben a través del mismo formulario de Google Forms.</p>
          <a href="/residencias" className="mt-7 inline-flex text-sm font-bold text-[#0051A2] hover:text-[#FF46A2]">← Volver a Residencias</a>
        </div>

        <ResidencyApplicationForm label={tipo === "residencia-artistica" ? "Proponer una residencia" : undefined} />
      </section>
    </main>
  );
}
