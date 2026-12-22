# TAXONOMY — Vocabulario cerrado del analista

Vocabulario compartido. Si una pieza no encaja en ninguno de estos términos, se añade uno nuevo **aquí
primero** y luego se usa. Nunca al revés: un término suelto en un informe es un término que nadie podrá
buscar después.

---

## 1. Corrientes estéticas (L3)

| Corriente | Firma visual | Cuándo se quema |
|---|---|---|
| Quiet Luxury | paleta reducida, serif de contraste alto, espacio negativo > 50 %, cero texto promocional | cuando lo adopta el retail masivo |
| Neo-brutalismo | bordes duros, tipografía mono, colores planos saturados, retícula visible | cuando se vuelve plantilla de Canva |
| Y2K / Chrome | cromados, degradados metálicos, tipografía estirada, blur óptico | ciclos de ~4 años, alto riesgo |
| Hyperreal 3D | producto renderizado con materiales físicos, luz de estudio CGI, macro | coste de producción alto, se quema por saturación |
| Editorial suizo | retícula estricta, Helvetica-adyacente, contraste tipográfico por tamaño, foto documental | rara vez se quema: es estructura |
| Collage analógico | textura de papel, recorte con borde irregular, mezcla de escalas | se quema rápido en moda |
| Dark tech | fondo casi negro, acento neón, glow controlado, monoespaciada | saturado desde 2023 |
| Maximalismo tipográfico | tipografía como imagen, palabras enormes, repetición, capas | requiere criterio; el 90 % de los intentos falla |
| Minimalismo de producto | fondo neutro, sombra larga, un solo objeto, luz direccional | durable, bajo riesgo |
| Retro-analógico | VHS, grano, aberración cromática, halación, fechas impresas | ciclo corto, usar con intención |
| Brutalist web | HTML crudo, sin imágenes, tipografía default, links azules | nicho, alto impacto, mala conversión si se abusa |

## 2. Estructuras de motion (L2)

| Término | Definición operativa |
|---|---|
| `cut-rhythm` | patrón de duración de plano: constante, acelerado, decelerado, staccato |
| `beat-sync` | el corte cae en el beat musical; se mide en cortes por compás |
| `spring` | easing con overshoot; se reconoce por el rebote posterior al reposo |
| `hold` | el fotograma se congela; técnica stop-motion o énfasis |
| `whip-pan` | transición por barrido rápido con motion blur |
| `match-cut` | continuidad de forma o movimiento entre dos planos distintos |
| `morph` | transformación continua de una forma en otra |
| `kinetic-type` | tipografía animada como elemento principal |
| `parallax` | capas a distinta velocidad simulando profundidad |
| `lock-off` | cámara fija, el movimiento lo pone el sujeto o el montaje |
| `block-pivot` | un bloque de texto gira 90° y enmarca el siguiente |
| `echo-stack` | copias de una palabra apiladas, en relleno o contorno |
| `mask-reveal` | el texto entra desde detrás de un borde invisible |
| `rgb-split` | separación de canales de color durante el movimiento |
| `shape-wipe` | formas planas que crecen hasta tapar el cuadro y cambian de escena |
| `split-grid` | cuadro dividido en paneles que se mueven o cambian de tono |
| `outline-layer` | palabra en contorno usada como capa de fondo o de paso |

## 3. Figuras retóricas publicitarias (L4)

| Figura | Mecanismo | Ejemplo de estructura |
|---|---|---|
| Hipérbole | exageración literal del beneficio | el problema se vuelve físico y enorme |
| Elipsis | se omite el paso obvio y el espectador lo completa | antes/después sin mostrar el después |
| Sinécdoque | la parte por el todo | una sola textura representa el producto entero |
| Contraste | dos estados opuestos en el mismo plano | caos → orden |
| Demostración literal | el beneficio se ejecuta a la vista | el producto hace lo que promete, sin actor |
| Absurdo | lógica rota que revela una verdad | situación imposible que el público acepta |
| Testimonio | una voz real sostiene la afirmación | persona no actoral, cámara frontal |
| Ironía | se dice lo contrario de lo que se quiere afirmar | el personaje sufre lo que el público evita |
| Juego visual | doble lectura de una imagen | ambigüedad resuelta al segundo 2 |

## 4. Palancas psicológicas (L4)

Prueba social · escasez · autoridad · aversión a la pérdida · identidad aspiracional · pertenencia ·
novedad · curiosidad · reciprocidad · contraste · coherencia · anclaje.

Una pieza que no active ninguna de estas diez y pico no persuade: solo decora.

## 5. Arquetipos de marca (para `archetypes:`)

Inocente · Explorador · Sabio · Héroe · Forajido · Mago · Amante · Bufón · Cuidador · Creador ·
Gobernante · Persona corriente.

Se usa para la capa L6: un patrón Rebelde no se le sirve a un arquetipo Cuidador sin traducción
intermedia, o se rompe la marca.

## 6. Niveles de coste de producción (`cost_tier`)

| Nivel | Qué implica |
|---|---|
| `bajo` | 1–2 personas, teléfono, luz natural, edición en un día |
| `medio` | equipo de 4–6, locación, luz controlada, 2–3 días |
| `alto` | equipo de 10+, dirección de arte, casting, post de color |
| `produccion-pesada` | CGI/3D, VFX, más de una semana, terceros |

Una tendencia `produccion-pesada` propuesta a un cliente con presupuesto `bajo` no es una propuesta:
es una negligencia. Se declara antes de que el cliente se enamore.
