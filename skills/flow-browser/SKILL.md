---
name: "flow-browser"
description: "Operate Google Flow through its website (labs.google/flow) to generate and download AI video. Use when the user asks to make a video in Flow or produce clips in Google's browser studio. Flow has no API and no CLI: the website is the only route. Covers session handling, model selection, download and provenance. Requires an interactive signed-in browser session."
license: uso interno — escrito para ai-agency-core
---

# Flow por website

**La ruta es el website: `https://labs.google/flow`.** Flow no publica API ni CLI; no hay conector que
instalar ni clave que configurar. Se opera como lo haría una persona en el navegador: con sesión
propia, pasos pequeños y verificación de lo que se descargó. Este documento existe para que eso no se
convierta en un agente pulsando botones a ciegas.

> Si alguien propone «automatizar Flow», la respuesta es esta página: se hace por website, con las
> reglas de abajo. No hay atajo por API, y quien diga lo contrario está vendiendo humo.

## Cuándo usarla
- El Señor pide un video **en Flow** o con Veo a través de Flow.
- Se necesita un modelo que sólo está en la interfaz web.
- No hay conector CLI/API para lo pedido — es el caso permanente de Flow.

## Antes de empezar
1. **Sesión.** Flow requiere una cuenta de Google con sesión iniciada. Si no la hay, se pide al Señor
   que inicie sesión: **nunca** se introducen credenciales, ni se leen de un gestor, ni se rellenan
   formularios de acceso. Login, 2FA y CAPTCHA los resuelve una persona, siempre.
2. **Modelo.** Flow ofrece **Gemini Omni 1.2**, que está en la lista blanca: es la opción por defecto y
   no requiere excepción. Si la interfaz ofrece además Veo u otros modelos vetados, **no se eligen**
   salvo autorización escrita del Señor para ese encargo, y entonces se anota en la procedencia como
   excepción (`modelo: Veo (Flow, website)`). Se elige por nombre exacto en la interfaz, nunca de
   memoria.
3. **Créditos.** Se declara el coste o el plan antes de generar. Si no se puede saber, se dice.

## Procedimiento (website)
1. Abrir `https://labs.google/flow` en una pestaña del navegador del agente y **leer la pantalla**
   antes de tocar nada: país, plan, cuota restante y estado de la sesión.
2. Elegir el modelo y el modo (texto→video o imagen→video) con el nombre exacto que muestra la
   interfaz. Anotarlo: irá en la procedencia del archivo.
3. Escribir el prompt en el campo correspondiente. Un prompt por generación; variantes, en tandas
   separadas para poder comparar.
4. Generar y **esperar el estado final**. Nada de asumir que terminó porque el botón se pulsó.
5. Descargar el archivo a `assets/` del proyecto con nombre legible:
   `flow_<slug>_<modelo>_<fecha>.mp4`. Comprobar tamaño y que el archivo abre.
6. Registrar en el proyecto: modelo, prompt, semilla si la hay, duración, resolución y fecha. Sin ese
   registro, el clip no se puede reproducir ni defender.

## Reglas
- **No se automatiza el login, ni el pago, ni la aceptación de términos.** Eso lo decide el Señor.
- **No se raspa la interfaz** para saltarse límites, ni se simulan clics para evadir cuotas.
- **No se publica nada** desde Flow: la publicación es del departamento de Redes y exige confirmación.
- **Si algo falla** (sesión caída, cuota agotada, error de generación), se informa con el mensaje
  literal y se detiene. No se reintenta en bucle contra una cuenta ajena.
- **Verificación real:** el clip se abre y se revisan frames antes de darlo por bueno. Un archivo
  descargado no es un video terminado.

## Salida
El MP4 en `assets/`, más una ficha de procedencia. Si el modelo no estaba autorizado, no hay salida:
hay una propuesta de alternativa y una espera.
