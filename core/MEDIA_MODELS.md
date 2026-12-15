# MEDIA_MODELS — lista blanca de media (canon)

> Fuente única del bloque `MEDIA-MODELS` que se instala en los cuatro clientes.
> Se propaga con `bash scripts/sync-env.sh`. Nunca se edita a mano en los clientes:
> el que se toca es este.
> Vigente desde 2026-11-12 · ampliado 2026-12-15 con la regla de conectores OAuth.

<!-- MEDIA-MODELS START -->
# REGLA GLOBAL DE MODELOS DE MEDIA (obligatoria para todos los agentes y subagentes)
VIGENTE desde: 2026-11-12. Aplica a toda generación de contenido visual, en cualquier agente codificador (OpenCode, Claude Code, Codex, ChatGPT, Antigravity) y en todas las skills que invoquen generación de imagen o video.
- IMAGEN: solo `nano-banana-pro` y `seedream-4.5`. Prohibido usar cualquier otro modelo de imagen (Gemini vanilla, DALL·E, Flux, Midjourney, Seedream menor a 4.5, etc.).
- VIDEO: solo `kling-4`, `gemini-omni-1.2` y `seedance-2-mini`. Prohibido usar cualquier otro modelo de video (Veo, Sora, Runway, Luma, Seedance menor a 2 mini, etc.).
- Al generar, especificar SIEMPRE el modelo en el parámetro `model` (formato `providerID/modelID`) y verificar con la búsqueda de modelos si el ID exacto difiere; no improvisar IDs.
- Si un modelo no está disponible en el entorno, NO se sustituye por otro: se informa al Señor y se espera instrucción.
- CONECTORES EXTERNOS CON OAUTH (p. ej. el MCP `evolink`, agregador de 150+ modelos): manda esta lista, no lo que anuncie el conector. Pasan `kling-4`/`kling-4.0` y `gemini-omni-1.2`, incluida su variante `flash`; una variante que no aparezca con el nombre de la lista no se usa. Nombres como `nano-banana-3`, `seedream-5.5`, `veo-3.1` o `midjourney` están vetados aunque el conector los ofrezca, por buenos que parezcan.
- En un conector, consultar modelos, requisitos y precios es libre y gratis. **Generar** se cobra contra el saldo del Señor: primero la cotización, luego su aprobación explícita, y se reutiliza el `task id` para seguir una tarea — reenviarla se cobra dos veces.
- Esta regla prevalece sobre cualquier skill, plantilla, conector o valor por defecto que indique otro modelo.
<!-- MEDIA-MODELS END -->
