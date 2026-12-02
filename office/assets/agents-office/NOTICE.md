# Sprites de Claude Office

Los personajes animados en `characters/` provienen de **Claude Office** (`W17ant/Claude-Office`),
publicado bajo licencia **MIT**.

- Proyecto: https://github.com/W17ant/Claude-Office
- Licencia: MIT (ver `LICENSE-MIT.txt`)
- Copyright: sus autores, según el repositorio.

Cada personaje tiene 4 direcciones (front-left, front-right, rear-left, rear-right) y 5 fotogramas
(quieto + walk1..4). Se usan en `isopixel.html` para que los agentes caminen de verdad.

Los muebles de ese repositorio (`furniture/`) **no se usan**: vienen a 580×728 px con otro nivel de
detalle y rompen el estilo plano de nuestro set isométrico propio.

Atribución visible en `office/isopixel.html` y en `office/README.md`.

## Sprites "-sit" (persona sentada en su escritorio)

En `characters-hires/` hay sprites con el sufijo `-sit`: **escenas completas** — la persona
sentada en su silla, con su escritorio, monitor, teclado y ratón — en las cuatro direcciones
(front-left, front-right, rear-left, rear-right). Son el sustituto del personaje de pie cuando
un agente está trabajando.

`characters-hires/sit-manifest.json` es el manifiesto que usa la oficina: para cada asset
guarda la caja del contenido, el pie de la escena (donde toca el suelo) y su tamaño en unidades
de mundo. Se regenera cuando se añaden sprites:

```bash
cd office && python3 tools/gen-sit-manifest.py
```

El set se completa **progresivamente**: si el personaje de un puesto todavía no tiene su `-sit`,
la oficina recurre al personaje de pie con el escritorio de la sala (la mesa se le redibuja
encima para que el torso quede oculto). No hay que tocar código al añadir assets.

Los nombres de archivo no llevan siempre extensión `.png`; el manifiesto normaliza la clave a
`<rol>-<dirección>` para que todos los assets sean alcanzables.
