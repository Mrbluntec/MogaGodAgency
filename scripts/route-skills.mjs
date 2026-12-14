#!/usr/bin/env node
// route-skills.mjs — asigna cada skill empaquetada a un departamento y genera su anexo.
//
// No edita los DEPARTMENT.md escritos a mano: produce departments/<slug>/ASSIGNED.md, un anexo
// generado y regenerable. Así el criterio humano queda arriba y el inventario completo abajo, sin
// que uno sobrescriba al otro.
//
// Uso: node scripts/route-skills.mjs [--check]
//   --check  no escribe nada; imprime el reparto y las skills sin clasificar.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SELF = dirname(fileURLToPath(import.meta.url));
const CORE = join(SELF, "..");
const MANIFEST = join(CORE, "skills", "vendor", "manifest.json");

// Orden = prioridad en caso de empate. Lo específico va antes que lo genérico.
const RULES = [
  { slug: "clientes", name: "Clientes", re: /\b(client|onboarding|handoff|stakeholder|invoice|expense|meeting|schedule|calendar|legal|contract|compliance|privacy|account|cartera|propuesta)\b/i },
  { slug: "desarrollo-multimedia", name: "Desarrollo Multimedia", re: /\b(higgsfield|fal\.ai|fal-(generate|restore|tryon)|replicate|venice\.ai|venice-video|sora|minimax|media gateway|generative media director|model gateway|api key for (image|video)|browser automation)\b/i },
  { slug: "desarrollo-software", name: "Desarrollo de Software", re: /\b(code|program|software|library|framework|sdk|compiler|runtime|refactor|debug|unit test|integration test|benchmark|profiler|optimi[sz]|binary|reverse[- ]engineer|disassembl|decompil|ghidra|ida pro|frida|malware|firmware|patch(ing)?|crack|emulat|bytecode|assembly|lint(er)?|monorepo|package manager|dependency|api client)\b/i },

  { slug: "diseno-3d", name: "Diseño 3D", re: /\b(blender|bpy|houdini|3ds ?max|autodesk|rig(ging)?|retopolog|sculpt|gltf|glb|fbx|usd|pbr|uv[- ]|look ?dev|lod|geometry nodes|voxel|game[- ]ready|unity|unreal|godot|three\.?js|webgl|webgpu|shader|sky[- ]?box|player[- ]controller|world[- ]environment|procedural|archviz|character[- ]artist|creature|environment[- ]artist|vehicle[- ]artist|vegetation|cloth[- ]sim|hair[- ]groom|physics[- ]sim|scene[- ]assembly|asset[- ]optimization|collision[- ]proxy|export[- ]pipeline|camera[- ]cinematography)\b/i },
  { slug: "produccion-audio-musica", name: "Producción de Audio y Música", re: /\b(audio|sound|music|sfx|speech|text-to-speech|voice|tts|podcast|suno|elevenlabs|mix[- ]|mastering|lufs|jingle|song|lyric|album|audition|dsp|dubbing)\b/i },
  { slug: "produccion-audiovisual", name: "Producción Audiovisual", re: /\b(video|ffmpeg|premiere|caption|subtitle|transcri|whisper|reel|short[- ]form|b[- ]roll|footage|clips?|dub|hyperframes|multicam|screen record)\b/i },
  { slug: "fotografia-producto", name: "Fotografía de Producto", re: /\b(photo|photograph|portrait|retouch|restoration|try[- ]?on|product shot|studio light|id photo|composite|staging|packshot|ecommerce image|mockup|lighting setup)\b/i },
  { slug: "ilustracion-arte-digital", name: "Ilustración y Arte Digital", re: /\b(illustrat|drawing|sketch|paint|watercolou?r|generative art|algorithmic art|p5\.?js|character design|mascot|ip design|pixel art|comic|anime|sticker|moodboard)\b/i },
  { slug: "animacion-motion", name: "Animación y Motion", re: /\b(motion|animation|animate|keyframe|gsap|lottie|remotion|easing|spring|kinetic|logo reveal|lower third|transition|scroll[- ]|marquee|micro[- ]interaction)\b/i },
  // "pdf" NO va aquí: es un formato de salida, no un dominio. Editorial es maquetación
  // multipágina (InDesign, CMYK, preflight); el cartel y la pieza suelta son de Gráfico.
  { slug: "diseno-editorial", name: "Diseño Editorial", re: /\b(editorial|typograph|typeset|in-?design|magazine|book design|pagination|baseline|deck|slides?|presentation|docx|pptx|layout[- ]grid|imposition)\b/i },
  { slug: "diseno-producto-ux-ui", name: "Diseño de Producto (UX/UI)", re: /\b(ux|ui|interface|component|design system|design token|accessib|a11y|responsive|wireframe|figma|prototype|usability|design handoff|navigation|form design|onboarding|test plan|usability test|personalisation)\b/i },
  { slug: "branding-identidad", name: "Branding e Identidad", re: /\b(brand|identity|naming|positioning|archetype|logo|manifesto|tone of voice|rebrand|style guide)\b/i },
  { slug: "seo-posicionamiento", name: "SEO y Posicionamiento", re: /\b(seo|serp|keyword|backlink|schema|sitemap|robots|canonical|search engine|aeo|geo|content gap|rank)\b/i },
  { slug: "redes-sociales", name: "Redes Sociales", re: /\b(social media|instagram|tiktok|linkedin|twitter|threads|bluesky|hashtag|community|influencer|carousel|typefully|publish)\b/i },
  { slug: "logistica-inventario", name: "Logística e Inventario", re: /\b(inventory control|warehouse|logistic|supply chain|procurement|freight|shipping|stock|replenishment|reverse logistic|3pl|sku|vendor|erp|slotting|packing)\b/i },
  { slug: "marketing-digital", name: "Marketing Digital", re: /\b(ads|ppc|google ads|meta ads|campaign|funnel|email marketing|pricing|offer|conversion|cro|attribution|crm|lead|pipeline|growth|a\/b test|ab test|experiment|analytics|paywall|churn|referral|retention)\b/i },
  { slug: "redaccion-publicitaria", name: "Redacción Publicitaria", re: /\b(copywrit|copy[- ]edit|writing|write|humaniz|proofread|readab|plain language|newsletter|blog|content writ|editorial qa)\b/i },
  { slug: "diseno-grafico-digital", name: "Diseño Gráfico y Digital", re: /\b(graphic|poster|banner|ad creative|visual design|illustrator|photoshop|mockup|print|packaging|palette|colour|color|art direction|visual hierarchy|icon system|canvas design)\b/i },
  { slug: "investigacion-analisis", name: "Investigación y Análisis", re: /\b(research|audit|competitor|interview|survey|persona|insight|benchmark|market analysis|evidence)\b/i },
];

const SLUGS = RULES.map((r) => r.slug);

// Prior cuando la palabra clave no basta: el pack de origen ya dice a qué familia sirve.
// Overrides explícitos: skills de animación que el clasificador mandaba a otro sitio.
// Se declaran por nombre para que el traslado sea auditable, no un efecto colateral de una regex.
const OVERRIDES = {
  // Piezas sueltas en PNG/PDF (cartel, portada, obra visual): Gráfico, no Editorial.
  "canvas-design": "diseno-grafico-digital",
  "poster-agent": "diseno-grafico-digital",
  // Herramienta genérica de PDF (leer, generar, revisar con render): producción de
  // documentos, que es el departamento Editorial.
  "pdf": "diseno-editorial",
  "motion-design": "animacion-motion",
  "motion-art-direction": "animacion-motion",
  "motion-designer": "animacion-motion",
  "motion-background": "animacion-motion",
  "motion-doctrine": "animacion-motion",
  "motion-lab": "animacion-motion",
  "animation-principles": "animacion-motion",
  "animation-systems": "animacion-motion",
  "animation-on-scroll": "animacion-motion",
  "animate": "animacion-motion",
  "animate-react": "animacion-motion",
  "remotion": "animacion-motion",
  "remotion-video": "animacion-motion",
  "remotion-video-agent": "animacion-motion",
  "remotion-motion-graphics": "animacion-motion",
  "remotion-to-hyperframes": "animacion-motion",
  "hyperframes-animation": "animacion-motion",
  "hyperframes-keyframes": "animacion-motion",
  "hyperframes-creative": "animacion-motion",
  "hyperframes-studio": "animacion-motion",
  "review-animations": "animacion-motion",
  "improve-animations": "animacion-motion",
  "web-motion-auditor": "animacion-motion",
  "figma-implement-motion": "animacion-motion",
  "orbit-card": "animacion-motion",
  "oversized-cursor": "animacion-motion",
  "cut-the-curve": "animacion-motion",
  "seam-craft": "animacion-motion",
  "logo-animation": "animacion-motion",
  "frame-logo-outro": "animacion-motion",
  "vfx-text-cursor": "animacion-motion",
  "emilkowalski-motion": "animacion-motion",
  "emil-design-eng": "animacion-motion",
  "micro-interaction-spec": "animacion-motion",
  "oil-motion": "animacion-motion",
  "lottie": "animacion-motion",
  "logo-reveal": "animacion-motion",
  "after-effects": "animacion-motion",
  // Correcciones de clasificación: la regex los había puesto donde no van.
  "video-shotcraft": "produccion-audiovisual",
  "talking-head-recut": "produccion-audiovisual",
  "explainer-high-energy": "animacion-motion",
  "explainer-default": "animacion-motion",
  "explainer-engaging": "animacion-motion",
  "sound-design": "produccion-audio-musica",
  "sound-effects": "produccion-audio-musica",
  "sound-effects-11l": "produccion-audio-musica",
  "sound-effects-bw": "produccion-audio-musica",
  "music-to-video": "produccion-audio-musica",
  "generative-media-director": "desarrollo-multimedia",
  // Últimos 18, asignados a mano tras leer su descripción.
  "architecture": "desarrollo-software",
  "system-design": "desarrollo-software",
  "tradeoff-analysis": "desarrollo-software",
  "decision-documentation": "desarrollo-software",
  "pr-feedback-quality-gate": "desarrollo-software",
  "oh-my-issues": "desarrollo-software",
  "email-sequence": "marketing-digital",
  "financial-calculator": "marketing-digital",
  "faq-page": "diseno-producto-ux-ui",
  "file-form": "clientes",
  "return-refund": "logistica-inventario",
  "parallel-concepts": "investigacion-analisis",
  "flue": "desarrollo-multimedia",
  "ccs-align": "sistema",
  "lemonade-router-builder": "sistema",
  "mode-creator": "sistema",
  "update-pet": "sistema",
  "what-the": "sistema",
  // Motor isométrico: la técnica va a Desarrollo; el arte, a Diseño 3D (pack default).
  "canvas2d-isometric-renderer": "desarrollo-software",
  "depth-sorting-occlusion": "desarrollo-software",
  "isometric-pathfinding": "desarrollo-software",
  "isometric-grid-math": "desarrollo-software",
  "tilemap-data-format": "desarrollo-software",
  "tile-picking-interaction": "desarrollo-software",
  "camera-pan-zoom-controls": "desarrollo-software",
  "canvas-performance-optimization": "desarrollo-software",
  "godot4-isometric-tilemap": "desarrollo-software",
  "using-isometric-skills": "desarrollo-software",
  "asset-pipeline-automation": "desarrollo-software",
  "spritesheet-atlas-packing": "desarrollo-software",
  "isometric-art-direction": "diseno-3d",
  "autotiling-transitions": "diseno-3d",
  "animated-sprite-generation": "diseno-3d",
  "transparent-cutout-cleanup": "diseno-3d",
  "motion-broll": "animacion-motion",

  // --- Repos instalados el 2026-11-26: la regex no los alcanza y se declaran por nombre.
  // Respuesta directa (pack realkimbarrett-advertising): el brief y el copy publicitario.
  "avatar-extraction": "marketing-digital",   // se hermana con offer-extraction, que ya cae aquí
  "headline-matrix": "redaccion-publicitaria",
  "mechanism-builder": "redaccion-publicitaria",
  "schwartz-awareness-mapper": "redaccion-publicitaria",
  "generic-language-killer": "redaccion-publicitaria",
  // Criterio visual (pack dragoon-taste-skills): percibir, juzgar y argumentar una pieza.
  "tastemaker": "diseno-grafico-digital",
  "craft-signals": "diseno-grafico-digital",
  "detail-observation": "diseno-grafico-digital",
  "hierarchy-principles": "diseno-grafico-digital",
  "spatial-rhythm": "diseno-grafico-digital",
  "taste-gap": "diseno-grafico-digital",
  "consumption-discipline": "diseno-grafico-digital",
  "type-as-signal": "diseno-editorial",
  "type-systems": "diseno-editorial",
  "taste-as-strategy": "branding-identidad",
  "constraint-evaluation": "diseno-producto-ux-ui",
  "flow-patterns": "diseno-producto-ux-ui",
  "learning-by-making": "diseno-producto-ux-ui",
  "teaching-taste": "diseno-producto-ux-ui",
  "tradeoff-assessment": "diseno-producto-ux-ui",
  "daily-routines": "diseno-producto-ux-ui",
  "cross-domain-seeing": "investigacion-analisis",
  "taste-vs-trends": "investigacion-analisis",
  "version-archaeology": "investigacion-analisis",
  // ── Cierre del reparto: 17 skills que ni las reglas por palabra ni los prefijos
  // alcanzaban. Se asignan por sustancia, en la familia donde ya viven sus primas.
  // Diseño de juego engine-neutral (misma familia que game-feel, level-design, game-jam).
  "platformer": "diseno-3d",
  "puzzle": "diseno-3d",
  "roguelike": "diseno-3d",
  "rpg": "diseno-3d",
  "survival-crafting": "diseno-3d",
  "tower-defense": "diseno-3d",
  "visual-novel": "diseno-3d",
  "dialogue-systems": "diseno-3d",
  // Motores y lenguajes (Lua, Luau, Phaser): código y runtime, como web-games o save-systems.
  "defold-core": "desarrollo-software",
  "phaser-core": "desarrollo-software",
  "phaser-arcade-physics": "desarrollo-software",
  "roblox-characters": "desarrollo-software",
  "roblox-datastores": "desarrollo-software",
  "roblox-physics": "desarrollo-software",
  "roblox-simulator-economy": "desarrollo-software",
  // Webs que parecen designed: diseño de interfaz en navegador.
  "hallmark": "diseno-producto-ux-ui",
  // Desglose estructurado de productos reales: observación → juicio, con evidencia.
  "field-notes": "investigacion-analisis",
  // Mascotas animadas (sprites, atlas, avatares): son activos gráficos de marca,
  // no "sistema" ni "clientes". Las cuatro comparten contrato y familia.
  "create-pet": "ilustracion-arte-digital",
  "update-pet": "ilustracion-arte-digital",
  "hatch-pet": "ilustracion-arte-digital",
  "pets": "ilustracion-arte-digital",
};

// Familias por prefijo: cuando la descripción no basta, el nombre ya dice a qué se dedica.
const FAMILIES = [
  [/^(bigquery|gcp|spanner|cockroach|sql|postgres|database|query|terraform|kubernetes|docker|k8s|ci-cd|build|release|deploy|git|api|sdk|compiler|runtime|test|qa|security|auth|observability|egm|app-store|apple|clinical|chem|bio|genom|pdb|protein|migration|beeline)/i, "desarrollo-software"],
  [/^(design|critique|cognitive|form|feedback|ux|ui|wireframe|prototype|usability|accessib|information-architecture|journey|persona|interaction|a-b|ab-test)/i, "diseno-producto-ux-ui"],
  [/^(law|legal|compliance|privacy|contract|meeting|calendar|scheduling|expense|benepass)/i, "clientes"],
  [/^(artifact|template|deck-|slides-|presentation)/i, "diseno-editorial"],
  [/^(memory|mem-|weekly-digest|timeline-report|agent-|hooks|workflow|skill-|review-skills|review$|make-plan|learn|task-observer|plugin-management|setup-|create-|verify-|migrate-workflows|do$|shared$|structure$|handoff$|new-app|pathfinder|pinokio|gepeto|molt-|local-ai-app-integration)/i, "sistema"],
  // Leyes y patrones de interacción
  [/^(hicks|jakobs|teslers|von-restorff|peak-end|serial-position|doherty|law-of-|information-density|readable-measure|heading-structure|focus-attention-design|error-prevention-recovery|loading-states|gesture-patterns|touch-target-design|login-flow|simplified-views|heuristic-evaluation)/i, "diseno-producto-ux-ui"],
  // Investigación y métodos
  [/^(experience-map|service-blueprint|scenario-map|user-flow-diagram|jobs-to-be-done|north-star-vision|edge-case-identification|qual-quant-triangulation|diary-study-plan|situational-impairment-mapping|stakeholder-)/i, "investigacion-analisis"],
  // Datos, nube y ciencia
  [/^(data-|dbt-|google-cloud-|federate-|ml-best-practices|notebook-guidance|spreadsheets|xlsx|visualize|analysing|analyzing|benchmarking|managing-|monitoring-|otel-|slos-|profiling-|hyperloom)/i, "desarrollo-software"],
  [/^(embl_|gtex_|interpro_|pubchem_|rdkit_|literature_search_)/i, "desarrollo-software"],
  // Juegos y 3D
  [/^(mobile-games|pc-games|multiplayer|player-controllers|prop-artist|hard-surface|set-dressing|lighting|vr-ar)/i, "diseno-3d"],
  // Marca y negocio
  [/^(business-design|concept-selection|domain-name-brainstormer|brainstorming|creative-director)/i, "branding-identidad"],
  // Cliente y administración
  [/^(benepass|file-expenses|invoice-organizer|meal-delivery|legal|compliance|preparing-compliance|schedule|standup|task-management|meeting-insights|pets|raffle-winner|obsidian-vault|morning|childhood)/i, "clientes"],
  // Diseño web y visual
  [/^(frontend-design|high-end-visual-design|modern-web-guidance|redesign-existing|plan-design-review|reference-design-contract|generative_ui|sites|frame-|flexible-typography|google-fonts|contextual-help-design|imagegen|image-enhancer|seedream-anatomy|papermorph)/i, "diseno-producto-ux-ui"],
  // Apple y seguridad de aplicaciones
  [/^(swiftdata|swiftpm-macos|mapkit|enforcing-password|hardening-user|managing-tls|configuring-ip|configuring-sso)/i, "desarrollo-software"],
  // Ofimática y capturas
  [/^(screenshot|full-page-screenshot|computer-use|computer-health|cloud-sync|excel-live-control|accidental-data-loss)/i, "sistema"],
];

const PACK_DEFAULTS = {
  // Taste Skill: anti-slop de frontend (landing, sitios de empresa, UI de producto).
  // Es diseño de interfaz en navegador, no desarrollo: responde el dueño de UX/UI.
  "leonxlnx-taste-skill": "diseno-producto-ux-ui",
  "mengto-web-design": "diseno-producto-ux-ui",
  "mengto-ui": "diseno-producto-ux-ui",
  "bergside-design-styles": "diseno-producto-ux-ui",
  "charlie947-social": "redes-sociales",
  "typefully-agent-skills": "redes-sociales",
  "panaversity-sales-marketing": "marketing-digital",
  "panaversity-supply-chain": "logistica-inventario",
  "agentlogistics": "logistica-inventario",
  "ecc-inventory": "logistica-inventario",
  "bitwize-music": "produccion-audio-musica",
  "elevenlabs-skills": "produccion-audio-musica",
  "melvynx-video": "produccion-audiovisual",
  "kajisho-ffmpeg": "produccion-audiovisual",
  "hyperframes-media": "produccion-audiovisual",
  "remotion-dev-skills": "animacion-motion",
  "haidrrrry-remotion": "animacion-motion",
  "reason-machines-design": "diseno-editorial",
  "innei-writing": "diseno-editorial",
  "wuyoscar-gpt-image-prompt": "ilustracion-arte-digital",
  "rampstack-brand": "branding-identidad",
  "arnabbagxd-brand": "branding-identidad",
  "skillmedev-brand": "branding-identidad",
  "nextlevelbuilder-ui-design": "diseno-grafico-digital",
  "opace-ui-motion": "diseno-producto-ux-ui",
  "blader-humanizer": "redaccion-publicitaria",
  "coreyhaines-marketing": "marketing-digital",
  "isometric-game-skills": "diseno-3d",
};

// Segunda pasada por prefijo: las reglas anteriores exigen palabra completa y "accessibility"
// no casa con "accessib\b". Estas prefijan y capturan familias enteras.
const PREFIX = [
  [/^accessib|accessibility|a11y/i, "diseno-producto-ux-ui"],
  [/^illustrat|^drawing|^sketch|^paint/i, "ilustracion-arte-digital"],
  [/^typograph|^font|^typeface|^adobe-fonts/i, "diseno-editorial"],
  [/^photograph|^photo-|^retouch|^restor/i, "fotografia-producto"],
  [/^animat|^keyframe|^easing/i, "animacion-motion"],
  [/^transcri|^caption|^subtitle/i, "produccion-audiovisual"],
  [/^experiment|^a-b-|^ab-test|^personalisa|^personaliz/i, "marketing-digital"],
  [/^packaging|^print|^vector|^palette|^colou?r/i, "diseno-grafico-digital"],
  [/^editorial|^layout|^grid|^pagination/i, "diseno-editorial"],
  [/^document|^report-|^proposal|^template/i, "diseno-editorial"],
  [/^2d-games|^game-design|^game-art|^level-design/i, "ilustracion-arte-digital"],
  [/^3d-|^game-|^engine-|^web-game/i, "diseno-3d"],
  [/^adobe-|^figma|^sketch-|^canva/i, "diseno-grafico-digital"],
  [/^seo|^keyword|^backlink|^serp/i, "seo-posicionamiento"],
  [/^social|^instagram|^tiktok|^linkedin|^twitter|^x-|^thread/i, "redes-sociales"],
  [/^audio|^sound|^music|^voice|^speech|^podcast/i, "produccion-audio-musica"],
  [/^video|^film|^ffmpeg|^clip|^reel/i, "produccion-audiovisual"],
  [/^brand|^logo|^naming|^identity/i, "branding-identidad"],
  [/^copy|^writ|^blog|^newsletter|^content/i, "redaccion-publicitaria"],
  [/^inventory|^warehouse|^logistic|^supply|^stock|^shipping/i, "logistica-inventario"],
  [/^research|^audit|^competitor|^survey|^interview|^persona/i, "investigacion-analisis"],
  [/^artifact|^memo-|^letterhead|^brief-|^guide-/i, "diseno-editorial"],
  [/^ability|^spectrum-mapping/i, "diseno-producto-ux-ui"],
  [/^base44|^agent-|^automation|^awesome-rea|^babysit|^reverse|^ghidra|^binary|^decompil/i, "desarrollo-software"],
];

// Infraestructura del agente: no pertenece a ningún departamento de agencia.
const TECNICO_PREFIX = /^(apple|android|ios|swiftui|alphagenome|alphafold|ensembl|pdb-|foldseek|cheminformatics|biomolecul|qt-|gcp-|aws-|azure|terraform|k8s|kubernetes|docker|sql|postgres|graphql|react-|vue-|svelte|nextjs|node-|python-|rust-|golang|java-|kotlin-|cpp-|c-|security-|auth-|blockchain|solidity|stripe|twilio|shopify|wordpress)/i;

const TECNICO = /\b(android|ios|swift|swiftui|kotlin|java|python|c\+\+|rust|golang|go\b|react|vue|svelte|node|api|database|sql|postgres|docker|kubernetes|gcp|aws|azure|terraform|bioinform|genom|protein|alphafold|ensembl|pdb|qt|ci\/cd|devops|security|auth|blockchain|smart contract|solidity|mobile app|flutter|game engine|graphql|microservice|observability)\b/i;

const SISTEMA = /\b(skill[- ]creat|skill[- ]install|skill[- ]repair|agent[- ]|subagent|mcp|browser|playwright|tmux|cron|memory|openviking|hooks|rules|sandbox|terminal|filesystem|git(?!hub)|deploy|secrets|cost report|observab|telemetry|workflow|prompt optim|context|harness|opencode|codex|claude code|antigravity|report)\b/i;

function classify(s) {
  if (OVERRIDES[s.name]) {
    const slug = OVERRIDES[s.name];
    const r = RULES.find((x) => x.slug === slug);
    if (r) return r;
    if (slug === "sistema") return { slug, name: "Infraestructura del agente" };
    if (slug === "tecnico") return { slug, name: "Técnico" };
    return null;
  }
  const blob = `${s.name} ${s.description || ""}`;
  let best = null;
  let bestHits = 0;
  for (const r of RULES) {
    const hits = (blob.match(r.re) || []).length;
    if (hits > bestHits) { bestHits = hits; best = r; }
  }
  if (best && bestHits > 0) return best;
  for (const [re, slug] of FAMILIES) {
    if (re.test(s.name)) {
      const r = RULES.find((x) => x.slug === slug);
      if (r) return r;
      if (slug === "sistema") return { slug, name: "Infraestructura del agente" };
    }
  }
  for (const [re, slug] of PREFIX) {
    if (re.test(s.name)) {
      const r = RULES.find((x) => x.slug === slug);
      if (r) return r;
      if (slug === "tecnico") return { slug: "desarrollo-software", name: "Desarrollo de Software" };
      if (slug === "sistema") return { slug, name: "Infraestructura del agente" };
    }
  }
  const byPack = PACK_DEFAULTS[s.origin];
  if (byPack) return RULES.find((r) => r.slug === byPack);
  if (SISTEMA.test(blob)) return { slug: "sistema", name: "Infraestructura del agente" };
  if (TECNICO.test(blob) || TECNICO_PREFIX.test(s.name)) return { slug: "desarrollo-software", name: "Desarrollo de Software" };
  return null;
}

const check = process.argv.includes("--check");
if (!existsSync(MANIFEST)) {
  console.error("✗ falta skills/vendor/manifest.json (ejecute build-skill-manifest)");
  process.exit(1);
}
const m = JSON.parse(readFileSync(MANIFEST, "utf8"));
const byDept = new Map([...SLUGS, "sistema"].map((s) => [s, []]));
const orphans = [];

for (const s of m.skills) {
  const d = classify(s);
  if (!d) { orphans.push(s); continue; }
  byDept.get(d.slug).push(s);
}

const total = m.skills.length;
console.log(`skills: ${total} · clasificadas: ${total - orphans.length} · sin clasificar: ${orphans.length}`);
for (const r of RULES) {
  console.log(`  ${r.slug.padEnd(28)} ${String(byDept.get(r.slug).length).padStart(4)}`);
}
console.log(`  ${"sistema".padEnd(28)} ${String(byDept.get("sistema").length).padStart(4)}`);

if (orphans.length) {
  console.log("\nsin clasificar (primeras 20): " + orphans.slice(0, 20).map((s) => s.name).join(", "));
}
if (check) process.exit(0);

// Anexo por departamento
for (const r of RULES) {
  const list = byDept.get(r.slug).sort((a, b) => a.name.localeCompare(b.name));
  const lines = [
    `# Inventario asignado — ${r.name}`,
    "> Generado por `scripts/route-skills.mjs`. No editar a mano: se regenera.",
    "",
    `**${list.length} skills** empaquetadas asignadas a este departamento.`,
    "",
    "| Skill | Origen | Licencia | Función (extraída de la descripción) |",
    "|---|---|---|---|",
    ...list.map((s) => {
      const desc = (s.description || "").replace(/\|/g, "/").slice(0, 90);
      return `| \`${s.name}\` | ${s.origin} | ${s.license} | ${desc} |`;
    }),
    "",
  ];
  writeFileSync(join(CORE, "departments", r.slug, "ASSIGNED.md"), lines.join("\n"));
}

// Departamentos cuyas skills son propias (no están en skills/vendor): se deja constancia en vez de
// un hueco, para que ningún departamento quede sin inventario.
const OWN = {
  "produccion-multimedia-ia": [
    "higgsfield-web", "flow-web", "heygen-avatar", "fish-audio-voice", "elevenlabs-sfx",
  ],
};
for (const [slug, names] of Object.entries(OWN)) {
  const f = join(CORE, "departments", slug, "ASSIGNED.md");
  if (existsSync(f)) continue;
  const lines = [
    `# Inventario asignado — ${slug}`,
    "> Generado por `scripts/route-skills.mjs`. Este departamento trabaja con **skills propias**",
    "> (colección `skills/ai-multimedia/`), no con paquetes externos.",
    "",
    `**${names.length} skills propias:**`,
    "",
    "| Skill | Ruta |",
    "|---|---|",
    ...names.map((n) => `| \`${n}\` | \`skills/ai-multimedia/${n}/\` |`),
    "",
  ];
  writeFileSync(f, lines.join("\n"));
}

const idx = [
  "# Reparto de skills por departamento",
  "> Generado por `scripts/route-skills.mjs`. No editar a mano.",
  "",
  `Total empaquetado: **${total} skills**. Clasificadas: **${total - orphans.length}**. Sin clasificar: **${orphans.length}**.`,
  "",
  "| Departamento | Skills | Anexo |",
  "|---|---|---|",
  ...RULES.map((r) => `| ${r.name} | ${byDept.get(r.slug).length} | \`departments/${r.slug}/ASSIGNED.md\` |`),
  `| Infraestructura del agente (no es departamento) | ${byDept.get("sistema").length} | — |`,

  "",
];
if (orphans.length) {
  idx.push("## Sin clasificar", "", "| Skill | Origen | Descripción |", "|---|---|---|");
  for (const s of orphans) idx.push(`| \`${s.name}\` | ${s.origin} | ${(s.description || "").replace(/\|/g, "/").slice(0, 80)} |`);
  idx.push("");
}
writeFileSync(join(CORE, "departments", "ROUTING.md"), idx.join("\n"));
console.log("\n✓ anexos escritos en departments/<slug>/ASSIGNED.md y departments/ROUTING.md");
