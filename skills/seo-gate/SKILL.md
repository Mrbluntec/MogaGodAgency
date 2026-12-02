---
name: seo-gate
description: Puerta de validación técnica obligatoria antes de dar por terminado un despliegue web. Mide HTML semántico, metadatos, datos estructurados, indexabilidad, señales estáticas de rendimiento y respuesta HTTP real; declara explícitamente lo que no puede medir sin navegador.
license: MIT
version: 1.0.0
---

# Skill: SEO Gate — la puerta del despliegue

## Regla

**Ningún despliegue web se declara terminado sin pasar `seo-gate`.** Ni una landing, ni una página
de campaña, ni un sitio completo. La puerta se ejecuta sobre el artefacto que se va a publicar, no
sobre el entorno de desarrollo.

## Uso

```bash
node skills/seo-gate/scripts/seo-gate.mjs <url|archivo.html|carpeta> [opciones]
```

| Opción | Efecto |
|---|---|
| `--json` | Salida parseable para CI |
| `--fail-on error\|warn\|none` | Umbral de fallo (por defecto `error`) |
| `--budget-kb N` | Presupuesto de peso del HTML (por defecto 150 KB) |
| `--quiet` | Solo el resumen |
| `--browser` | Añade medición real con Lighthouse (requiere Chrome) |
| `--device mobile\|desktop` | Emulación de Lighthouse (por defecto `mobile`) |
| `--allow-install` | Permite a `npx` descargar Lighthouse si no está instalado |
| `--min-a11y N` · `--min-seo N` | Umbral de las categorías de Lighthouse (por defecto `0.9`) |
| `--min-perf N` | Umbral opcional de rendimiento; sin él, el rendimiento informa pero no bloquea |
| `--lh-timeout ms` | Tiempo máximo de Lighthouse (por defecto 180 000) |

Código de salida: `0` pasa · `1` no pasa · `2` el objetivo o la herramienta no están disponibles.

## Qué mide

**Estructura y semántica**
- `lang` en `<html>`, meta viewport.
- Un solo `<h1>`, sin saltos de jerarquía.
- Landmarks: `<main>`, `<nav>`, `<header>`, `<footer>`.
- `<div>`/`<span>` con `onclick` (no accesibles por teclado), campos de formulario sin etiqueta,
  iframes sin `title`, IDs duplicados.

**Metadatos e indexabilidad**
- `<title>` (15–65 caracteres) y meta description (50–160).
- Canonical absoluta y coincidente con la URL servida.
- `noindex` en meta o en `X-Robots-Tag`, `robots.txt` con `Disallow: /`.
- Open Graph completo, con `og:image` absoluta; `twitter:card`.

**Datos estructurados**
- JSON-LD presente, JSON válido, con `@context` y `@type`.

**Imágenes y enlaces**
- Cobertura de `alt`, dimensiones declaradas (riesgo de CLS), `loading`/`fetchpriority`.
- Enlaces sin texto accesible, `href="#"` y `javascript:`.

**Rendimiento estático**
- Scripts que bloquean el render en `<head>`, número de hojas de estilo, peso del JS inline,
  peso total del HTML.

**En vivo (solo con URL)**
- Código HTTP, cadena de redirección, HTTPS, compresión, TTFB, `Content-Type`.
- `robots.txt` y `sitemap.xml`: existencia, entradas y referencia al sitemap.

## Modo navegador (`--browser`)

El modo estático no necesita red ni navegador. El modo navegador añade **Lighthouse** y convierte
el gate en una medición real: LCP, CLS, TBT, accesibilidad y SEO evaluados sobre el DOM renderizado.

```bash
node skills/seo-gate/scripts/seo-gate.mjs <url|carpeta> --browser --fail-on error
```

**Requisitos, y no se suplen en silencio:**

| Pieza | Cómo se resuelve | Si falta |
|---|---|---|
| Chromium/Chrome | `CHROME_PATH`, Chrome, Chromium, Edge o Brave | Sale `2` con instrucciones; no se inventa la medición |
| Lighthouse | `npx --no-install lighthouse` o instalación global | Sale `2`; se sugiere `npm i -g lighthouse` o `--allow-install` |
| Un servidor | Si el objetivo es un archivo o carpeta, se levanta uno efímero en `127.0.0.1` | — |

Con `--allow-install`, `npx` descarga Lighthouse la primera vez y lo cachea. Sin ese permiso, el
script no descarga nada: la red se autoriza, no se asume.

**Puerta por defecto:** accesibilidad y SEO deben llegar a `0.9`. El rendimiento se informa y sólo
bloquea si se fija `--min-perf`. Un sitio lento puede ser un negocio; uno inaccesible o no
indexable no puede declararse terminado.

La accesibilidad de Lighthouse la evalúa **axe-core** por dentro: no se instala axe aparte porque
sería el mismo motor con un chromedriver de propina.

## Qué NO mide, y se dice en cada informe

**Sin `--browser`:** LCP, CLS, INP, TBT y el render con JavaScript exigen navegador. El informe los
lista como no medidos en cada ejecución.

**Con `--browser`:** quedan fuera la conformidad WCAG completa (Lighthouse evalúa ~50 reglas, no
todas), el INP de campo —el laboratorio mide TBT en su lugar— y el juicio editorial. Un 100 en
Lighthouse no convierte una mala página en una buena.

```bash
npx lighthouse <url> --only-categories=performance,seo,accessibility \
  --chrome-flags="--headless" --output=json --output-path=./lighthouse.json
```

Lighthouse sin `--preset=desktop` mide en móvil emulado. Un número sin declarar el entorno de
medición no es un dato: es una cifra.

## Severidad

| Nivel | Significado | Ejemplos |
|---|---|---|
| **error** | Rompe indexación, accesibilidad o rendimiento de forma objetiva | sin `h1`, `noindex`, `div` con `onclick`, sin `lang` |
| **aviso** | Degrada el resultado sin impedirlo | falta canonical, imagen sin dimensiones, TTFB alto |
| **nota** | Informativo | falta `twitter:card`, `hreflang` sin `x-default` |

Puntuación: `100 − 8×errores − 2×avisos`, con suelo en 0. Es un indicador de gate, no una nota de
calidad editorial: una página con 100 puede seguir siendo un mal negocio.

## Integración

- **Antes de publicar:** `--fail-on error`. Si falla, no se publica.
- **En CI:** `--json` y leer `summary.errors`.
- **En auditoría de un sitio existente:** `--fail-on none` y revisar el informe completo.

## Límite de responsabilidad

La puerta detecta defectos objetivos y señalables. No sustituye una auditoría de contenido, de
arquitectura de información ni de estrategia de palabras clave: eso es `seo-audit` y `ai-seo`.
