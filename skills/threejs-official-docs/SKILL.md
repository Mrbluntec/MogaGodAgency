---
name: threejs-official-docs
description: "Fuente oficial de la API de three.js (r187). Úsala ANTES de escribir o depurar código three.js: para confirmar que un método, clase o import existe, sus firmas y opciones (TSL, WebGPURenderer, NodeMaterial, loaders, post-processing), y para no inventar APIs ni repetir el patrón obsoleto three.min.js r128. Contiene llms.txt y llms-full.txt del upstream, en disco, para buscar con grep."
license: MIT
metadata:
  author: MOGA Agencia Digital
  upstream: "three.js r187 · mrdoob/three.js (MIT)"
  pinned_tag: "r187"
  pinned_commit: "3aa5a9dd62b4f17087edbcc8a60a2477f12662d5"
---

# three.js — referencia oficial en disco

Nuestras skills `threejs-*` (de packs de terceros) explican **el flujo**: escena, cámara, renderer, loop.
No explican **la API de la versión actual**. Esta skill cubre ese hueco con la documentación
oficial del upstream, congelada en el tag `r187` (`three@0.187.0`).

## Cuándo se usa

- Antes de escribir una animación, un loader o un material no-trivial: **confirma que la API existe**.
- Cuando un método "no funciona": casi siempre es un método de una versión anterior o renombrado.
- Al migrar entre versiones de three.js.
- Cuando la duda es de **firma**: si `sizeAttenuation` sigue aceptándose, o si `WebGPURenderer`
  sustituye ya a `WebGLRenderer`.

## Archivos

| Archivo | Tamaño | Qué es |
|---|---|---|
| `reference/llms.txt` | 5 KB | Índice + **instrucciones para LLMs** del upstream (patrones correctos e incorrectos). Se lee entero sin problema. |
| `reference/llms-full.txt` | 379 KB | Documentación completa de la API en texto plano. **Nunca se vuelca en contexto.** |
| `reference/AGENTS-upstream.md` | 3 KB | Convenciones del upstream para agentes (rama `dev`, MDCS, JSDoc, hot paths, CI). |
| `reference/LICENSE-threejs.txt` | 1 KB | MIT del upstream. |

## Regla de uso: `grep` dirigido, jamás volcado

```bash
# localizar una clase o método
grep -n "WebGPURenderer" reference/llms-full.txt | head -20

# leer sólo la sección de una clase
awk '/^# WebGPURenderer/{f=1} f&&/^# /&&!/WebGPURenderer/{exit} f' reference/llms-full.txt

# buscar una opción concreta
grep -n "sizeAttenuation" reference/llms-full.txt
```

Si `llms-full.txt` está en el disco, se **busca**, no se lee. 379 KB volcados en el contexto son
un desperdicio de la ventana más cara que tenemos.

## Reglas del upstream que ya nos ahorran errores

1. **Import maps, no CDN de r128.** El patrón `three.min.js` por CDN está vetado por el propio
   upstream. Moderno: `<script type="importmap">` con `"three": "https://unpkg.com/three@0.187.0/build/three.module.js"`.
2. **Rama `dev` para contribuir**, tag `r187` para consumir. `build/` y `docs/` son generados y
   el CI los rechaza: no se editan ni se commitean.
3. **MDCS**: tabuladores, comillas simples, espacios dentro de paréntesis.
4. **JSDoc con `@return`** (no `@returns`), `@augments` (no `@extends`), tipos en `@param`.
5. **Hot paths**: sin asignaciones por frame en render, math y update. Se reutilizan objetos
   scratch de ámbito de módulo (`_v1`, `_m1`).
6. **Formas de objeto estables**: los campos se declaran en el constructor; no se añaden ni se
   borran dinámicamente.
7. **Peso del bundle**: lo que se añade a `src/` se mide. Cuidado con los side effects de
   nivel superior.

## Refresco

```bash
bash scripts/fetch-threejs-docs.sh            # reintenta con el tag pineado
bash scripts/fetch-threejs-docs.sh r188       # actualiza a otro tag
```

El script reescribe `reference/` y deja constancia de la versión en `reference/VERSION.txt`.
La documentación oficial también está en `https://threejs.org/docs/llms.txt` si se prefiere
consultarla en red.

## Límite honesto

Esto es la **API documentada**, no el comportamiento interno. Para bugs del motor, fps, fugas de
memoria o regresiones de render, `threejs-materials-lighting` y `threejs-scene-setup` cubren el
diagnóstico; aquí sólo se verifica que la API existe y cómo se llama.
