---
name: client-onboarding
description: Inicializa la carpeta de memoria y archivos base para un nuevo cliente en ~/ai-agency-core/clients/.
---

# Skill: Onboarding de Nuevo Cliente

## Cuándo
El Señor menciona un cliente, marca o proyecto que todavía no tiene carpeta en
`~/ai-agency-core/clients/`, o pide "empecemos con X".

## Pasos

1. **Slug**: deriva un slug del nombre (`Estudio Aurora` → `estudio-aurora`): minúsculas, sin tildes,
   sin espacios, solo `[a-z0-9-]`.

2. **Scaffold** (nunca a mano, siempre con la CLI):

   ```bash
   agency new "Nombre del Cliente"
   ```

   Equivale a copiar `~/ai-agency-core/clients/_template/` a `clients/<slug>/`, sustituir
   `__CLIENT__`, `__SLUG__` y `__DATE__`, y crear la entrada de apertura en `CHANGELOG_LOG.md`.

3. **Entrevista mínima** (preguntar solo lo que falte; no interrogar):
   - ¿Qué vende y a quién?
   - ¿Qué debe lograr esto (venta, leads, autoridad, lanzamiento)?
   - ¿Existe manual de marca, logo, colores, tipografías?
   - ¿Stack o sistema actual? ¿Repositorio, dominio, hosting?
   - ¿Fecha límite real y quién aprueba?

4. **Rellenar** `BRAND_DNA.md` y `ARCHITECTURE.md` con lo obtenido. Lo que no se sepa queda como
   `PENDIENTE:` explícito — nunca inventado.

5. **Crear el archivo puente** en la carpeta de trabajo del proyecto:

   ```bash
   ~/ai-agency-core/scripts/bridge.sh /ruta/al/proyecto <slug>
   ```

   Genera `AGENTS.md` con el encabezado `cliente: <slug>`, y enlaza `CLAUDE.md` y `GEMINI.md`
   al mismo archivo. Con eso cualquier entorno (Antigravity, Claude Code, Codex, OpenCode) sabe
   de qué cliente habla sin preguntar.

6. **Registrar la apertura** en `clients/<slug>/CHANGELOG_LOG.md`:

   ```bash
   agency log <slug> --agent "memory-keeper" \
     --action "Apertura de cliente: scaffold de memoria y archivo puente." \
     --files "clients/<slug>/, AGENTS.md, CLAUDE.md, GEMINI.md" \
     --decisions "Slug <slug>; stack pendiente de confirmar" \
     --next "Completar BRAND_DNA.md con identidad real y aprobar dirección creativa"
   ```

7. **Confirmar al Señor** en 3 líneas: ruta creada, qué falta por decidir, quién debería actuar ahora
   (`creative-director`, `jarvis-code`, etc.). Nada más.

## Salida
`clients/<slug>/` con 4 archivos vivos y la primera entrada de bitácora.
