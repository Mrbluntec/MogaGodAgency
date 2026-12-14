---
name: web3d-asset-pipeline
description: "Cadena de entrega de assets 3D para web: limpieza en Blender, export a GLB/glTF 2.0, validación y optimización con glTF Transform, compresión de geometría (Draco/Meshopt) y de texturas (KTX2/BasisU), proxies de colisión, LODs y verificación en runtime. Úsala al preparar o auditar un asset 3D destinado a navegador (web, landing 3D, configurador, juego). Incluye además el presupuesto de HUD para interfaces 3D y el pipeline de spritesheets 2D."
license: MIT
metadata:
  author: MOGA Agencia Digital
  upstream: "openai/plugins · plugins/game-studio (MIT declarado en plugin.json)"
  pinned_commit: "31d70cc1dabdeb08f4e12e9b2209de4d262e7f96"
---

# Pipeline de assets 3D para navegador

Este es el procedimiento **DCC → navegador** que usamos para cualquier pieza 3D que se entregue
en web: landing con 3D, configurador de producto, escena de marca, prototipo navegable o juego.

No es una skill de runtime (cámara, renderer, loop): eso lo cubren `threejs-*`, `3d-web-experience`
y `3d-web-driving-portfolio`. Aquí se trabaja **el archivo que se descarga**.

## La cadena, en orden

1. **Limpiar en el DCC** (Blender, por el flujo de `blender-image-to-3d` / `blender-modeler`):
   escala, ejes, pivote, jerarquía, nombres, materiales.
2. **Exportar a GLB** (o glTF 2.0 con archivos externos sólo si la entrega lo exige).
   FBX u OBJ no son el contrato de runtime.
3. **Validar y optimizar con glTF Transform**: podado, deduplicación, simplificación,
   empaquetado. Antes de comprimir, decide la estrategia.
4. **Comprimir geometría a propósito**: Meshopt suele ser el mejor default en web;
   Draco cuando el coste de decodificar y la compatibilidad con el runtime lo justifican.
   **No los dos por defecto.**
5. **Comprimir texturas a propósito**: KTX2 o BasisU cuando el runtime lo soporta; WebP o AVIF
   cuando encaja en el resto del pipeline. La resolución va en función del **uso en pantalla**,
   no de la ambición del arte original.
6. **Proxies de colisión, LODs y luz (dinámica, horneada o híbrida)** decididos antes del export final.
7. **Verificar en runtime**: escala consistente, pivotes, nombres de nodo estables, clips de
   animación, tiempo de carga y memoria.

**Detalles operativos:** `reference/web-3d-asset-pipeline.md` ·
patrón de carga: `reference/gltf-loading-starter.md` ·
criterio de motor: `reference/engine-selection.md`

## Fallos que se repiten (y conviene cortar de entrada)

- Exportar el DCC tal cual, sin limpiar.
- Demasiados materiales únicos → coste de memoria y draw calls.
- Texturas muy por encima del tamaño en pantalla.
- Sin proxies de colisión en escenas con física.
- Escala o pivote inconsistentes entre assets de la misma escena.
- Código de runtime compensando errores del asset que deberían resolverse aguas arriba.

## Interfaz sobre escena 3D: presupuesto de HUD

Cuando el 3D va dentro de una interfaz (no sólo una escena), el HUD se come la pieza. Reglas
del upstream, que funcionan igual para una landing 3D de marca que para un juego:

- El **centro de la pantalla se despeja** durante el uso normal.
- Escritorio: un grupo principal persistente y uno secundario pequeño. Móvil: uno compacto
  y avisos transitorios.
- La información secundaria vive en **cajones, menús de pausa o popovers**, no encima de la escena viva.
- Anti-patrones: cuatro a seis tarjetas de cristal enmarcando el viewport; paneles de lore
  abiertos en movimiento; listas de controles siempre fijas; composición simétrica de dashboard
  que compite con la escena.

**Referencia:** `reference/three-hud-layout-patterns.md`

## Sprites 2D: strip primero, nunca frames sueltos

Regla que evita el *drift* entre fotogramas: se parte de **un frame aprobado**, se genera **una
tira horizontal** de N frames, se normaliza toda la tira con **una escala compartida** y **un
ancla común** (normalmente abajo-centro), y se previsualiza antes de aprobar.

**Referencia:** `reference/sprite-pipeline.md` (incluye la plantilla de prompt para generar la tira).

## Lo que esta skill NO cubre

- Modelado en Blender → `blender-modeler`, `blender-image-to-3d`.
- Export a motor de juego (Unity, Unreal, Godot) → `unity-export`, `unreal-export`, `godot-export`.
- Runtime three.js → `threejs-scene-setup`, `threejs-gltf-loading`, `threejs-materials-lighting`.
- WebGPU/TSL y firmas de la API → `threejs-official-docs`.
