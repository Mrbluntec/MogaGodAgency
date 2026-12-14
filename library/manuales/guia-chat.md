# Guía del chat: peticiones y capacidades

> Manual de la agencia · **Edición 2026 · Rev. 2** (actualizado 14 dic 2026).
> Fuente: `docs/manuales/guia-chat.html` → PDF `MogaGod_Agency_Guia_Chat_Peticiones_y_Capacidades.pdf`.
> Este Markdown existe para que los agentes lo consulten por memoria
> (`agency memory search library "…"`). El PDF es el artefacto que se entrega;
> si hay discrepancia entre ambos, manda el PDF.
> Regenerar: `docs/manuales/print.sh` (PDF) y `docs/manuales/to-md.py` (este fichero).

---

Guía del Chat, Peticiones y Capacidades · MogaGod Agency

MOGA Guayaquil · Ecuador

Manual de campo · Edición 2026 · Rev. 2

# Agencia
Digital

CHAT, PETICIONES Y CAPACIDADES

4 Capas

Fórmula de petición ejecutiva

6 Áreas

Catálogo completo de capacidades

12+ Prompts

Listos para copiar

0 Ruido

Silencio hasta orden concreta

MOGA Agencia Digital · Guayaquil, Ecuador

Volumen II · Complemento del Manual Maestro de Operación

Invocación: /moga-god-agent · /moga · /agency

Aplicable en Google Antigravity y Claude Code

Actualizado: 14 dic 2026 Rev. 2 · 10 páginas

MogaGod Agency · Guía del Chat 01 · Cómo conversar con la agencia

Capítulo 01

# Cómo funciona el Chat de MogaGod Agency

El chat de MogaGod Agency no es un chatbot genérico: es un despacho ejecutivo . Responde únicamente a órdenes concretas, clasifica cada encargo por departamento y evita gastar tokens o abrir archivos sin motivo.

Paso 1 · Silencio

Nada arranca solo

Si escribes «hola» o pruebas el chat sin encargo, responde en una línea sin ejecutar herramientas ni quemar tokens. La maquinaria despierta sólo con una orden concreta.

Paso 2 · Contexto

Proyecto vs. Consulta

Si trabajas en un proyecto con carpeta, pega el Checkpoint de PROJECT_MAP.md (si no se inyectó solo). Si es una duda puntual, pregunta directo.

Paso 3 · Despliegue

Señal de ejecución real

Sabrás que la agencia enrutó bien cuando anuncie en una línea «Desplegando <agente>.» y entregue archivos o evidencia verificada, no promesas.

## SEC. 01 Anatomía de un turno de chat bien ejecutado

1 · Tu mensaje

/moga-god-agent
+ Cliente / Objetivo
+ Restricciones
+ Formato de salida

2 · Clasificación

Detecta departamento
Lee PROJECT_MAP.md
Anuncia el agente
Carga sólo 1 skill útil

3 · Producción

Tarea corta: en línea
Tarea larga: subagente
Crea archivos reales
Ejecuta tests / render

4 · Auditoría & cierre

Revisión visual / código
Entrega con rutas reales
Actualiza Checkpoint
Registra en WORKLOG

## SEC. 02 Cómo iniciar una petición en Antigravity y en Claude Code

En Google Antigravity

Escribe el slash command de la skill o el workflow global al principio del mensaje:

/moga-god-agent Diseña la propuesta de landing CRO para el cliente claro-ecuador enfocada en planes fibra 500 Mbps. Entrega estructura, copy y tokens.

En Claude Code

Usa /moga o /agency (o pide directo dentro de una carpeta vinculada con bridge.sh ):

/moga Audita el módulo de pagos en src/payments/, corrige la condición de carrera en webhooks y agrega pruebas unitarias antes de entregar.

Regla de oro del chat

No necesitas memorizar el nombre de los 15 agentes ni de las 1.969 skills . Basta con describir qué quieres lograr y en qué formato lo necesitas : MogaGodAgent elige al dueño correcto, carga sólo la skill necesaria y audita la salida antes de entregártela.

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 02 / 10

MogaGod Agency · Guía del Chat 02 · Anatomía de una petición de primera clase

Capítulo 02

# La Fórmula de las 4 Capas para Pedir Trabajo

La diferencia entre una respuesta genérica y un entregable listo para cliente no está en el modelo, sino en la precisión de tu encargo. Si incluyes estas cuatro capas en 3 o 4 líneas, la agencia acierta a la primera.

04

Capa 4 · Entregable exacto (Gema superior)

Qué archivo o formato quieres al final: PDF A4, código en src/ , guion doble columna, PNG transparente, script .jsx .

03

Capa 3 · Restricciones y tono (Lente)

Límites obligatorios: paleta, público en Ecuador, duración en segundos, presupuesto, stack técnico o «sin clichés».

02

Capa 2 · Objetivo medible (Retícula oro)

Qué debe conseguir la pieza o el código: convertir leads, corregir un bug, explicar un proceso o auditar un diseño.

01

Capa 1 · Contexto y cliente (Base obsidiana)

Para qué marca o proyecto es, qué existe ya en disco y qué decisión no se debe cambiar.

## SEC. 03 Comparativa real: Petición Vaga vs. Petición de Primera Clase

Área

Petición vaga (evitar)

Petición ejecutiva (resultados de primera clase)

Diseño / PDF

Débil
«Hazme un PDF explicando mis servicios.»

Óptima
«Crea un PDF A4 de 6 páginas para MOGA Agencia Digital dirigido a gerentes en Guayaquil: portada oscura con logo oficial, 3 paquetes con entregables, casos y CTA a WhatsApp. Audita visualmente cada página.»

Web / CRO

Débil
«Haz una landing bonita para una clínica.»

Óptima
«Para Dr. Jorge Ocaña: diseña landing CRO en Next.js enfocada en agendar consulta. Hero con prueba social, tabla de procedimientos, FAQ y botón fijo de cita. Pasa verificación SEO Gate.»

Código / Bug

Débil
«El login no funciona, arréglalo.»

Óptima
«En src/auth/ , el refresh token falla con 401 tras 15 min. Diagnostica la causa raíz, reescribe el interceptor con cola de reintentos y verifica con tests.»

Video / IA

Débil
«Dame un video de redes para el producto.»

Óptima
«Guion de 20 s en doble columna [VIDEO | AUDIO] con gancho en 3 s para MOGA Convert + prompts técnicos en inglés para 4 escenas en Flow (Gemini Omni 1.2) y voz con Fish Audio.»

Auditoría

Débil
«¿Qué opinas de este flyer?»

Óptima
«Audita flyer_v2.png con visual-analyst : evalúa jerarquía, contraste, legibilidad móvil y retícula. Destruye lo que falle y dame 3 correcciones concretas.»

Truco de ahorro inmediato

Si aún no tienes claras todas las restricciones, termina tu mensaje con: «Si faltan datos críticos antes de producir, hazme máximo 3 preguntas concretas y no empieces a adivinar.»

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 03 / 10

MogaGod Agency · Qué puedes hacer 03 · Estrategia, branding, copy y campañas

Capítulo 03 · Catálogo de capacidades

# Estrategia, Branding, Redacción y Campañas

Liderado por creative-agency-director (módulos VISIÓN, LÉXICO y PROTOCOLO PROMPT) junto a research-director y trend-analyst . Ideal para pensar, posicionar, escribir y auditar marca sin clichés publicitarios.

1 · Branding

ADN de Marca y Sistemas Visuales

Construcción de BRAND_DNA.md , paleta HEX/HSL con reglas de contraste, pares tipográficos, tono de voz, arquitectura de marca y manuales de uso.

/moga-god-agent Crea el BRAND_DNA.md de «Café Pacífico»: marca premium ecuatoriana de exportación. Incluye arquetipo, paleta HEX con ratio de contraste, tipografías y 5 frases prohibidas.

2 · Publicidad

Campañas ATL / BTL / TTL y Briefs

De insight real a concepto paraguas, bajada por canal (vía pública, digital, activación BTL), calendario de oleadas, KPIs medibles y presupuesto orientativo.

/moga-god-agent Construye el brief de campaña de lanzamiento para LUVIB SYS: insight, concepto creativo, 3 pilares de contenido, bajada TTL y KPIs de adquisición.

3 · Módulo Léxico

Copy de Conversión y Guiones

Titulares, manifiestos, secuencias de email, anuncios de pauta y guiones en doble columna [VIDEO | AUDIO] con gancho en los primeros 3 segundos.

/moga-god-agent Escribe 5 variantes de anuncio para Meta Ads (hook + cuerpo + CTA) vendiendo asesoría de branding en Guayaquil. Cero clichés corporativos; tono afilado y directo.

4 · Protocolo Prompt

Ingeniería de Prompts IA

Prompts técnicos en inglés (sin adornos ni sarcasmo) con sujeto, óptica, iluminación, textura, paleta y relación de aspecto para Nano Banana Pro, Seedream 4.5, Kling 4 o Flow.

/moga-god-agent Activa PROTOCOLO PROMPT: genera 4 prompts en inglés para key visual de perfume de lujo en Nano Banana Pro (--ar 4:5), con iluminación de estudio y vidrio ahumado.

5 · Research

Investigación, Benchmark y Tendencias

Análisis competitivo basado en evidencia, detección de brechas de posicionamiento, auditoría de mensajes de competidores y diagnóstico previo a cualquier campaña.

/moga-god-agent Con research-director: analiza 5 competidores de software SaaS de catálogos en LATAM, compara precios, propuestas de valor y señala 3 huecos explotables.

6 · Módulo Visión

Auditoría Creativa Implacable

Crítica técnica de flyers, posts, logos o key visuals existentes: jerarquía, peso visual, tensión espacial, kerning y legibilidad, seguida de 3 alternativas superiores.

/moga-god-agent Audita la pieza propuesta_v1.png bajo Módulo VISIÓN. Señala qué falla en jerarquía y contraste, y propón 3 rediseños concretos listos para producir.

¿Qué no hace bien una petición vaga de marca?

Pedir «un slogan bonito». Pide siempre 3 territorios creativos distintos (ej. institucional, disruptivo y minimalista) con justificación estratégica para elegir con criterio.

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 04 / 10

MogaGod Agency · Qué puedes hacer 04 · Diseño editorial, gráfico, web UX/UI y CRO

Capítulo 04 · Catálogo de capacidades

# Diseño Editorial, Gráfico, Web UX/UI y CRO

Cuando necesitas piezas visuales terminadas, documentos PDF de lujo, presentaciones estratégicas o interfaces web optimizadas para conversión, entran luxury-web-architect , visual-analyst y el departamento de diseno-editorial .

1 · Editorial

PDFs Editoriales, Manuales y Catálogos

Propuestas comerciales, manuales de marca, dossier de servicios, catálogos de producto y tutoriales con retícula precisa, SVG vectoriales, PNG transparentes y auditoría visual.

/moga-god-agent Crea un dossier comercial PDF A4 de 8 páginas para presentar Catálogo Studio Pro a marcas de moda: portada oscura, tabla comparativa, casos y QR de contacto.

2 · Slides

Presentaciones HTML / Decks de Venta

Decks interactivos en HTML con gráficas reales (Chart.js), design tokens coherentes, narrativa de pitch y exportación limpia a PDF para juntas ejecutivas.

/moga-god-agent Diseña una presentación ejecutiva de 10 slides para presentar resultados trimestrales de marketing digital a Claro Ecuador con gráficos de embudo y ROI.

3 · UX/UI · Luxury-Web-Architect

Landings CRO y Arquitectura

Wireframes funcionales, jerarquía de conversión, sistemas de diseño en 3 capas de tokens (primitivos → semánticos → componentes) y micro-interacciones limpias.

/moga-god-agent Diseña el sistema de diseño (DESIGN.md) y la landing CRO para MOGA Convert: hero con demo en vivo, prueba social, tabla de planes y CTA sin fricción.

4 · Calidad Web

Limpieza Visual, Accesibilidad y SEO Gate

Pulido de interfaces existentes ( baseline-ui / improve-ui ), auditoría WCAG/ARIA, metadatos Open Graph, JSON-LD, rendimiento de animaciones y puerta SEO técnica.

/moga-god-agent Revisa nuestra web actual en src/app/: corrige problemas de contraste WCAG, agrega JSON-LD y Open Graph, y ejecuta la puerta técnica seo-gate.

## SEC. 04 Automatización directa en Adobe (Photoshop · Illustrator · InDesign · Figma)

Qué puedes pedir con Flue y ExtendScript

· Exportar lotes de variantes de tamaño (1:1, 4:5, 9:16) desde plantillas de Photoshop o Illustrator.

· Reemplazar textos, precios o SKUs en catálogos de InDesign o PSD desde un CSV.

· Inspeccionar capas, extraer tokens y convertir diseños de Figma en código limpio.

Ejemplo de petición directa

/moga-god-agent Usa Flue sobre el documento abierto en Photoshop: duplica el grupo «Oferta», cambia el precio a $49 y exporta PNG 2x y JPG web en exports/.

Evidencia visual siempre

Al pedir un PDF, una landing o un diseño gráfico, exige: «Renderiza, abre las capturas y verifica que no haya texto cortado ni solapamientos antes de entregar.»

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 05 / 10

MogaGod Agency · Qué puedes hacer 05 · Desarrollo de software, apps y automatización

Capítulo 05 · Catálogo de capacidades

# Desarrollo de Software, APIs, Apps y Automatización

Territorio exclusivo de jarvis-code (Núcleo Lógico). Entrega código de grado producción: SOLID, DRY, tipado estricto, manejo explícito de errores, cero // TODO y verificación real mediante compilación y tests.

1 · Web / API

Aplicaciones Web Full-Stack y SaaS

Frontend React/Next.js/TypeScript, backends Node/Python/Go, bases de datos SQL/Postgres/Supabase, autenticación, pagos (Stripe/PayPhone) y paneles administrativos.

/moga-god-agent Construye el endpoint POST /api/quotes con validación Zod, guardado en Postgres, envío de PDF por correo y pruebas de integración en Vitest.

2 · Mobile / Apple

Apps Móviles y Escritorio (Android · iOS · macOS)

Android moderno (Kotlin, Jetpack Compose, Hilt, Room, Material 3) y ecosistema Apple (Swift 6, SwiftUI, SwiftData, Core ML, App Store release review).

/moga-god-agent Implementa la pantalla de catálogo offline en Jetpack Compose con Room + Flow, estados loading/empty/error y tests unitarios del ViewModel.

3 · Debugging

Depuración Quirúrgica y Refactorización

Cuando un bloque tiene lógica defectuosa, jarvis-code no pone parches frágiles: diagnostica el cuello de botella, reescribe el módulo limpio y prueba el caso límite.

/moga-god-agent La exportación masiva de imágenes se cuelga por memoria al pasar de 80 archivos. Perfilalo, pásalo a streaming con límite de concurrencia y valida con 200 archivos.

4 · Automatización

Scripts, Scrapers y Automatizaciones

Herramientas CLI en Python/Node, procesamiento masivo de imágenes/PDF/video con Pillow y ffmpeg, sincronización de archivos y flujos recurrentes.

/moga-god-agent Escribe un script Python que tome una carpeta de fotos de producto, recorte el fondo blanco a PNG transparente, redimensione a 1200×1200 y genere un CSV de inventario.

## SEC. 05 Modo Despliegue y Checklist de Seguridad (OWASP)

Qué verifica automáticamente

Secretos y variables. Cero claves hardcodeadas; todo en .env y validado al arranque.

Resiliencia de red. Validación de esquemas en entrada/salida, idempotencia y retries con backoff exponencial.

Qué incluye el código entregado

Verificación real. Compilación, linter y suite de tests ejecutados en terminal antes de reportar terminado.

Puerta humana obligatoria

Confirmación del Señor. Deploy a producción, migraciones de BD, borrado de datos o envíos reales a clientes nunca se ejecutan sin tu «Sí» explícito.

Consejo de oro para código

Cuando reportes un error, pega el mensaje exacto de consola y la ruta del archivo. Ahorras hasta un 70% de tokens al evitar que el agente explore el repositorio a ciegas.

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 06 / 10

MogaGod Agency · Qué puedes hacer 06 · Motion graphics, video, 3D, audio y media IA

Capítulo 06 · Catálogo de capacidades

# Motion, Video, 3D, Audio y Producción IA

Aquí se coordinan motion-vfx-master , after-effects-master , ai-multimedia-producer , audio-sound-architect y audiovisual-analyst para producir piezas audiovisuales completas y verificadas por frames.

After Effects · Expresiones · Lottie

Construcción directa vía ae-mcp o Flue , scripts .jsx con beginUndoGroup , MOGRTs, kinetic typography, logo reveals y exportación ligera a Bodymovin/Lottie.

Blender 3D (Headless bpy + MCP)

Modelado procedural reproducible sin abrir Blender ( blender --background --python ) con puertas de validación geométrica, o ajuste fino en vivo con blender-mcp .

Edición de Reels 9:16

Formatos nativos listos: /split-screen (visuales arriba, hablante abajo), /ranking-list (tier list S-F), /orbit-reel (anillo 3D), /picture-stack , /scene-switch y /visual-notes .

## SEC. 06 3D para navegador y referencia oficial

Propia · threejs-official-docs

API oficial de three.js r187 en disco ( llms.txt + llms-full.txt , 379 KB), pineada por tag y con script de refresco; se consulta con grep , nunca volcando el fichero en contexto. Evita APIs inventadas y el patrón obsoleto three.min.js r128.

Propia · web3d-asset-pipeline

Cadena DCC → navegador (Blender → GLB → glTF Transform → Draco/Meshopt → KTX2/BasisU), proxies de colisión, LODs y verificación en runtime; presupuesto de HUD 3D (centro de pantalla despejado, información secundaria en cajones) y pipeline de sprites 2D (strip primero, escala y ancla compartidas).

## SEC. 07 Motion para web y MCP de documentación

Pack motiondivision-ai-kit

Cuatro skills de motion para web:

animate-motion docs-motion css-spring upgrade-motion

MCP motion · 4 entornos

Registrado en los 4 entornos (gratis, sin cuenta): search-motion-docs (documentación, ejemplos y catálogo Motion UI con nota MotionScore) e insert-motion-component .

Motion+ de pago: search-motion-source , editor de transiciones y performance-audit . No prometerlo.

## SEC. 08 Peticiones listas para producción audiovisual e IA (lista blanca)

After Effects / Motion · after-effects-master

/moga-god-agent Crea un script .jsx para AE 2024+ (1080×1920, 30 fps, 6 s) que anime un lower third de lujo con null CTRL, easing cúbico y render de verificación.

Imagen & PNG transparentes · Nano Banana Pro

/moga-god-agent Genera 3 iconos 3D de obsidiana y oro con Nano Banana Pro sobre fondo sólido y entrégamelos recortados en PNG transparente limpio en assets/.

Video IA en Google Flow / Kling · Gemini Omni 1.2

/moga-god-agent Opera Google Flow para producir 3 escenas cinematográficas de 5 s con control de primer/último frame para el comercial de LUVIB SYS y descarga los clips.

Locución, SFX y avatar · Audio + HeyGen

/moga-god-agent Adapta este guion con pausas fonéticas para Fish Audio (español neutro), añade 4 stings y ambience con ElevenLabs y prepara el brief de lip-sync para HeyGen.

Regla de evidencia audiovisual

Ningún video o composición está terminado al generar el archivo. La agencia debe renderizar contact sheets por beat o frames clave y revisarlos antes de firmar la entrega.

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 07 / 10

MogaGod Agency · Flujos avanzados 07 · Encargos multi-agente, iteración y auditoría

Capítulo 07

# Cómo Pedir Proyectos Encadenados e Iteraciones

El verdadero poder de MogaGod Agency aparece cuando una sola petición coordina varios departamentos en cadena —manteniendo un mismo ADN visual y técnico— y luego exige una auditoría independiente.

## SEC. 09 Ejemplo 1 · Encargo mixto completo (4 departamentos en una orden)

/moga-god-agent Proyecto nuevo para el cliente dr-jorge-ocana : lanzamiento de campaña de cirugía estética facial.
Ejecuta en orden estricto:
1) creative-agency-director: define concepto, copy de landing y 3 anuncios + Design Tokens en PROJECT_MAP.md.
2) luxury-web-architect: estructura la landing CRO de 6 secciones respetando esos tokens exactos.
3) jarvis-code: implementa la landing en Next.js y pasa validación seo-gate.
4) memory-keeper: actualiza Checkpoint y registra todos los artefactos en WORKLOG.md.

Por qué funciona: cada agente recibe el artefacto firmado por el anterior. Los colores, tipografías y promesas de venta nunca se contradicen entre la campaña y el código final.

## SEC. 10 Cómo pedir correcciones e iteraciones sin perder el hilo

Regla de la corrección quirúrgica

Cita exactamente qué conservar: «Mantén la portada y la paleta; cambia sólo el tono de la página 4 a más técnico.»

Usa referencias numéricas: «Reduce el margen en página 5, acorta el titular a máximo 6 palabras.»

Pide opciones cuando dudes: «Dame 3 enfoques distintos en 3 líneas cada uno antes de producir el final.»

Cómo exigir auditoría independiente

Recuerda la regla «Quien audita no produce» . Tras terminar una pieza importante, puedes pedir en el siguiente turno:

/moga-god-agent Audita el entregable anterior con un agente independiente (visual-analyst o research-director). Lista fallos reales con evidencia y dime qué rehacer antes de enviarlo al cliente.

## SEC. 11 Flujos recomendados con comandos nativos de Antigravity

Cuándo usarlo

Atajo sugerido

Qué consigues en la conversación

Proyecto complejo

/plan o /grill-me

Alinear arquitectura y resolver decisiones de diseño con preguntas antes de escribir código o maquetar.

Investigación profunda

/boost

Pensamiento profundo, múltiples perspectivas y verificación rigurosa para problemas difíciles.

Trabajo largo / nocturno

/goal

Ejecución persistente y exhaustiva hasta cumplir al 100% el objetivo definido.

Conversación extensa

/compact

Compactar el historial para liberar ventana de contexto tras guardar el Checkpoint en PROJECT_MAP.md .

Webs / Apps en vivo

/browser

Navegar, probar formularios, revisar staging u operar estudios web como Google Flow.

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 08 / 10

MogaGod Agency · Control y seguridad 08 · Control del chat, tokens y errores a evitar

Capítulo 08

# Control de Tokens, Seguridad y Errores Comunes

Saber qué evitar en el chat ahorra tiempo, dinero y retrabajo. Estas son las señales de control que la agencia te dará durante una sesión y los 6 errores más frecuentes que conviene eliminar.

## SEC. 12 Las 3 alarmas inteligentes que puedes ver en el chat

Vigilante FinOps · aviso > 50k tokens

Si pides leer logs gigantes, 40 archivos o un PDF enorme, mogaagent frena, estima el gasto y propone grep o subagente ligero. Acepta la vía barata salvo necesidad real.

Puerta de seguridad · acción irreversible

Antes de desplegar a producción, borrar archivos, migrar una base de datos o enviar correos reales, MogaGodAgent se detendrá a pedir confirmación explícita.

Panel /consumo · auditoría de gasto

Escribe /consumo en cualquier momento para ver archivos leídos, subagentes lanzados, dónde se concentró el gasto de tokens y cómo optimizar la sesión.

## SEC. 13 Los 6 errores más comunes al usar el chat (y su solución)

Error habitual en el chat

Consecuencia negativa

Solución de primera clase

1. Mezclar 3 clientes en el mismo chat

Contamina el contexto, confunde paletas y dispara el consumo de tokens.

Un chat por cliente/proyecto; cierra con Checkpoint y abre chat limpio.

2. Pedir «hazlo todo» sin definir formato

Entrega texto genérico en chat en vez de un archivo listo para usar.

Especifica siempre la ruta o formato final (PDF, .tsx , .jsx , PNG).

3. Pedir diseño de marca a jarvis-code

Rompe la reserva de departamentos; resultado técnico pero sin dirección de arte.

Deja que Moga enrute: primero creative-agency-director , luego código.

4. Dejar todos los MCPs activos en Antigravity

Paga decenas de miles de tokens en esquemas que no usas cada turno.

Usa agency mcp defer <srv> --cliente antigravity en servidores pesados.

5. No cerrar con Checkpoint antes de /clear

La siguiente sesión vuelve a explorar el repositorio desde cero.

Pide: «Actualiza el Checkpoint de PROJECT_MAP.md y registra el worklog».

6. Aceptar piezas visuales sin ver capturas

Cortes de texto, márgenes rotos o halos en PNG llegan al cliente.

Exige siempre auditoría visual de capturas renderizadas antes del done .

Regla de oro para cambiar entre Claude Code y Antigravity a mitad de un proyecto

Antes de cerrar en un cliente, escribe en el chat: «Cierra el hito: actualiza PROJECT_MAP.md, registra en WORKLOG.md y reindexa memoria.» Al abrir el otro cliente en la misma carpeta, escribe: «/moga-god-agent Lee el Checkpoint de PROJECT_MAP.md y continúa con el siguiente paso.» — Transición instantánea con pérdida cero.

## SEC. 14 Referencia web

design.recordmee.com

Prompts listos y destacados para sitios web tridimensionales.

recordmee.com

Sitios galardonados e inspiración curada por secciones: 3D, Agency, AI Product, Finance.

skill.lounchpad.com

300 habilidades con prompts de un clic.

recent.design

Galería: webs, launch videos, OG images, app screens y app icons.

fontinlogo.com

Las tipografías que usan las marcas.

Son fuente de criterio, no de plagio , y no son whitelist de media: imagen sólo Nano Banana Pro / Seedream 4.5 ; video sólo Kling 4 / Gemini Omni 1.2 / Seedance 2 Mini .

MOGA Agencia Digital · Guía del Chat, Peticiones y Capacidades Manual de campo · Edición 2026 · Rev. 2 · 09 / 10

MogaGod Agency · Biblioteca express 09 · 12 prompts listos para copiar y pegar

Capítulo 09 · Tarjeta de bolsillo

# 12 Peticiones Listas para Copiar y Pegar

Reemplaza lo que está entre [corchetes] y pégalo directo en Antigravity o Claude Code. Cada plantilla activa el agente correcto y exige entregable real.

01 · Alta y ADN de cliente · Branding

/moga-god-agent Crea el cliente [Nombre], redacta su BRAND_DNA.md (paleta HEX, tipografía, voz y prohibiciones) e inicializa PROJECT_MAP.md.

02 · Propuesta / PDF de lujo · Editorial

/moga-god-agent Diseña un PDF A4 de [N] páginas para [Cliente] sobre [Tema]. Incluye activos PNG transparentes, portada oscura y audita cada página.

03 · Campaña publicitaria TTL · Campaña

/moga-god-agent Brief completo para [Producto] en Ecuador: insight, concepto, bajada digital + BTL, 5 copys de pauta y tabla de KPIs.

04 · Guion reel 9:16 (doble columna) · Léxico

/moga-god-agent Guion de [20s] en doble columna [VIDEO | AUDIO] para [Marca], con gancho en los primeros 3 s y CTA directo a WhatsApp.

05 · Landing CRO completa · Web / CRO

/moga-god-agent Cadena completa para [Cliente]: copy + tokens (creative), arquitectura CRO (luxury-web) e implementación + seo-gate (jarvis-code).

06 · Nueva feature de código · Jarvis-code

/moga-god-agent En [ruta/], implementa [funcionalidad] con tipado estricto, manejo de errores explícito y tests automatizados ejecutados.

07 · Fix quirúrgico de bug · Debug

/moga-god-agent Error exacto: [pegar error]. Diagnostica causa raíz en [archivo], reescribe el bloque limpio y comprueba con prueba de regresión.

08 · Script After Effects (.jsx) · Motion

/moga-god-agent Crea script .jsx para AE 2024+ ([1080x1920], [30fps], [8s]) con null CTRL, curvas suaves y beginUndoGroup para [animación].

09 · Prompts imagen / video IA · Prompt IA

/moga-god-agent Activa PROTOCOLO PROMPT: 4 prompts en inglés técnico para Nano Banana Pro (--ar 4:5) y 3 escenas para Flow (Gemini Omni 1.2).

10 · Auditoría visual independiente · Auditoría

/moga-god-agent Audita [archivo.png/pdf] con visual-analyst: evalúa jerarquía, contraste y retícula; señala fallos reales y da 3 mejoras.

11 · Benchmark de competencia · Research

/moga-god-agent Con research-director: compara [5 competidores] en propuesta de valor, precios y UX; resume 3 oportunidades concretas en tabla.

12 · Cierre, consumo y handoff · FinOps

/consumo — Muéstrame el gasto de esta sesión, actualiza el Checkpoint de PROJECT_MAP.md y registra los entregables en WORKLOG.md.

MOGA Agencia Digital · Guayaquil, Ecuador · Guía del Chat Manual de campo · Edición 2026 · Rev. 2 · 10 / 10
