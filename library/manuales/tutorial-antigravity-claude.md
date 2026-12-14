# Tutorial de instalación y operación en Antigravity y Claude Code

> Manual de la agencia · **Edición 2026 · Rev. 2** (actualizado 14 dic 2026).
> Fuente: `docs/manuales/tutorial-antigravity-claude.html` → PDF `MogaGod_Agency_Tutorial_Antigravity_Claude.pdf`.
> Este Markdown existe para que los agentes lo consulten por memoria
> (`agency memory search library "…"`). El PDF es el artefacto que se entrega;
> si hay discrepancia entre ambos, manda el PDF.
> Regenerar: `docs/manuales/print.sh` (PDF) y `docs/manuales/to-md.py` (este fichero).

---

Manual Maestro de Operación · Antigravity & Claude Code · MogaGod Agency

MOGA Guayaquil · Ecuador

Manual de campo · Edición 2026 · Rev. 2

# Agencia
Digital

ANTIGRAVITY & CLAUDE CODE

1 + 14 Agente dios & especialistas

Mando centralizado

20 / 20 departamentos

Operativos

16 Herramientas

MCP compartidas

100% Memoria única

Multi-cliente

MOGA Agencia Digital · Guayaquil, Ecuador

Arquitectura dirigida por Miguel Ángel Ordóñez Ramos

Fuente canónica: ~/SuperAgenteGlobal/ai-agency-core

Compatible con Antigravity · Claude Code · Codex · OpenCode

Actualizado: 14 dic 2026 Rev. 2 · 10 páginas

MogaGod Agency 01 · Arquitectura y doctrina

Capítulo 01

# Qué es MogaGod Agency y cómo manda

El problema clásico de trabajar con múltiples agentes de IA es la amnesia fragmentada: Antigravity recuerda una decisión, Claude Code otra y ninguna conoce el ADN del cliente. MogaGod Agency elimina esa fractura mediante una sola fuente de verdad en disco, un servidor MCP unificado y una arquitectura de mando centralizado Hub-and-Spoke .

## SEC. 01 Arquitectura de Mando Centralizado (Hub-and-Spoke)

Orden concreta

Antigravity o
Claude Code

Hub central

MogaGodAgent
Clasifica · Despliega
Audita · Firma entrega

Departamento

20 unidades con mandato y puertas

Agente

14 especialistas
+ 4 módulos

Skills

Carga diferida
y evidencia

MEMORIA COMPARTIDA · clients/<slug>/ · PROJECT_MAP.md · WORKLOG.md · MCP agency-core · motion

## SEC. 02 Las 7 Reglas de Hierro de Operación

01

Silencio hasta orden concreta

Ninguna sesión ejecuta herramientas, MCPs ni protocolos de arranque por iniciativa propia. Un saludo se responde en una línea; sólo una orden activa la maquinaria.

02

Quien audita no produce

El agente que crea una pieza está sesgado para revisarla. Toda entrega relevante se somete a auditoría independiente antes de firmarse como done .

03

No inventas ni supones

Prohibido fabricar métricas, resultados de pruebas o capturas no abiertas. Si algo no se pudo medir, se declara explícitamente el hueco.

04

Carga diferida obligatoria

Ninguna skill, esquema MCP ni archivo pesado se carga «por si acaso». Se lee una skill cuando aplica y se avisa antes de superar ~50k tokens.

05

Cero adulación, máxima etiqueta

Voz ejecutiva británica, directa y sin relleno corporativo. Si una propuesta es mediocre, se señala con argumentos técnicos y tres alternativas superiores.

06

Sin artefacto no hay done

El traspaso entre departamentos lleva archivos reales y registro en WORKLOG.md , nunca promesas sueltas en la conversación.

Regla de acciones irreversibles y lista blanca de media

Todo despliegue a producción, borrado, migración o envío a terceros requiere confirmación explícita del Señor. En generación multimedia IA, únicamente se aprueban Nano Banana Pro y Seedream 4.5 para imagen, y Kling 4 , Gemini Omni 1.2 o Seedance 2 Mini para video.

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 02 / 10

MogaGod Agency 02 · Instalación y anatomía en disco

Capítulo 02

# Instalación, Requisitos y Anatomía del Paquete

MogaGod Agency funciona de forma portable y no destructiva. Nunca sobrescribe sus configuraciones previas ni borra clients/ o state/ : siempre crea copias de seguridad antes de escribir y registra el servidor MCP en los cinco destinos locales.

## SEC. 03 Tres vías de instalación (macOS · Linux · Windows WSL)

Opción A · recomendada

Instalador un comando

Descarga el repo completo, assets de oficina 3D y 42 packs de skills (~3 min en frío).

curl -fsSL https://raw.githubusercontent.com/Mrbluntec/MogaGodAgency/main/install.sh | bash

Opción B · paquete npm

Instalación vía npx

Instalación ligera (~770 KB + packs). Ideal para máquinas rápidas sin sprites 3D.

npx mogagod install npx mogagod update npx mogagod doctor

Opción C · sin red / clon

Clon manual o --no-skills

Baja de 30 s omitiendo packs externos; la agencia y el MCP operan al 100%.

git clone https://github.com/Mrbluntec/MogaGodAgency.git ~/ai-agency-core bash ~/ai-agency-core/install.sh

Licencia de un pack · remotion-dev-skills

El pack remotion-dev-skills no es MIT: se distribuye bajo Remotion License (source-available, no MIT) . Free License hasta 3 empleados; Company License por encima de esa plantilla.

## TABLA 01 Requisitos del sistema

Herramienta

Función

Nivel

Node.js ≥ 18

Servidor MCP, CLI y scripts

OBLIGATORIO

Git + rsync

Versionado de memoria y sync

OBLIGATORIO

Python 3

Utilidades y servidor oficina

OBLIGATORIO

Blender 5.2 / AE

blender-mcp y ae-mcp

OPCIONAL

Flue / ffmpeg

Puente Adobe y render video

OPCIONAL

## TABLA 02 Dónde vive cada pieza en su Mac

Ruta

Qué contiene

~/MogaGodAgency

Enlace simbólico al paquete real

~/SuperAgenteGlobal/ai-agency-core

Núcleo real, agentes, skills y clientes

~/.local/bin/agency

CLI global agency en el PATH

~/.claude/

MCP, hooks, skills y comandos Claude

~/.gemini/

Configuración y skills de Antigravity

## SEC. 04 Verificación obligatoria y gestión de dependencias

# 1. Diagnóstico integral (debe terminar en "Estado: sano.") agency doctor # 2. Comprobar qué herramientas externas faltan agency deps check agency deps plan agency deps apply --yes # 3. Propagar cambios tras editar core/MOGAGOD.md bash ~/MogaGodAgency/scripts/sync-env.sh # 4. Reversión exacta (no borra clients/ ni state/) bash ~/MogaGodAgency/scripts/uninstall.sh

Privacidad por diseño

Las carpetas clients/ (ADN de marca, briefs y worklogs), state/ (vault MCP y respaldos) y su biblioteca personal de skills nunca viajan en el repositorio público . Para respaldar su agencia completa ejecute:

tar czf ~/agency-backup-$(date +%F).tgz -C ~ ai-agency-core

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 03 / 10

MogaGod Agency 03 · Uso en Antigravity y Claude Code

Capítulo 03

# Operación Dual: Google Antigravity y Claude Code

Puede iniciar una campaña o arquitectura en Claude Code y continuarla en Antigravity sin perder un solo matiz. Ambos clientes leen exactamente los mismos contratos de agente, la misma memoria de cliente y el mismo servidor MCP agency-core .

## SEC. 05 Tabla comparativa operativa: Antigravity vs. Claude Code

Capacidad

Google Antigravity (IDE / App / CLI)

Claude Code (terminal / IDE)

Cómo invocar la agencia

Slash command /moga-god-agent (skill) o workflows globales /moga y /agency .

Comandos /moga y /agency , o delegando al agente nativo en ~/.claude/agents/ .

Registro del MCP

~/.gemini/settings.json y ~/.gemini/antigravity/mcp_config.json .

~/.claude.json / claude mcp add agency-core -- node .../server.mjs .

Skills enlazadas

~/.gemini/config/skills/ (catálogo ligero; cuerpo bajo demanda).

~/.claude/skills/ (invocación por nombre o lectura bajo demanda).

Diferido de MCP (ahorro real)

No difiere esquemas nativamente. Usar agency mcp defer <srv> --cliente antigravity (escribe "excluded" ; nunca enabled ).

Sí difiere nativamente vía ToolSearch (coste ~0 por turno). agency mcp defer mueve al vault si desea apagar el proceso.

Oficina 3D y hooks

Publica actividad en la oficina virtual mediante CLI ( agency worklog add / agency media-status ).

Hooks automáticos en ~/.claude/settings.json ( PreToolUse / PostToolUse ) + puente directo a oficina 3D.

Context-Mode

Activo y verificado (intercepta salidas largas en SQLite local).

Activo y verificado (complementa ToolSearch ahorrando tokens de salida).

## SEC. 06 Flujos recomendados en cada cliente

Flujo recomendado en Antigravity

Abra su carpeta de proyecto vinculada con bridge.sh (lee GEMINI.md automáticamente).

Inicie con /moga-god-agent + su orden concreta y pegue el Checkpoint si el mapa no fue inyectado.

Mantenga diferidos servidores pesados no usados (ej. rea , ghidra-mcp ) con agency mcp defer para preservar ventana de contexto.

Ideal para: visuales multimodales, navegador interactivo, subagentes paralelos y generación con Nano Banana Pro.

Flujo recomendado en Claude Code

Ejecute claude dentro de la carpeta del proyecto (lee CLAUDE.md enlazado a AGENTS.md ).

No desactive ToolSearch : permite tener todos los MCPs disponibles con coste cercano a cero por turno.

Use /consumo (apoyado en mogaagent ) para auditar gasto de tokens y cerrar con checkpoint antes de /clear .

Ideal para: refactorización masiva, ingeniería backend/frontend profunda, scripts CLI y pipelines automatizados.

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 04 / 10

MogaGod Agency 04 · Consejo de agentes y módulos

Capítulo 04

# Los 14 Agentes Internos y sus 4 Módulos

El enrutamiento se decide por función , nunca por comodidad. MogaGodAgent anuncia en una línea «Desplegando <agente>.» , ejecuta en línea si la tarea es breve o lanza un subagente aislado con el contrato y el PROJECT_MAP.md si es extensa.

## SEC. 07 Mapa canónico de enrutamiento (departments/OWNERS.json)

Disparador / función

Agente dueño

Ámbito de responsabilidad real

Buscar / Indexar / Consumo

mogaagent + search-director

FinOps de tokens (Portero/Vigilante), lectura mínima e investigación web/archivos.

Desarrollar / API / Deploy

jarvis-code

Sólo Desarrollo de Software y Desarrollo Multimedia. Código de producción y OWASP.

Marca / Campaña / Copy / Prompts

creative-agency-director

Branding, Redacción, Gráfico, Ilustración, Editorial, Redes y Marketing.

UI/UX / Landing / CRO

luxury-web-architect

Diseño de Producto digital, arquitectura de conversión y sistemas de diseño.

Foto / Pieza estática / Impreso

visual-analyst

Fotografía de producto, auditoría visual objetiva y arte final impreso.

Animación / Motion / 3D / Shaders

motion-vfx-master

Animación, Motion Graphics, Diseño 3D, WebGL/R3F y videojuegos.

After Effects puro (.jsx / Lottie)

after-effects-master

Expresiones comentadas, scripts ExtendScript, MOGRT y control vía ae-mcp /Flue.

Audio / Música / Locución / SFX

audio-sound-architect

Composición, locución natural (Fish Audio), diseño sonoro (ElevenLabs) y mezcla.

Edición / Montaje / Color

audiovisual-analyst

Ritmo de corte, retención sin sonido, corrección de color y revisión por contact sheet.

Imagen / Video / Avatar IA

ai-multimedia-producer

Producción IA bajo lista blanca: Nano Banana Pro, Seedream 4.5, Kling 4, Omni 1.2.

Investigación / SEO / Logística

research-director + trend-analyst

Diagnóstico basado en evidencia, benchmark, SEO técnico y logística.

Memoria / Handoff / Clientes

memory-keeper

Onboarding de clientes, custodia de WORKLOG.md y cierre de checkpoints.

## SEC. 08 Los 4 Módulos de Trabajo (modos internos de su dueño)

Creative-director · Visión

Auditoría clínica de jerarquía, peso visual, retícula, contraste, kerning y color.

Creative-director · Léxico

Ganchos en 3 s, cero clichés, slogans, CTAs y guiones en doble columna [VIDEO | AUDIO] .

Creative-director · Protocolo prompt

Frío y metódico, sin sarcasmo. Prompts técnicos en inglés para imagen/video/audio y LLM.

Jarvis-code · Núcleo lógico

Arquitectura SOLID/DRY, tipado estricto, manejo explícito de errores y despliegue seguro.

## SEC. 09 Cadena canónica de un encargo mixto (ej. landing page de alta conversión)

Nunca delegue un encargo creativo en jarvis-code por comodidad. Los Design Tokens fluyen por PROJECT_MAP.md :

1 · creative-agency-director

Concepto · Copy · Tokens

2 · luxury-web-architect

UI/UX · Retícula · CRO

3 · jarvis-code

Implementación · Tests

4 · memory-keeper

Checkpoint · Worklog

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 05 / 10

MogaGod Agency 05 · Órgano de 20 departamentos

Capítulo 05

# Los 20 Departamentos Operativos

Un departamento no es un agente: es una unidad de responsabilidad con mandato, alcance, entregables y puertas de calidad en su DEPARTMENT.md . Todos los 20 departamentos están en estado operativo y respaldados por el reparto de 1.969 skills en departments/ROUTING.md .

01

Branding e Identidad

branding-identidad

Que la marca se reconozca en cualquier soporte. Fuente única de Design Tokens.

02

Investigación y Análisis

investigacion-analisis

Ver lo que hay antes de opinar. Diagnóstico con evidencia medible.

03

Redacción Publicitaria

redaccion-publicitaria

Palabras que venden sin mentir. Copy, manifiestos y guiones.

04

Diseño Gráfico y Digital

diseno-grafico-digital

Piezas que se entienden y se leen en su canal con jerarquía limpia.

05

Ilustración y Arte Digital

ilustracion-arte-digital

Imagen propia y dirección artística donde la fotografía no alcanza.

06

Fotografía de Producto

fotografia-producto

Fiel a lo que se vende, deseable a lo que se compra.

07

Diseño de Producto (UX/UI)

diseno-producto-ux-ui

Interfaces que se usan sin manual. Flujos, prototipos y CRO.

08

Animación y Motion

animacion-motion

Movimiento con intención. Curvas, timing en frames, AE y Lottie.

09

Diseño Editorial

diseno-editorial

Publicaciones, manuales y catálogos que se leen de principio a fin.

10

Producción Audiovisual

produccion-audiovisual

Piezas que retienen y se entienden incluso sin sonido.

11

Audio y Música

produccion-audio-musica

Sonido que sostiene la imagen: locución, SFX, jingles y mezcla.

12

Redes Sociales

redes-sociales

Comunidad, calendario y distribución con voz propia de marca.

13

Marketing Digital

marketing-digital

Convertir atención en ingreso medible mediante embudos y pauta.

14

SEO y Posicionamiento

seo-posicionamiento

Aparecer en Google y motores generativos, y ser elegido.

15

Logística e Inventario

logistica-inventario

Que lo diseñado exista, llegue a tiempo y cuadre en inventario.

16

Diseño 3D

diseno-3d

Que lo imaginado tenga volumen, peso, escala y validación geométrica.

17

Desarrollo de Software

desarrollo-software

Que el programa funcione, escale y no se caiga el lunes.

18

Desarrollo Multimedia

desarrollo-multimedia

Integración técnica para operar cualquier plataforma de medios.

19

Producción Multimedia IA

produccion-multimedia-ia

Guion aprobado → voz, imagen, video y avatar listos para montaje.

20

Clientes

clientes

Registro único por cliente, worklog inmutable y auditoría de Moga.

## SEC. 10 Las 5 Reglas de Traspaso entre Departamentos

Nada sale al cliente sin auditoría del orquestador.

Quien audita no produce (Investigación diagnostica; el dueño corrige).

Los tokens fluyen desde Branding: inventar un color rompe el sistema.

El traspaso lleva artefacto real en disco, nunca sólo conversación.

Un departamento en estado armazón no simula ejecución automática.

## SEC. 11 Comandos de inspección departamental

# Listar los 20 departamentos con estado y mandato agency dept list # Abrir contrato completo de un departamento agency dept show branding-identidad # Crear un departamento nuevo desde plantilla agency dept new "Fotografía de Moda"

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 06 / 10

MogaGod Agency 06 · Memoria compartida, PROJECT_MAP y MCP

Capítulo 06

# Memoria Compartida, PROJECT_MAP.md y Servidor MCP

La memoria de cada cliente vive en clients/<slug>/ y es consultable tanto desde terminal ( agency ) como desde herramientas nativas del servidor MCP agency-core en Antigravity y Claude Code.

## SEC. 12 Anatomía de clients/<slug>/

Archivo

Qué contiene

BRAND_DNA.md

Paleta, tipografía, voz de marca y restricciones.

PROJECT_MAP.md

Mapa ejecutivo ( máx. 150 líneas ): grafo Mermaid, Design Tokens, índice de módulos y Checkpoint.

WORKLOG.md + worklog.json

Registro único append-only ; corregir es añadir, nunca borrar.

CHANGELOG_LOG.md

Historial de hitos y decisiones clave.

memory/index.json

Índice léxico TF-IDF (1024 dimensiones, similitud coseno) sin dependencias de red ni APIs externas.

## SEC. 13 Ciclo de vida diario (CLI agency)

# 1. Estado global (~20 líneas, sin abrir archivos) agency brief # 2. Crear cliente y enlazar carpeta de proyecto agency new "Estudio Aurora" agency project init . --client estudio-aurora --project "Web 2026" ~/MogaGodAgency/scripts/bridge.sh . estudio-aurora

# 3. Consultar memoria sin leer el proyecto entero agency memory search estudio-aurora "paleta y checkout" # 4. Registrar entrega (sin artefacto no hay done) agency worklog add estudio-aurora --proj web --dept desarrollo-software --agent jarvis-code --action "Checkout integrado" --artifact src/checkout.ts --status done

## SEC. 14 Las 16 Herramientas del Servidor MCP agency-core · motion

Grupo

Herramientas MCP expuestas

Cuándo usarlas

Clientes y brief

agency_brief · agency_list_clients · agency_new_client · agency_context

Arranque de sesión, alta de cliente y carga de contexto resumido.

Memoria vectorial

agency_memory_search · agency_memory_reindex · agency_search

Resolver una duda concreta sin leer repositorios completos.

Worklog y handoff

agency_worklog_add · agency_worklog_list · agency_worklog_pending · agency_log

Registrar artefactos entregados y preparar el relevo entre clientes.

Proyectos y deptos

agency_project_init · agency_dept_list · agency_dept_show · agency_task_create

Inicializar PROJECT_MAP.md y consultar mandatos de departamento.

Oficina 3D

agency_office_open

Abrir o enfocar la planta isométrica en vivo desde cualquier agente.

El puente mágico bridge.sh

Al ejecutar scripts/bridge.sh <carpeta> <slug> , el script escribe AGENTS.md con el cliente activo y crea enlaces simbólicos CLAUDE.md y GEMINI.md apuntando al mismo archivo. Así, tanto Antigravity como Claude Code reconocen al instante qué cliente habita esa carpeta.

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 07 / 10

MogaGod Agency 07 · FinOps de tokens y carga diferida

Capítulo 07

# FinOps de Tokens (mogaagent), Carga Diferida y context-mode

La velocidad y el costo de una agencia de IA dependen de dos fugas silenciosas: pagar esquemas de herramientas que no usa y volcar salidas gigantes al contexto. MogaGod Agency cierra ambas fugas de forma medida.

## SEC. 15 Los 3 Modos de mogaagent (siempre activo en segundo plano)

Antes de explorar · modo portero

Lee PROJECT_MAP.md y consulta la memoria vectorial antes de abrir código. Delega búsquedas amplias a subagentes ligeros que devuelven sólo conclusiones.

Umbral ~50k tokens · modo vigilante

Antes de cargar archivos masivos, logs o PDFs extensos, detiene la operación, estima el costo y ofrece una alternativa barata (grep o lectura parcial).

Comando /consumo · panel

Al solicitarlo, reporta archivos leídos, subagentes desplegados, estimación de tokens por fase, foco del gasto y una recomendación concreta de ahorro.

## SEC. 16 Puerta de Carga Diferida MCP (agency mcp)

Cliente

¿Difiere esquemas?

Estrategia recomendada

Claude Code

Sí · nativo

ToolSearch (~0 coste/turno). No desactivar.

Antigravity

No nativo

Diferir servidores pesados vía agency mcp defer (escribe excluded ).

Codex / OpenCode

Sí · nativo

tool_search BM25 / catálogo parcial (~0 coste/turno).

Aviso crítico en Antigravity

Nunca agregue la clave "enabled": false en settings.json ; Gemini rechaza el archivo entero y apaga todos los MCPs. Use siempre agency mcp defer .

# Ver estado sin arrancar servidores (solo lee archivos) agency mcp status # Simulación (sin --cliente NO escribe nada) agency mcp defer rea # Aplicar diferido real en Antigravity agency mcp defer rea --cliente antigravity # Restaurar con copia exacta original agency mcp restore rea --cliente antigravity # Medir cuántas tools expone cada servidor agency mcp weigh --cliente claude

Catálogo completo · coste medido

El catálogo completo inyecta ≈ 1,09 MB de frontmatter ≈ 273k tokens por sesión en OpenCode y Claude Code; la palanca no es borrar skills, es una allowlist por cliente en sync-env.sh .

Frontera segura con context-mode 2.2.4

Qué aporta: intercepta salidas extensas de herramientas, las indexa en SQLite local ( ~/.context-mode/context.db ) y deja en el contexto únicamente el extracto solicitado. Complementa la carga diferida: una ahorra esquemas y la otra ahorra salidas .

## SEC. 17 Reglas para que nunca se pisen

Nunca difiera context-mode: apagar su MCP deja sus hooks corriendo a ciegas (la CLI lo bloquea).

Tras actualizarlo, ejecute agency doctor para validar integridad.

Nunca lance context-mode setup y agency mcp defer en paralelo.

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 08 / 10

MogaGod Agency 08 · Escritorio, media IA y oficina virtual 3D

Capítulo 08

# Conectores de Escritorio, Media IA y Oficina 3D

MogaGod Agency no se queda en el texto: conduce Blender , After Effects y la suite Adobe directamente desde scripts locales o puentes MCP, y refleja la actividad de cada departamento en tiempo real en su Oficina Virtual 3D.

## SEC. 18 Oficina Virtual 3D en vivo

Planta isométrica en React Three Fiber

office/preview.html con 20 estaciones y la isla de Producción Multimedia IA ( #a855f7 ). Usa WebSocket con respaldo SSE; si el bus está apagado declara «sin generación activa».

# Arrancar bus de estado y visor local node ~/MogaGodAgency/office/server/status-server.mjs python3 -m http.server 8080 -d ~/MogaGodAgency agency media-status flow-web "Escena 03…"

## SEC. 19 Conectores de aplicaciones creativas de escritorio

Blender 5.2 · headless vs. MCP

Preferida (sin abrir Blender): scripts bpy idempotentes en build/NN_fase.py con blender --background --python y puertas de validación.

Interactiva: blender-mcp en puerto 9876 con Allow Online Access .

After Effects · ae-mcp + ExtendScript

Envía scripts .jsx por el panel CEP ( Window > Extensions > AE-MCP ) envueltos en beginUndoGroup .

Regla de evidencia: toda pieza se renderiza y valida con contact sheet por beat.

Suite Adobe + Figma · puente Flue

Instalado en ~/.local/bin/flue . Opera After Effects, Photoshop, Illustrator, Premiere y Figma directamente desde shell sin sobrecargar servidores MCP.

## SEC. 20 Lista blanca estricta de producción multimedia IA

Formato

Motores aprobados (únicos permitidos)

Vía operativa y criterio de calidad

Imagen & assets PNG

Nano Banana Pro Seedream 4.5

Generación editorial 2K, fondos sólidos controlados para recorte alfa limpio a PNG transparente y respeto de Design Tokens.

Video & escenas IA

Kling 4 Gemini Omni 1.2 Seedance 2 Mini

Google Flow ( labs.google/flow vía navegador con sesión iniciada para Gemini Omni 1.2 y control first/last frame) o Higgsfield para cámara cinematográfica.

Voz, SFX & avatar

Fish Audio ElevenLabs HeyGen

Locución natural en español con pausas fonéticas, foley medido contra imagen y lip-sync exacto sobre pista aprobada.

MOGA Agencia Digital · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 09 / 10

MogaGod Agency 09 · Playbooks de primer nivel y chuleta

Capítulo 09

# Playbooks Operativos y Referencia Rápida

Cuatro recetas listas para ejecutar hoy mismo en Antigravity o Claude Code, más la tarjeta de referencia rápida de comandos esenciales.

Playbook 1 · Onboarding completo de un cliente nuevo · memory-keeper

# CLI agency new "Clínica Nova" agency project init . --client clinica-nova --project "Rebranding 2026" --dept branding-identidad ~/MogaGodAgency/scripts/bridge.sh . clinica-nova # En Antigravity o Claude Code: /moga-god-agent Carga el brief de clinica-nova, define su BRAND_DNA.md y actualiza el checkpoint.

Playbook 2 · Landing page de alta conversión (cadena de 4 agentes) · Mixto · CRO

/moga-god-agent Para el cliente clinica-nova: ejecuta la cadena completa de landing CRO. 1) creative-agency-director: propuesta de valor, copy y tokens en PROJECT_MAP.md. 2) luxury-web-architect: wireframe, jerarquía visual y bloques de conversión. 3) jarvis-code: implementación limpia en React/Next + verificación SEO Gate. 4) memory-keeper: cierra el checkpoint y registra el artefacto en WORKLOG.md.

Playbook 3 · Campaña visual + video IA (con lista blanca y auditoría) · Creative + Multimedia-IA

/moga-god-agent Diseña campaña de lanzamiento para MOGA Convert: - Módulo LÉXICO: guion 20 s en doble columna [VIDEO | AUDIO] con gancho en 3 s. - Módulo PROTOCOLO PROMPT: prompts técnicos en inglés para Nano Banana Pro (key visual) y Gemini Omni 1.2 en Flow (escenas 01 a 04). - Auditoría independiente final con visual-analyst antes de firmar entrega.

Playbook 4 · Handoff sin fricción de Claude Code → Antigravity · Multi-entorno

# Al cerrar en Claude Code: agency log clinica-nova --agent jarvis-code --action "API lista" --next "Maquetar hero y assets" agency memory reindex clinica-nova # Al abrir en Antigravity (misma carpeta): /moga-god-agent Lee el Checkpoint de PROJECT_MAP.md y ejecuta el siguiente paso pendiente.

## SEC. 21 Chuleta maestra de comandos CLI

~/.local/bin/agency

agency doctor

salud integral del sistema

agency brief [slug]

resumen ejecutivo

agency new "Nombre"

alta de cliente

agency project init . --client X

mapa

agency memory search X "…"

consulta

agency worklog add X …

registrar hito

agency mcp status

estado de MCPs

agency mcp defer S --cliente antigravity

diferir servidor

agency dept list / show <slug>

departamentos

agency office open / stop

oficina 3D

MOGA Agencia Digital · Guayaquil, Ecuador · Manual Maestro de Operación Manual de campo · Edición 2026 · Rev. 2 · 10 / 10
