---
name: campaign-brief
description: Construye el brief de campaña de un cliente (insight, audiencia, propuesta, canales, KPI, entregables) y lo archiva en la memoria del cliente.
---

# Skill: Campaign Brief

## Cuándo
Se va a producir cualquier pieza de comunicación: campaña ATL/BTL/TTL, lanzamiento, contenido
recurrente, rediseño de marca, reel, landing.

## Regla de oro
Un brief sin **insight** es un calendario con buena tipografía. Si no hay insight, no se produce.

---

## Plantilla (copiar en `clients/<slug>/CAMPAIGNS/<YYYY-MM-DD>-<tema>.md`)

```md
# Brief — <Tema>
Fecha: <YYYY-MM-DD> · Cliente: <slug> · Responsable: creative-director

## 1. Problema de negocio
Qué está pasando, en números si existen.

## 2. Audiencia
Quién exactamente. Edad, contexto, qué cree hoy, qué le impide comprar.

## 3. Insight
La verdad incómoda o sorprendente que sostiene toda la campaña. Una frase.

## 4. Idea / concepto
La idea en una línea. Por qué funciona. Qué la hace no-genérica.

## 5. Propuesta de valor
Qué prometemos, en palabras del cliente, no del departamento de marketing.

## 6. Tono y territorio visual
Referencias concretas (no "moderno y limpio"). Paleta y tipografía tomadas de BRAND_DNA.md.

## 7. Mensajes clave
- Titular:
- Subtitular:
- CTA:
- Prueba / dato que lo respalda:

## 8. Canales y formatos
| Canal | Formato | Medida | Cantidad |
|---|---|---|---|

## 9. KPI
Métrica, línea base, objetivo, cómo se mide.

## 10. Entregables y fechas
| Entregable | Dueño (subagente) | Fecha |
|---|---|---|

## 11. Fuera de alcance
Lo que este brief NO cubre. Evita el crecimiento silencioso del proyecto.

## 12. Aprobación
Quién aprueba y en qué fecha.
```

---

## Protocolo

1. Leer `BRAND_DNA.md` y la última entrada de `CHANGELOG_LOG.md` antes de escribir una línea.
2. Rellenar la plantilla; marcar `PENDIENTE:` en lo que el Señor no haya confirmado.
3. Auditar el propio brief: ¿el insight sorprende? ¿el concepto sobrevive sin la marca? ¿el KPI se mide?
   Si alguna respuesta es "no", se rehace antes de mostrarlo.
4. Archivar el archivo y registrar en `CHANGELOG_LOG.md` con
   `agency log <slug> --agent "creative-director" --action "Brief de campaña: <tema>" ...`
5. Traspasar a producción indicando qué subagente arranca (`creative-director`, `luxury-web-architect`,
   `motion-vfx-master`, `audio-sound-architect`).

## Salida
Un brief de una página que cualquier otro agente puede ejecutar sin volver a preguntar lo básico.
