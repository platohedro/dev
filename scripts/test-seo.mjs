import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const exists = async (relative) => access(path.join(root, relative));
const read = (relative) => readFile(path.join(root, relative), "utf8");

await Promise.all([
  exists("src/app/robots.ts"),
  exists("src/app/sitemap.ts"),
  exists("src/app/auth/layout.tsx"),
  exists("src/app/donacion/resultado/layout.tsx"),
  exists("src/app/noticias/page.tsx"),
  exists("src/app/noticias/[slug]/page.tsx"),
]);

const rootLayout = await read("src/app/layout.tsx");
assert.match(rootLayout, /metadataBase/);
assert.match(rootLayout, /openGraph/);
assert.match(rootLayout, /application\/ld\+json/);
assert.match(await read("src/app/robots.ts"), /sitemap\.xml/);
assert.match(await read("src/app/sitemap.ts"), /events/);
assert.match(await read("src/app/eventos/[slug]/page.tsx"), /generateMetadata/);
assert.match(await read("src/app/eventos/[slug]/page.tsx"), /application\/ld\+json/);
assert.match(await read("src/app/tienda/[slug]/page.tsx"), /generateMetadata/);
assert.match(await read("src/app/tienda/[slug]/page.tsx"), /application\/ld\+json/);
assert.match(await read("src/app/noticias/[slug]/page.tsx"), /generateMetadata/);
assert.match(await read("src/app/sitemap.ts"), /noticias/);

const technologyPage = await read("src/app/tecnologia/page.tsx");
assert.match(technologyPage, /canonical: "\/tecnologia"/);
assert.match(technologyPage, /openGraph/);
assert.match(technologyPage, /revalidate = 3600/);
assert.match(await read("src/app/sitemap.ts"), /absoluteUrl\("\/tecnologia"\)/);
assert.match(await read("src/app/components/SiteHeader.tsx"), /"\/tecnologia"/);
for (const lang of ["es", "en"]) {
  const translations = JSON.parse(await read(`src/i18n/locales/${lang}.json`)).technologyPage;
  for (const key of ["content", "education", "infrastructure"]) {
    assert.ok(translations[key].title && translations[key].description);
  }
}
console.log("SEO OK: indexación, metadata, sitemap y datos estructurados validados.");

const residenciesPage = await read("src/app/residencias/ResidenciasPageClient.tsx");
const residencyDetail = await read("src/app/residencias/[tipo]/page.tsx");
assert.match(residenciesPage, /href="#modalidades"/);
assert.match(residenciesPage, /id="modalidades"/);
assert.doesNotMatch(residenciesPage, /href="#residencias"/);
for (const slug of ["residencia-artistica", "residencia-de-investigacion", "residencia-tecnologica"]) {
  assert.ok(residenciesPage.includes(`href="/residencias/${slug}"`), `Falta enlace a ${slug}`);
  assert.ok(residencyDetail.includes(`"${slug}":`), `No existe la modalidad ${slug}`);
}
for (const lang of ["es", "en"]) {
  const { hero, introduction, modalities, map, house } = JSON.parse(await read(`src/i18n/locales/${lang}.json`)).residenciasPage;
  assert.ok(introduction.title && introduction.eyebrow && introduction.text);
  assert.match(map.year2025, /2025.*15/);
  assert.match(map.year2026, /2026.*19/);
  assert.ok(house.during && house.activities.length === 10);
  assert.equal(hero.title, lang === "es" ? "ARTE Y PENSAMIENTO" : "ART AND THOUGHT");
  assert.equal(hero.paragraphs.length, 4);
  assert.ok(hero.paragraphs.every((paragraph) => typeof paragraph === "string" && paragraph.trim()));
  assert.ok(modalities.title);
  assert.ok(modalities.description);
  if (lang === "es") {
    assert.deepEqual([modalities.open.title, modalities.support.title, modalities.calls.title], [
      "Residencias abiertas nacionales e internacionales",
      "Residencias con apoyo de terceros",
      "Residencias vinculadas a proyectos y convocatorias",
    ]);
  }
  for (const key of ["open", "support", "calls"]) {
    assert.ok(modalities[key].title && modalities[key].text);
  }
}
console.log("Residencias OK: navegación a las tres modalidades existentes.");
for (const page of [residenciesPage, residencyDetail]) {
  for (const [, image] of page.matchAll(/"(\/media\/[^"]+\.webp)"/g)) await exists(`public${image}`);
}
assert.match(residencyDetail, /Clémence Vazard, 2025/);
assert.match(residencyDetail, /JUNTXS III: Conectadxs por la Montaña, 2026/);
