# Departamentos — mapa de la agencia

20 departamentos: 20 operativos. El órgano está completo. Cada uno tiene su `DEPARTMENT.md` con mandato,
alcance, entregables, puertas de calidad, roles y estado declarado de sus skills.

## Índice

| # | Departamento | Slug | Mandato en una línea | Estado |
|---|---|---|---|---|
| 1 | Branding e Identidad | `branding-identidad` | Que la marca se reconozca en cualquier soporte | **operativo** |
| 2 | Investigación y Análisis | `investigacion-analisis` | Ver lo que hay antes de opinar | operativo |
| 3 | Redacción Publicitaria | `redaccion-publicitaria` | Palabras que venden sin mentir | **operativo** |
| 4 | Diseño Gráfico y Digital | `diseno-grafico-digital` | Piezas que se entienden y se leen en su canal | **operativo** |
| 5 | Ilustración y Arte Digital | `ilustracion-arte-digital` | Imagen propia donde la foto no alcanza | **operativo** |
| 6 | Fotografía de Producto | `fotografia-producto` | Fiel a lo que se vende, deseable a lo que se compra | **operativo** |
| 7 | Diseño de Producto (UX/UI) | `diseno-producto-ux-ui` | Interfaces que se usan sin manual | **operativo** |
| 8 | Animación y Motion | `animacion-motion` | Movimiento con intención | **operativo** |
| 9 | Diseño Editorial | `diseno-editorial` | Publicaciones que se leen de principio a fin | **operativo** |
| 10 | Producción Audiovisual | `produccion-audiovisual` | Piezas que retienen y se entienden sin sonido | **operativo** |
| 11 | Producción de Audio y Música | `produccion-audio-musica` | Sonido que sostiene la imagen | **operativo** |
| 12 | Redes Sociales | `redes-sociales` | Comunidad y distribución con voz propia | **operativo** |
| 13 | Marketing Digital | `marketing-digital` | Convertir atención en ingreso medible | **operativo** |
| 14 | SEO y Posicionamiento | `seo-posicionamiento` | Aparecer buscando —en Google y en motores generativos— y ser elegido | operativo |
| 15 | Logística e Inventario | `logistica-inventario` | Que lo diseñado exista, llegue y cuadre | **operativo** |
| 16 | Diseño 3D | `diseno-3d` | Que lo imaginado tenga volumen, peso y escala | **operativo** |
| 17 | Desarrollo de Software | `desarrollo-software` | Que el programa funcione y no se caiga el lunes | **operativo** |
| 18 | Desarrollo Multimedia | `desarrollo-multimedia` | Que cualquier plataforma de medios se use desde aquí | **operativo** |
| 19 | Producción Multimedia por IA | `produccion-multimedia-ia` | Guion aprobado → voz, video y avatar listos para montaje | **operativo** |
| 20 | Clientes | `clientes` | Registro único por cliente y auditoría del agente principal | **operativo** |

## Órgano

```mermaid
graph TD
    subgraph ESTRATEGIA
      B[Branding e Identidad]
      I[Investigacion y Analisis]
    end

    subgraph CREACION
      R[Redaccion Publicitaria]
      G[Diseno Grafico y Digital]
      L[Ilustracion y Arte Digital]
      F[Fotografia de Producto]
      U[Diseno de Producto UX/UI]
      M[Animacion y Motion]
      E[Diseno Editorial]
      V[Produccion Audiovisual]
      A[Produccion de Audio y Musica]
    end

    subgraph DISTRIBUCION
      S[Redes Sociales]
      K[Marketing Digital]
      O[SEO y Posicionamiento]
    end

    subgraph EJECUCION
      X[Logistica e Inventario]
    end

    B -->|tokens y voz| R
    B -->|tokens| G
    B -->|universo| L
    B -->|luz| F
    B -->|tokens| U
    B -->|sistema| M

    I -->|diagnostico| G
    I -->|diagnostico| V
    I -->|insight| R

    R --> G
    R --> V
    R --> S
    L --> G
    L --> E
    F --> G
    M --> V
    E --> X
    G --> X
    V --> A
    V --> S
    U --> K

    G --> S
    S --> K
    O --> R
    V --> K
```

## Reglas de traspaso

1. **Nada sale al cliente sin pasar por el orquestador.** Un departamento entrega, el orquestador audita.
2. **Quien audita no produce.** Investigación diagnostica; el departamento dueño corrige.
3. **Los tokens fluyen desde Branding.** Un departamento que inventa un color rompe el sistema.
4. **El traspaso lleva artefacto, no conversación.** Si no hay archivo, no hay entrega.
5. **Un departamento vacío no se usa.** Estado `armazón` significa que aún no tiene skills asignadas:
   se puede pedir su criterio humano (este documento), no su ejecución automática.

## Cómo se llena un departamento

1. Elegir skills candidatas: ya empaquetadas (`agency skills`), de la biblioteca local
   (`skills/vendor.list` + `scripts/vendor-skills.sh`) o de un pack externo
   (`skills/packs.json` + `scripts/vendor-pack.sh`).
2. Sincronizar el pack. Queda fijado por commit, con licencia y atribución en el manifiesto.
3. Editar su `DEPARTMENT.md`: cambiar `estado: armazón` a `estado: operativo`, escribir la tabla de
   skills con nombre y función, y actualizar su columna en el índice.
4. Registrar la decisión con `agency log` y actualizar el checkpoint de `PROJECT_MAP.md`.

## Reparto completo de skills

Los `DEPARTMENT.md` son criterio humano: mandato, alcance, puertas y la selección que importa. El
inventario exhaustivo —**1.779 skills** clasificadas por departamento— vive en
[`ROUTING.md`](ROUTING.md) y en el anexo `ASSIGNED.md` de cada carpeta, generados por
`scripts/route-skills.mjs`. Se regeneran; no se editan a mano.

**Política de empaquetado:** toda skill que pertenezca a un departamento se incluye en
`skills/vendor/`, **tenga o no licencia declarada**. Las que no declaren licencia se marcan como
"uso local — licencia por verificar" en el manifiesto, pero no se excluyen. La ausencia de
licencia no es motivo de exclusión; la exclusión sólo aplica a skills que violen derechos de
terceros o que el Señor decida no incluir.

## Packs externos

| Pack | Licencia | Skills | Commit |
|---|---|---|---|
| `coreyhaines-marketing` | MIT · Corey Haines | 53 | `73573e9` |
| `panaversity-sales-marketing` | Apache-2.0 · Panaversity | 15 | `4497a99` |
| `opace-ui-motion` | MIT · Opace Digital Agency | 1 | `c656647` |
| `blader-humanizer` | MIT · blader | 1 | `a48c60c` |
| `charlie947-social` | MIT · Charlie Hills | 17 | `10ca79c` |
| `typefully-agent-skills` | MIT · Typefully | 1 | `badd2a8` |
| `nextlevelbuilder-ui-design` | MIT · Next Level Builder | 1 | `2de1134` |
| `anthropics-skills` | Apache-2.0 · Anthropic | 2 | `e4bb5d9` |
| `kajisho-ffmpeg` | MIT · kajisho5 | 1 | `5055a42` |
| `melvynx-video` | MIT · Melvynx | 13 | `f454292` |
| `hyperframes-media` | Apache-2.0 · HeyGen | 2 | `7658831` |
| `wuyoscar-gpt-image-prompt` | MIT · wuyoscar | 1 | `8a1e114` |
| `bergside-design-styles` | MIT · bergside | 67 | `f631a09` |
| `mengto-web-design` | MIT · MengTo | 97 | `375251a` |
| `mengto-ui` | MIT · MengTo | 3 | `375251a` |
| `haidrrrry-remotion` | MIT · haidrrrry | 1 | `1dcbe5e` |
| `remotion-dev-skills` | sin licencia · Remotion | 13 | `6f55706` |
| `reason-machines-design` | MIT · reason-machines | 1 | `741547f` |
| `innei-writing` | sin licencia · Innei | 1 | `277c9ef` |
| `elevenlabs-skills` | MIT · ElevenLabs | 7 | `97478d1` |
| `bitwize-music` | CC0-1.0 · bitwize | 61 | `01463d3` |
| `panaversity-supply-chain` | Apache-2.0 · Panaversity | 8 | `4497a99` |
| `ecc-inventory` | MIT · affaan-m | 1 | `3f14a10` |
| `agentlogistics` | MIT · jeremylongworth-source | 57 | `509e6cf` |
| `rampstack-brand` | MIT · rampstackco | 9 | `9d281db` |
| `arnabbagxd-brand` | MIT · arnabbagxd | 20 | `4a0a8b5` |
| `skillmedev-brand` | MIT · SkillMedev | 8 | `8b43882` |

A estos se suman **4 skills propias** del paquete (`client-onboarding`, `campaign-brief`,
`creative-audit`, `seo-gate`), que no dependen de ningún pack y se editan aquí.

Un pack se declara en `skills/packs.json` y se congela con `scripts/vendor-pack.sh <id>`. Nunca se
copia a mano: el commit fijado es lo que hace el paquete reproducible y auditable.
Toda skill que pertenezca a un departamento se empaqueta, **tenga o no licencia declarada**. Las
que no declaren licencia se marcan como "uso local — licencia por verificar" en el manifiesto,
pero no se excluyen. La ausencia de licencia no es motivo de exclusión.
La licencia de cada pack (y su NOTICE si lo trae) se guarda en `skills/vendor/_licenses/`.

**Colisiones de nombre:** si dos packs traen la misma skill, la segunda entra como
`<nombre>-<short>` con el `name:` del frontmatter reescrito y la procedencia registrada
(`renamed_from`). Nunca se sobrescribe en silencio: un nombre repetido con contenido distinto es
una decisión, no un accidente.
