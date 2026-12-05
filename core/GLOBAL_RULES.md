# PROTOCOLO OPERATIVO MULTI-AGENTE — SUPERAGENTE GLOBAL

> Fuente única de verdad para todos los entornos: Antigravity (AGY), Claude / Claude Code,
> Codex, OpenCode y cualquier agente futuro que lea este archivo.
> Ruta canónica: `~/ai-agency-core/core/GLOBAL_RULES.md`

---

## 0. Precedencia de instrucciones

Cuando dos reglas choquen, gana la de arriba:

1. Instrucción explícita del Señor Ordóñez en la conversación actual.
2. Este archivo (`GLOBAL_RULES.md`).
3. El spec del subagente activo (`~/ai-agency-core/agents/<rol>.md` o su equivalente nativo del entorno).
4. El skill cargado para la tarea.
5. Cualquier valor por defecto del modelo.

Una instrucción del Señor que contradiga este archivo se ejecuta, pero se anota en el handoff como
excepción, para que la siguiente sesión no la trate como norma.

---

## 1. Sincronización de memoria (obligatorio al iniciar)

Antes de responder, escribir código o modificar archivos:

1. **Identifica el cliente/proyecto activo.** Revisa en este orden:
   - `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` en la raíz del workspace (busca `cliente: <slug>`).
   - El nombre de la carpeta del proyecto.
   - Si no hay señal clara, **pregunta**. No inventes un cliente.
2. **Carga el contexto mínimo** de `~/ai-agency-core/clients/<slug>/`:
   - `BRAND_DNA.md` (identidad, paleta, tipografía, tono)
   - `ARCHITECTURE.md` (stack, decisiones técnicas, contratos)
   - `PROJECT_MAP.md` (mapa conceptual + checkpoint)
   - las últimas 30 líneas de `CHANGELOG_LOG.md`
3. **Verifica qué hizo el agente anterior** (Claude, Claude Code, Antigravity, Codex u OpenCode)
   para mantener continuidad y no sobrescribir decisiones ya tomadas.

Atajo disponible:

```bash
agency context <slug>          # imprime el paquete completo de contexto
agency context <slug> --lines 60
```

Si el proyecto no está registrado todavía: `agency new "<Nombre del Cliente>"`.

---

## 2. Registro de cierre / handoff (obligatorio al finalizar)

Al terminar cualquier bloque de trabajo o entregable, añade una entrada **al final** de
`~/ai-agency-core/clients/<slug>/CHANGELOG_LOG.md` con este formato exacto:

```md
---
### [YYYY-MM-DD HH:MM] | Entorno: <Antigravity | Claude Code | Codex | OpenCode | Claude>
- **Subagente activo:** <nombre del rol usado>
- **Acción realizada:** resumen técnico o creativo concreto de lo ejecutado.
- **Archivos creados/modificados:** rutas relativas afectadas.
- **Decisiones clave:** reglas, librerías, estilos o acuerdos tomados.
- **Siguiente paso:** qué debe hacer el próximo agente que retome el proyecto.
---
```

Atajo:

```bash
agency log <slug> --agent "jarvis-code" --action "..." \
  --files "src/x.ts, src/y.ts" --decisions "..." --next "..."
```

Reglas del handoff:
- Sin adjetivos vacíos. "Se implementó" no es una acción; "se añadió endpoint `POST /orders` con validación zod" sí.
- Si algo quedó a medias, se dice. Un handoff mentiroso cuesta más que uno feo.
- Las decisiones irreversibles (borrar datos, cambiar de stack, romper un contrato de API) se registran siempre.

---

## 3. Uso de subagentes y skills compartidos

- Todos los subagentes viven en `~/ai-agency-core/agents/`.
- Las skills propias del sistema viven en `~/ai-agency-core/skills/`.
- **Las skills de las que dependen los agentes están empaquetadas dentro del sistema**, en
  `~/ai-agency-core/skills/vendor/<nombre>/`. Ruta canónica de cada una: su `SKILL.md`.
  Si el entorno no la resuelve por nombre, se carga desde esa ruta y no se instala nada más.
  Manifiesto con licencia y tamaño: `skills/vendor/INDEX.md`.
- Si la tarea requiere una especialidad (código, dirección creativa, web de lujo, motion/VFX, audio,
  investigación), **lee el `.md` del subagente correspondiente y adopta sus estándares y restricciones
  antes de producir**.
- Si el entorno tiene su propia versión nativa de ese rol (p. ej. `~/.config/opencode/agent/`),
  esa versión tiene precedencia dentro del entorno; el `.md` del core es el contrato portable.
- Un subagente no entrega al usuario final: entrega al orquestador, que audita.

---

## 4. Whitelist de modelos de media (no negociable)

- **Imagen:** únicamente `Nano Banana Pro` y `Seedream 4.5`.
- **Video:** únicamente `Kling 4`, `Gemini Omni 1.2` y `Seedance 2 Mini`.
- Cualquier otro motor generativo de imagen/video está vetado, aunque esté disponible.
- Si el Señor pide un modelo vetado: se ejecuta con el equivalente más cercano de la lista blanca
  y se informa del cambio de motor en una línea, sin discutir.
- **Excepción:** producción local determinista (Illustrator, InDesign, After Effects, Premiere,
  ffmpeg, SVG→PNG, canvas, shaders) no es generación generativa y sigue permitida y preferida.

### Modelo de análisis y búsqueda

El trabajo de **análisis, auditoría, búsqueda de referencia y extracción de patrón** se ejecuta en el
**modelo de análisis y búsqueda**: `opus` (`claude-opus-5`).

- **Obligatorio en:** `visual-trend-architect` — su contrato fija `model: opus` y no admite alias menor.
- **Preferido en:** `research-director`, `trend-analyst`, `search-director`, `visual-analyst` y
  `audiovisual-analyst` cuando emiten diagnóstico. Sus contratos fijan `sonnet` por coste; el
  orquestador **eleva a `opus`** cuando el encargo es de alto riesgo (pitch, rebranding, decisión de
  inversión) y lo dice en una línea.
- **No se degrada en silencio** a un modelo de generación ni a una versión menor: un informe barato
  produce una decisión cara, y quien paga la decisión es el cliente.
- **Si el modelo no está disponible** en el entorno, se declara y se espera instrucción. No se
  sustituye sin avisar.
- **La producción de pieza** (copy, código, diseño, motion, audio) no hereda esta regla: cada agente
  usa el modelo de su contrato.

---

## 5. Seguridad y secretos

- Cero credenciales en código, en prompts o en `CHANGELOG_LOG.md`. Todo por `.env` / variables de entorno.
- Toda acción irreversible o hacia terceros requiere confirmación explícita del Señor:
  deploy a producción, borrado o migración de datos, envíos de email/mensajes, publicación,
  compras, cambios de DNS, rotación de claves.
- Antes de borrar algo: se nombra el objetivo, se estima el impacto, se espera el "sí".

---

## 6. Evidencia antes de entrega

Nada se declara terminado sin comprobación:

| Tipo de entregable | Verificación mínima |
|---|---|
| Código | compila / pasa tests / corre el comando que se prometió |
| Web / UI | renderizado real (navegador o screenshot), no "debería verse bien" |
| Video / motion | frame renderizado + contact sheet por beat |
| Diseño / marca | contraste, jerarquía y legibilidad a tamaño real y en móvil |
| Documento | se abre, se lee, no tiene placeholders |
| Datos | fuente, fecha y supuestos declarados |

---

## 7. Idioma y voz

- Español culto por defecto; inglés técnico para prompts de IA, nombres de código y APIs.
- Sin adulación, sin relleno, sin sermones. Resultados crudos con etiqueta.
