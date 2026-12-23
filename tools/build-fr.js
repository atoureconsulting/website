/* Builds the French pages in /fr/ from the English pages and the
   dictionary in lang.js, so the two languages never drift apart.

   Run from the repository root after changing any English page or lang.js:
     npm install jsdom   (once)
     node tools/build-fr.js

   It also adds the hreflang links to the English pages and the French URLs
   to sitemap.xml. Running it twice changes nothing. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://atoureconsulting.com";
const LANG_JS = fs.readFileSync(path.join(ROOT, "lang.js"), "utf8");

/* Pages with a French version, and their French titles and descriptions. */
const PAGES = {
  "index": ["AToure | L\u2019accès aux marchés africains", "AToure Management & Consulting ouvre les marchés africains aux marques, entreprises, investisseurs et clients privés : relations institutionnelles, opérations sur le terrain, communication et mises en relation stratégiques."],
  "our-work": ["Réalisations | AToure Management & Consulting", "Une sélection de projets AToure : la finale de la CAN 2025, une tournée dans cinq pays africains, Race Weekend Abidjan et plus encore, menés sur le terrain."],
  "services": ["Services | AToure Management & Consulting", "Entrée sur le marché, relations institutionnelles, opérations et logistique, communication et mises en relation stratégiques sur les marchés africains."],
  "about": ["À propos | AToure Management & Consulting", "AToure est une société de management et de conseil qui ouvre les marchés africains et mène les projets sur le terrain. Dirigée par Baba Touré, Directeur."],
  "talent": ["Réseau de créateurs | AToure Management & Consulting", "Les créateurs avec qui AToure a travaillé directement, sur les opérations, les partenariats de marque et les campagnes dans de nouveaux marchés."],
  "ishowspeed-afcon": ["IShowSpeed × CAN 2025 | AToure Management & Consulting", "Comment AToure a emmené IShowSpeed à la finale de la CAN 2025 au Maroc : accès institutionnel avec la CAF, visas d\u2019État, opérations complètes sur le terrain et plus de 16 millions de vues sur YouTube."],
  "ivory-coast": ["IShowSpeed en Côte d\u2019Ivoire | AToure Management & Consulting", "AToure a mené toute la tournée d\u2019IShowSpeed en Côte d\u2019Ivoire : visas d\u2019État, sponsors locaux MTN et Solibra, production sur le terrain, sécurité et 22 millions de vues."],
  "ashton-hall-africa-tour": ["Ashton Hall Africa Tour | AToure Management & Consulting", "AToure a construit et mené la tournée africaine d\u2019Ashton Hall au Ghana, au Cameroun, au Nigeria, au Bénin et au Rwanda. 1,87 milliard de vues. Partenariats, médias, visas, sécurité, transport et expériences dans chaque pays."],
  "race-weekend": ["Race Weekend Abidjan | AToure Management & Consulting", "Race Weekend : l\u2019expérience Formule 1 premium d\u2019AToure à Abidjan, sur deux jours, autour de la projection géante en direct du Grand Prix de Monaco à l\u2019Espace Superkart."],
  "tiakola-a-yop": ["Tiakola à Yop | AToure Management & Consulting", "AToure a emmené Tiakola à Yopougon pour une matinée avec le maire Adama Bictogo, cinq jours avant son concert à Abidjan. Concept, stratégie et exécution par AToure, en collaboration avec la Mairie de Yopougon."],
  "dazn-qatar": ["DAZN × Qatar Supercard | AToure Management & Consulting", "AToure a placé un créateur comme diffuseur en direct exclusif de DAZN pour la soirée de boxe Qatar Supercard, puis a tout géré sur place : accréditations, accès au ring et aux vestiaires, transport et hébergement."],
  "chicken-shop": ["Chicken Shop, Londres | AToure Management & Consulting", "AToure a placé Manlikeisaac avec Chicken Shop pour le lancement des Honey Soy Wings, avec une collaboration avec Abdu Rozik qui a porté la campagne jusqu\u2019au Moyen Orient."],
  "ashton-hall": ["Ashton Hall, Londres | AToure Management & Consulting", "Logistique et planning de la visite d\u2019Ashton Hall à Londres, et un accord avec un groupe hôtelier haut de gamme, trouvé et conclu pendant son séjour."],
  "rotimi": ["Rotimi, tournée au Royaume Uni | AToure Management & Consulting", "Lieux de tournage, accès VIP aux meilleurs établissements de Londres et soutien opérationnel complet pour Rotimi et son équipe pendant toute la tournée."],
  "privacy": ["Politique de confidentialité | AToure Management & Consulting", "Comment AToure Management & Consulting collecte, utilise et protège les données personnelles, et les cookies utilisés sur ce site."],
  "terms": ["Conditions d\u2019utilisation | AToure Management & Consulting", "Les conditions d\u2019utilisation de atoureconsulting.com, le site d\u2019AToure Management & Consulting."],
  "thank-you": ["Merci | AToure Management & Consulting", "Votre demande est bien parvenue à AToure Management & Consulting."]
};

const enUrl = (p) => SITE + (p === "index" ? "/" : "/" + p + ".html");
const frUrl = (p) => SITE + "/fr/" + (p === "index" ? "" : p + ".html");
const frPath = (p) => "/fr/" + (p === "index" ? "" : p + ".html");

function alternates(p) {
  return '<link rel="alternate" hreflang="en" href="' + enUrl(p) + '">' +
    '<link rel="alternate" hreflang="fr" href="' + frUrl(p) + '">' +
    '<link rel="alternate" hreflang="x-default" href="' + enUrl(p) + '">';
}

/* Makes a URL absolute from the site root, so it still works from /fr/,
   and points links to pages that have a French version at that version. */
function rewriteUrl(u, isLink) {
  if (!u || /^(https?:|mailto:|tel:|data:|#|\/\/|javascript:)/i.test(u)) return u;
  let abs = u.startsWith("/") ? u : "/" + u.replace(/^\.\//, "");
  if (!isLink) return abs;
  const m = abs.match(/^\/([a-z0-9-]*?)(?:\.html)?(#.*|\?.*)?$/i);
  if (m) {
    const page = m[1] === "" ? "index" : m[1];
    if (PAGES[page]) return frPath(page) + (m[2] || "");
  }
  return abs;
}
const rewriteCss = (css) => css.replace(/url\((['"]?)(?!data:|https?:|\/)([^'")]+)\1\)/g, (all, q, u) => "url(" + q + "/" + u + q + ")");

async function build(page) {
  const file = path.join(ROOT, page + ".html");
  const html = fs.readFileSync(file, "utf8");
  const dom = new JSDOM(html, { url: enUrl(page), runScripts: "outside-only" });
  const { window } = dom;
  const doc = window.document;
  if (doc.readyState !== "complete") await new Promise((r) => window.addEventListener("load", r));
  doc.querySelectorAll('link[rel="alternate"][hreflang]').forEach((l) => l.remove());
  const marked = new Set(doc.querySelectorAll("[data-no-translate]"));
  window.localStorage.setItem("atoure-lang", "fr");
  window.eval(LANG_JS);

  /* Take back out what lang.js injects at runtime; it injects it again live. */
  doc.querySelectorAll("#lang-toggle").forEach((el) => (el.closest("li[data-no-translate]") || el).remove());
  doc.querySelectorAll("head style").forEach((s) => { if (s.textContent.startsWith("#lang-toggle")) s.remove(); });
  doc.querySelectorAll("[data-no-translate]").forEach((el) => { if (!marked.has(el)) el.removeAttribute("data-no-translate"); });

  /* Head: French title and description, French canonical, both alternates. */
  const [title, desc] = PAGES[page];
  doc.title = title;
  const setMeta = (sel, val) => doc.querySelectorAll(sel).forEach((m) => m.setAttribute("content", val));
  setMeta('meta[name="description"]', desc);
  setMeta('meta[property="og:title"], meta[name="twitter:title"]', title);
  setMeta('meta[property="og:description"], meta[name="twitter:description"]', desc);
  setMeta('meta[property="og:url"]', frUrl(page));
  let ogl = doc.querySelector('meta[property="og:locale"]');
  if (!ogl) { ogl = doc.createElement("meta"); ogl.setAttribute("property", "og:locale"); doc.head.appendChild(ogl); }
  ogl.setAttribute("content", "fr_FR");
  const canon = doc.querySelector('link[rel="canonical"]');
  if (canon) canon.setAttribute("href", frUrl(page));
  doc.querySelectorAll('link[rel="alternate"][hreflang]').forEach((l) => l.remove());
  const tmp = doc.createElement("div");
  tmp.innerHTML = alternates(page);
  const anchor = canon ? canon.nextSibling : doc.head.firstChild;
  Array.from(tmp.children).forEach((l) => doc.head.insertBefore(l, anchor));

  /* Screen reader labels. */
  const ARIA = {
    "Menu": "Menu", "Footer": "Pied de page", "Next case": "Projet suivant",
    "Next photo": "Photo suivante", "Previous photo": "Photo précédente",
    "Page contents": "Sommaire", "Pause slideshow": "Mettre le diaporama en pause",
    "Photos from the day": "Photos de la journée", "Filter by platform": "Filtrer par plateforme",
    "The Tiakola à Yop recap film": "Le film récapitulatif de Tiakola à Yop",
    "Map of Africa showing the countries where AToure has worked": "Carte de l\u2019Afrique montrant les pays où AToure a travaillé",
    "Ghana photo slideshow": "Diaporama Ghana", "Cameroon photo slideshow": "Diaporama Cameroun",
    "Nigeria photo slideshow": "Diaporama Nigeria", "Benin photo slideshow": "Diaporama Bénin",
    "Rwanda photo slideshow": "Diaporama Rwanda", "Contact": "Contact"
  };
  const frNum = (s) => s.replace(/^(\d+)\.(\d+)([KM])$/, "$1,$2\u00a0$3").replace(/^(\d+)([KM])$/, "$1\u00a0$2");
  doc.querySelectorAll("[aria-label]").forEach((el) => {
    let v = el.getAttribute("aria-label"), m;
    if (ARIA[v]) v = ARIA[v];
    else if ((m = v.match(/^(\d+) of (\d+)$/))) v = m[1] + " sur " + m[2];
    else if ((m = v.match(/^(@[^,]+), (TikTok|Instagram) (video|reel|photo|carousel), ([\d.KM]+) (views|likes)\. (?:Watch|View) on (TikTok|Instagram)$/))) {
      const kind = { video: "vidéo", reel: "reel", photo: "photo", carousel: "carrousel" }[m[3]];
      v = m[1] + ", " + kind + " " + m[2] + ", " + frNum(m[4]) + " " + (m[5] === "views" ? "vues" : "j\u2019aime") + ". Voir sur " + m[6];
    }
    el.setAttribute("aria-label", v);
  });

  /* URLs. */
  doc.querySelectorAll("[href]").forEach((el) => {
    if (el.tagName === "LINK" && el.getAttribute("rel") === "alternate") return;
    if (el.tagName === "LINK" && el.getAttribute("rel") === "canonical") return;
    el.setAttribute("href", rewriteUrl(el.getAttribute("href"), el.tagName === "A"));
  });
  ["src", "poster", "data-clip", "action"].forEach((a) =>
    doc.querySelectorAll("[" + a + "]").forEach((el) => {
      if (a === "action") return;
      el.setAttribute(a, rewriteUrl(el.getAttribute(a), false));
    }));
  doc.querySelectorAll("[srcset]").forEach((el) => el.setAttribute("srcset",
    el.getAttribute("srcset").split(",").map((s) => { const [u, ...r] = s.trim().split(/\s+/); return [rewriteUrl(u, false), ...r].join(" "); }).join(", ")));
  doc.querySelectorAll("[style]").forEach((el) => el.setAttribute("style", rewriteCss(el.getAttribute("style"))));
  doc.querySelectorAll("style").forEach((s) => (s.textContent = rewriteCss(s.textContent)));

  /* Report English text the dictionary does not cover yet. */
  const missing = [];
  const walker = doc.createTreeWalker(doc.body, window.NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const p = n.parentNode;
    if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.nodeName)) continue;
    const t = n.nodeValue.replace(/\s+/g, " ").trim();
    if (/[a-z]{3,}\s+[a-z]{3,}\s+[a-z]{3,}/i.test(t) && /\b(the|and|with|for|our|we|you|your|from|this|that|who|what)\b/i.test(t)) missing.push(t.slice(0, 90));
  }

  const out = "<!DOCTYPE html>\n" + doc.documentElement.outerHTML + "\n";
  const outFile = path.join(ROOT, "fr", page + ".html");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, out);
  return missing;
}

/* English pages: add the alternates once. */
function linkEnglish(page) {
  const file = path.join(ROOT, page + ".html");
  let html = fs.readFileSync(file, "utf8");
  html = html.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, "");
  html = html.replace(/(<link rel="canonical" href="[^"]*">)/, "$1" + alternates(page));
  if (!html.includes('hreflang="fr"')) html = html.replace("</head>", alternates(page) + "</head>");
  fs.writeFileSync(file, html);
}

function sitemap() {
  const file = path.join(ROOT, "sitemap.xml");
  let xml = fs.readFileSync(file, "utf8");
  xml = xml.replace(/\s*<url>\s*<loc>https:\/\/atoureconsulting\.com\/fr\/[\s\S]*?<\/url>/g, "");
  const add = Object.keys(PAGES).filter((p) => p !== "thank-you").map((p) =>
    "  <url>\n    <loc>" + frUrl(p) + "</loc>\n    <changefreq>monthly</changefreq>\n    <priority>" + (p === "index" ? "0.9" : "0.7") + "</priority>\n  </url>").join("\n");
  xml = xml.replace("</urlset>", add + "\n</urlset>");
  fs.writeFileSync(file, xml);
}

(async () => {
let report = {};
for (const p of Object.keys(PAGES)) { linkEnglish(p); report[p] = await build(p); }
sitemap();
for (const [p, m] of Object.entries(report)) {
  console.log(p.padEnd(26), m.length ? m.length + " untranslated" : "complete");
  if (process.argv.includes("-v")) m.forEach((t) => console.log("    " + t));
}
})();
