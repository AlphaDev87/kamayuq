# Guía de marca de Kamayuq

> **Versión 1, aprobada el 8/12/2026.**
> **Vista visual:** [marca.html](marca.html), solo local (no se publica). La genera `python3 docs/kamayuq/marca/generar.py`; no se edita a mano.
> Los colores se definen en `marca/generar.py`. Si cambia un color, se cambia ahí y en esta guía, y se regenera la página.

Esta guía vale para la app, los mails y la futura web pública.

## Esencia

Kamayuq es **un espacio donde se concentran los saberes**, como lo dice el origen andino de la palabra.

Lo andino es un **guiño**, no el centro de la marca. Se nota en los nombres propios (Kamayuq, Chasqui, la chakana), que se usan en lugar de palabras en inglés. No se usan adornos "étnicos" ni estereotipos.

## Color

### Dos familias, cada una con versión clara y oscura

| Familia    | Papel                                                                                      | Tema claro                                          | Tema oscuro                                                                                |
| ---------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Verde**  | **Acción y marca.** Todo lo que se toca: botones, enlaces, selección, foco. También éxito. | `#5C7740` · hover `#4E6536` · fondo suave `#F0F4EB` | Texto, enlaces e íconos: `#ACC38F` · rellenos (botones): `#5C7740` · fondo suave `#33382E` |
| **Tierra** | **Identidad.** Nunca es clickeable.                                                        | `#9A4232` terracota · fondo suave `#F8E8E4`         | `#DB8D79` salmón · fondo suave `#39231F`                                                   |

Usos de la tierra:

- **Chasqui** (aprobado): ícono, nombre y fondo de sus respuestas. Así se distingue de un vistazo lo que escribió la IA de lo que escribió una persona. Las **acciones** de Chasqui ("Aplicar cambio") siguen en verde, porque el color de acción es uno solo en toda la app.
- **Momentos de marca:** pantalla de ingreso, estados vacíos, encabezados de mails, web pública.

No se usa en bordes de campos, notificaciones ni nada que pueda confundirse con un error.

Los colores de marca, por nombre:

| Nombre       | Código    | Uso                                                                          |
| ------------ | --------- | ---------------------------------------------------------------------------- |
| Salvia       | `#ACC38F` | Chakana del logo. Acento en tema oscuro.                                     |
| Verde oscuro | `#5C7740` | Acento en tema claro. Salvia sobre blanco da 1,9 y no se lee.                |
| Salmón       | `#DB8D79` | Tierra en tema oscuro. Sobre blanco da 2,6: nunca para texto en claro.       |
| Terracota    | `#9A4232` | Tierra en tema claro. Sobre fondo oscuro da 2,7: nunca para texto en oscuro. |
| Negro        | `#000000` | K del logo.                                                                  |

**Descartado:** coral `#E6624A`.

### Proporción

En una pantalla típica:

- los neutros (estilo Notion) ocupan alrededor del 85 %;
- el verde, alrededor del 10 %;
- la tierra aparece poco, para que siga significando algo.

### Neutros

Son los del `custom.css` de producción (estilo Notion), con un solo cambio: el texto secundario en tema claro pasa de `#787774` a `#73726E`, porque el original da 4,48 sobre blanco y no llega al mínimo de 4,5.

|                         | Claro     | Oscuro    |
| ----------------------- | --------- | --------- |
| Fondo                   | `#FFFFFF` | `#191919` |
| Fondo 2 (barra lateral) | `#F7F7F5` | `#202020` |
| Fondo 3 (paneles)       | `#F1F1EF` | `#252525` |
| Borde                   | `#E9E9E7` | `#2C2C2B` |
| Texto                   | `#37352F` | `#F0EFED` |
| Texto secundario        | `#73726E` | `#9B9A97` |

Las etiquetas de select y multi-select siguen la paleta de Notion de `custom.css`, sin cambios.

### Estados

|       | Claro                         | Oscuro    |
| ----- | ----------------------------- | --------- |
| Éxito | `#5C7740` (el verde de marca) | `#ACC38F` |
| Aviso | `#B35E0A`                     | `#FFA344` |
| Error | `#C4332B`                     | `#FF7369` |

El error es un rojo más vivo que el terracota y lleva **siempre ícono y texto**, nunca solo color.

### Contraste

Todo texto cumple **WCAG AA**: 4,5 para texto normal y 3 para texto grande e íconos. El generador lo verifica en cada par declarado y falla si alguno no llega.

**Botones y otros rellenos** (interruptores, casillas): `#5C7740` con texto blanco (5,0) **en los dos temas**. En oscuro, la salvia queda para texto, enlaces, íconos activos y bordes de foco. Motivo: AFFiNE pone texto blanco sobre el acento en muchos lugares, y la salvia con texto blanco no se lee (1,9). Notion hace lo mismo: botones `#2383e2`, enlaces `#529cca`.

## Logo

La **chakana** (cruz andina escalonada) con una **K** en el centro.

**Regla:** un solo color de marca por logo, y la K siempre negra o blanca.

| Variante          | Chakana             | K                        | Uso                                                                     |
| ----------------- | ------------------- | ------------------------ | ----------------------------------------------------------------------- |
| **Principal**     | salvia `#ACC38F`    | negra                    | Uso general: app, pestaña, ícono de app. Funciona en claro y en oscuro. |
| **Tierra claro**  | terracota `#9A4232` | blanca (6,6)             | Fondos claros: mails, papel, web pública.                               |
| **Tierra oscuro** | salmón `#DB8D79`    | negra (8,1)              | Fondos oscuros: web pública, presentaciones.                            |
| **Monocromo**     | negra o blanca      | calada (color del fondo) | Un solo color: sellos, marcas de agua, grabados.                        |

La tierra es una **variante para contextos puntuales**, no una alternativa intercambiable de la principal. Si no, la marca pierde reconocimiento.

**No hacer:**

- mezclar verde y tierra en un mismo logo (la K salvia sobre terracota da 3,4 y a 16 px se empasta);
- poner la K de color;
- usar coral;
- poner la chakana terracota sobre fondo oscuro (en oscuro va salmón).

**Archivos:** `marca/logos/` (copia de `~/GitHub/AlphaDev/kamayuq-assets/kamayuq-logo/`): ícono y logo con nombre en versión oscura y blanca.

**Historial:** el 30/11/2026 se probaron 9 combinaciones (salmón, coral, terracota, verde vivo `#C1FF72`, salvia, verde claro `#CFE0B9`). Quedó la salvia con K negra. Se pueden ver en [colores-logo.html](colores-logo.html).

## Tipografía

Una fuente por medio:

| Medio           | Fuente                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **App**         | La del sistema, como Notion (`ui-sans-serif, -apple-system, "Segoe UI", …`).                                                   |
| **Web pública** | **Alegreya Sans**                                                                                                              |
| **Mails**       | **Alegreya** (con serifa), con la fuente del sistema como respaldo, porque no todos los clientes de correo cargan fuentes web. |

Sobre Alegreya:

- **Autor:** Juan Pablo del Peral (Huerta Tipográfica, Argentina).
- **Por qué:** fue diseñada para textos literarios largos y encaja con la idea de un lugar para leer saberes. Es latinoamericana y legible en tamaño chico.
- **Licencia:** SIL OFL 1.1.
- **Dónde está:** se aloja en nuestro servidor, sin Google Fonts. La app la sirve en `/fonts/alegreya.css`; los archivos están en `packages/frontend/core/public/fonts/` (woff2 y `Alegreya-OFL.txt`).

## Nombres

- **Kamayuq:** el producto.
- **Chasqui:** la IA (el mensajero andino).

En la interfaz se prefieren nombres en español o andinos antes que términos en inglés.

## Pendiente

- **Logotipo con el nombre:** lo está haciendo el diseñador. Mientras tanto se usa la fuente del sistema.
- **Tono de los textos:** falta, con ejemplos "así sí / así no".
- **Código:** Alegreya en los mails (issue #22) y el resto de la identidad de Chasqui en el panel de la IA (issue #24).

## En la app

`packages/frontend/component/src/theme/kamayuq.css` aplica esta guía (issue #23): colores de Notion, acento verde, tierra para los cambios que propone Chasqui, anchos, barra lateral, tablas y kanban. Los colores de marca están como variables `--kmq-*` al principio del archivo.
