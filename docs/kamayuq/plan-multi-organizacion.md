# Plan: varias organizaciones y rediseño del admin

Etapa posterior al corte a producción (issue: https://github.com/AlphaDev87/kamayuq/issues/51). Decisión del 2026-12-12: por ahora kamayuq es una sola organización (Red Antiespecista) y el panel de admin queda como está, en inglés. Más adelante, otras organizaciones van a poder usar kamayuq y manejarse a su manera. Este documento junta lo que hay que resolver para eso. Es un borrador para discutir, no un plan aprobado.

## Qué queda igual hasta entonces

- El panel de admin sigue en inglés y con todas sus secciones a la vista, incluidas las técnicas que heredó de AFFiNE.
- No se oculta nada: lo que se oculta queda olvidado.
- La configuración vive en dos lugares, igual que hoy:
  - el archivo `config.json` del servidor (repo de infra), que define los valores al arrancar;
  - el panel de admin, que guarda en la base y pisa al archivo sin reiniciar.

## Preguntas que definen la etapa

1. **¿Cómo se usa kamayuq?**
   - **Una instalación por organización:** cada organización tiene su servidor.
   - **Varias organizaciones en un servidor:** cada una aislada de las otras.
   - Según la respuesta cambia casi todo lo demás.
2. **¿Quién administra qué?**
   - Hoy hay un solo nivel: el admin del servidor.
   - Con varias organizaciones harían falta dos:
     - quien opera el servidor (infra, almacenamiento, mail, seguridad);
     - quien administra cada organización (personas, IA, reglas, cuotas).
3. **¿Qué puede configurar cada organización por su cuenta?**
   - Proveedores y modelos de IA, reglas de la IA, cuotas, marca (logo, nombre), métodos de ingreso.
4. **¿Las organizaciones pagan o se les limita el uso?**
   - Esto define si hacen falta cuotas y registro de uso de IA por organización.

## Cambios previsibles

### Modelo de datos

- Una entidad **organización** que agrupe personas y espacios de trabajo.
  - Hoy la "organización" es implícita: todo el servidor.
- Roles por organización, que reemplazan la marca "Uses organization AI" (#33, etapa 2).

### IA

- Proveedores, modelo por tarea y reglas de la IA (#38) por organización, no por servidor.
- Registro y límites de uso de IA por organización.
  - Hoy `ai_usage_events` registra la fuente, pero no la organización.
- Compartir una clave personal con un espacio de trabajo (#47).

### Panel de admin (rediseño)

- **Idioma:** español por defecto, con opción de inglés, como la app.
  - Hoy todos los textos del admin están escritos en inglés directo en el código: hay que pasarlos a i18n (`en.json` y `es.json`).
- **Dos niveles:** un panel del servidor (técnico) y un panel por organización (para gente sin conocimientos técnicos).
- **Secciones:**
  - lo útil para administrar, a la vista;
  - lo técnico, en una sección "Avanzado" con explicación de cada opción, o solo en el archivo de configuración y la documentación;
  - la clave privada del servidor (`crypto.privateKey`), de solo lectura y con aviso: cambiarla rompe sesiones y claves de IA guardadas.
- Nuevas utilidades a medida que hagan falta (uso de IA, auditoría de lo que hace la IA, solicitudes de acceso).

### Configuración

- Definir qué se configura solo por archivo (infra), qué solo por el admin y qué por los dos.
- Documentar cada opción en español.

## Inventario actual del admin

Lo que muestra hoy el panel (relevado el 2026-12-12), como punto de partida del rediseño:

| Sección                                                          | Qué contiene                                                                                                                                                        |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server                                                           | Nombre, URL pública, dominios                                                                                                                                       |
| Auth                                                             | Registro con mail o con OAuth, antigüedad mínima para invitar o compartir, largo de contraseña, claves de firma                                                     |
| Notification                                                     | SMTP y mail de prueba                                                                                                                                               |
| Storage                                                          | Dónde se guardan adjuntos y avatares (disco o S3)                                                                                                                   |
| OAuth                                                            | Google, GitHub, OIDC                                                                                                                                                |
| AI                                                               | Encendido, proveedores de la organización, modelo por tarea, claves personales, claves por espacio de trabajo, proveedores permitidos, endpoints propios y privados |
| Quota                                                            | Tamaño de adjunto, almacenamiento por espacio, historial de versiones                                                                                               |
| Crypto                                                           | Clave privada del servidor                                                                                                                                          |
| Job, Throttle, Websocket, Doc, DocService, Worker, Client, Flags | Colas, límites de pedidos, sincronización, versiones de la app (técnico)                                                                                            |
| Calendar, Indexer                                                | Integraciones que hoy no se usan                                                                                                                                    |

Las secciones de Quota en adelante aparecen solas porque nadie las agrupó: el admin muestra todo módulo de configuración que no tenga una sección propia.
