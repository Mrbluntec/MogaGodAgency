---
name: "flow-web"
description: "Operar Google Flow por su website (labs.google/flow) para generar escenas, keyframes y exportar clips con Gemini Omni 1.2. Use when the user asks for Flow, scene-by-scene generation, first/last frame control or a browser-only Google video workflow. No API, no CLI: the website is the only route."
---

# Google Flow — website

Flow **no tiene API ni CLI**. La ruta es `https://labs.google/flow`, con sesión propia y pasos
pequeños. Si alguien propone automatizarlo por API, está vendiendo humo.

## Modelo
Flow ofrece **Gemini Omni 1.2**, que está en la lista blanca: es la opción por defecto y no requiere
excepción. Veo y otros modelos de la interfaz no se eligen sin autorización escrita, y si se eligen se
anotan como excepción en la procedencia.

## Flujo de escenas
1. **Escaleta cerrada antes de generar.** Escena, duración, encuadre y qué ocurre. Generar sin
   escaleta produce clips bonitos que no montan.
2. **Keyframes:** usar primer y último frame cuando el movimiento deba terminar en un punto exacto.
   Sin frame final, el modelo improvisa el desenlace.
3. **Una escena, una generación.** Variantes en tandas separadas y numeradas.
4. **Continuidad:** misma descripción de personaje, vestuario y luz entre escenas. Si cambia el
   prompt, cambia el mundo.
5. **Descarga** a `./assets/video/escena_##_flow.mp4`. Nomenclatura con dos dígitos para que el montaje
   ordene solo.

## Ajustes de la interfaz que importan
| Ajuste | Valor | Motivo |
|---|---|---|
| Aspecto | 16:9 o 9:16 | Se decide por destino, no por gusto |
| Duración | La de la escaleta | Clips más largos se recortan peor |
| Movimiento | El que pida la escena | Sin movimiento si el plano es de diálogo |
| Semilla / variación | Anotar si existe | Sin semilla no hay repetición |

## Exportación y control
- Verificar duración, resolución y que el clip abre.
- Revisar frames en los extremos: es donde falla la continuidad.
- Registrar en `CHANGELOG_LOG.md`: escena, modelo, prompt, semilla, fecha y ruta.

## Reglas de sesión
Login, 2FA y CAPTCHA: los resuelve el Señor. No se raspa la interfaz ni se evaden cuotas. Nada se
publica desde Flow: la publicación es de Redes y exige confirmación.
