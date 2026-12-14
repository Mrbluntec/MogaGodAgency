# NOTICE — `web3d-asset-pipeline`

## Origen

Los ficheros en `reference/` son **copias verbatim** del plugin `game-studio` de OpenAI:

- **Repositorio:** https://github.com/openai/plugins
- **Ruta:** `plugins/game-studio/`
- **Commit pineado:** `31d70cc1dabdeb08f4e12e9b2209de4d262e7f96` (2026-12-14)
- **Ficheros copiados:**
  - `references/web-3d-asset-pipeline.md`
  - `references/gltf-loading-starter.md`
  - `references/sprite-pipeline.md`
  - `references/three-hud-layout-patterns.md`
  - `references/engine-selection.md`
  - `skills/web-3d-asset-pipeline/SKILL.md` → renombrado aquí como
    `reference/upstream-web-3d-asset-pipeline-SKILL.md`

El `SKILL.md` de esta skill es **original de MOGA** (adaptación, no traducción).

## Licencia

El upstream declara `"license": "MIT"` en `plugins/game-studio/.codex-plugin/plugin.json`,
pero **el repositorio no incluye fichero LICENSE** con el texto de la licencia. Se conserva la
declaración tal cual y se advierte aquí del hueco: si el upstream publica el texto, debe
sustituirse esta nota por el fichero de licencia original.

Los ficheros copiados conservan su formato y contenido originales. Sus referencias internas
(`../../references/...`) apuntan al árbol del plugin y no resuelven dentro de esta skill: es
intencionado, no es un error de copia.

## Alcance de la copia

Del plugin completo (9 skills, 17 referencias, 3 scripts) **sólo** se ha tomado el subconjunto que
cubre pipeline de assets 3D, carga GLB, selección de motor, HUD 3D y sprites 2D. Se deja fuera, por duplicar nuestro arsenal: `phaser-2d-game`, `three-webgl-game`, `react-three-fiber-game`,
`game-playtest`, `game-ui-frontend`, `game-studio` (router) y los starters de Rapier/R3F.
