---
name: mogagod-agency
description: Punto de entrada de MogaGod Agency. Registra en un solo lugar todo lo que se hace por proyecto o cliente —acción, agente, departamento, artefacto, estado y coste—, mantiene el PROJECT_MAP de cada proyecto enlazado a la memoria global y expone el registro para la auditoría del agente principal. Use at the start and end of any client task, when opening or closing a project folder, when handing off between agents, or when the user asks what was done for a client.
---

# MogaGod Agency — registro único del trabajo

Esta skill es la puerta. Todo servicio, agente y cliente registra aquí lo que hace. Sin registro no
hay entrega: hay una afirmación.

## Qué se registra
Una entrada por **acción con artefacto**, no por conversación:

| Campo | Qué es | Obligatorio |
|---|---|---|
| `cliente` | slug del cliente en `clients/` | Sí |
| `proyecto` | proyecto o encargo dentro del cliente | Sí |
| `departamento` | uno de los 20; el que responde | Sí |
| `agente` | quién lo hizo (`jarvis-code`, `creative-director`…) | Sí |
| `acción` | qué se hizo, en una frase verificable | Sí |
| `artefacto` | ruta del archivo o URL producido | Recomendado |
| `estado` | `working`, `done`, `blocked` | Sí |
| `coste` | tiempo, créditos o llamadas, si se conocen | Opcional |

## Cómo se usa
```bash
# al empezar
agency worklog add norte-cafe --proj "rebrand 2026" --dept branding-identidad \
  --agent creative-director --action "Brief de marca en 8 módulos" --status working

# al entregar
agency worklog add norte-cafe --proj "rebrand 2026" --dept branding-identidad \
  --agent creative-director --action "Manual aprobado por el cliente" \
  --artifact clients/norte-cafe/identity/manual.pdf --status done

# consultar
agency worklog list norte-cafe
agency worklog pending
```

Cada entrada va a `clients/<slug>/WORKLOG.md` (legible) y a `clients/<slug>/worklog.json` (auditable),
y se publica en el bus de la oficina para que la planta lo muestre en vivo.

## PROJECT_MAP de cada carpeta de proyecto

Toda carpeta de proyecto lleva su `PROJECT_MAP.md` **enlazado por enlace simbólico** a la memoria
global del cliente. No es una copia: se edita en el proyecto y la memoria global lo ve.

```bash
# al abrir un proyecto nuevo
agency project init . --client norte-cafe --project "rebrand-2026"

# al cerrar un hito: se reindexa para que la memoria lo encuentre
agency memory reindex norte-cafe

# el proyecto aparece ya en la memoria global
agency memory search norte-cafe "rebrand"
```

`agency project init` hace cuatro cosas, en este orden:
1. escribe `PROJECT_MAP.md` desde la plantilla (si ya existe, **no lo sobrescribe**);
2. enlaza `clients/<cliente>/projects/<proyecto>.md` → ese `PROJECT_MAP.md`;
3. registra el proyecto en `core/projects.json`;
4. reindexa la memoria vectorial del cliente.

Al terminar cada hito: se actualiza el `PROJECT_MAP.md` local y se reindexa. El mapa es la memoria
del proyecto; la memoria global es el índice. Si divergen, el índice miente.

## La oficina viva

La oficina virtual no se abre a mano: se enciende sola.

```bash
agency office open     # arranca bus + servidor estático y abre (o enfoca) la ventana
agency office focus    # la enfoca
agency office url      # imprime la URL
agency office stop     # la apaga
```

- Todo `agency worklog add` **abre y enfoca** la oficina: si la ve, hay un servicio corriendo.
- Los hooks de Claude Code la muestran cuando el agente usa una skill o una tarea.
- Codex la abre al cerrar cada turno.
- La ventana es única: si ya existe, se enfoca; no se acumulan pestañas.

## Lectura del estado

```bash
agency brief              # todos los clientes, ~20 líneas
agency brief norte-cafe   # estado de un cliente
agency activity           # qué está generando ahora mismo, por departamento
```

`agency brief` es la primera orden de cualquier sesión con cliente: antes de explorar, se lee el
brief. Cuesta veinte líneas y evita que el agente redeaforme lo que ya está hecho.

## Reglas
1. **Una acción, un artefacto, una entrada.** Cinco tareas en una línea no se pueden auditar.
2. **Sin artefacto no hay `done`.** `done` con `--artifact` vacío se registra como `working` y se avisa.
3. **El departamento declarado es el que responde**, no el que pasaba por ahí.
4. **Lo irreversible se marca**: despliegues, borrados y publicaciones llevan `--irreversible` y quedan
   en la lista que Moga revisa antes de firmar.
5. **Nada se borra.** El registro es append-only; corregir es añadir una entrada que explique el cambio.
6. **Si el bus no está arriba**, el registro local se escribe igual: la oficina es un lujo, la
   trazabilidad no.

## Auditoría del agente principal
Moga revisa, antes de firmar una entrega:
- toda acción `done` tiene artefacto existente;
- no hay acciones `working` más antiguas que el plazo acordado sin `blocked` declarado;
- el cliente tiene índice de memoria vectorial al día (`agency memory reindex`);
- cada proyecto abierto tiene `PROJECT_MAP.md` enlazado a la memoria global y reindexado;
- `WORKLOG.md` y `CHANGELOG_LOG.md` no se contradicen.

Departamento responsable de esta disciplina: **Clientes** (`departments/clientes/`).
