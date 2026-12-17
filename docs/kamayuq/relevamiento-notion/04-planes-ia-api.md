# Notion: planes, límites, reglas de negocio, IA, API e integraciones, seguridad

**Fecha de relevamiento:** 17 de diciembre de 2026. Todo lo que sigue se leyó ese día en las fuentes oficiales (notion.com/pricing, centro de ayuda, developers.notion.com, releases, blog, security, trust center). Las páginas de ayuda de Notion no muestran fecha de actualización (solo "© 2026"). Precios en USD.

Convenciones:

- **(sin confirmar)**: no lo pude verificar en una fuente oficial, o las fuentes oficiales se contradicen.
- Las cifras de "terceros" salen de blogs que dicen haber leído notion.com/pricing entre octubre y diciembre de 2026.

---

## 1. Planes y precios

Fuente: https://www.notion.com/pricing, https://www.notion.com/en-gb/pricing/us?country=US (leídas el 17/12/2026).

| Plan       | Precio por asiento/mes (facturación anual) | Precio por asiento/mes (mensual)                                                                                                                                 | Notas                                                                                                  |
| ---------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Free       | USD 0                                      | USD 0                                                                                                                                                            | Pensado para uso individual; con 2+ miembros funciona como "prueba" (tope de 1.000 bloques).           |
| Plus       | USD 10                                     | USD 12 (sin confirmar: lo dicen terceros; la página oficial muestra USD 10 con el selector "Pagar anualmente" y la leyenda "Ahorrá hasta 20% con el pago anual") | IA solo como prueba limitada.                                                                          |
| Business   | USD 20 ("Recomendado")                     | USD 24 (sin confirmar, mismo motivo)                                                                                                                             | Incluye Notion AI completa con créditos por asiento.                                                   |
| Enterprise | A cotizar                                  | A cotizar                                                                                                                                                        | Todo lo de Business + controles de admin, auditoría, SCIM, residencia de datos, retención cero en LLM. |

Otros programas:

- **Educación:** el plan Plus es gratis para un miembro con mail educativo; hasta 100 invitados por espacio. Fuente: https://www.notion.com/pricing (FAQ), https://www.notion.com/help/notion-for-education
- **Startups:** existe un programa (https://www.notion.com/help/notion-for-startups); condiciones (sin confirmar).
- **Complemento de IA para Free/Plus:** ya no se vende. Desde mayo de 2025 la IA completa requiere Business (según terceros; la ayuda oficial actual solo dice que Free/Plus tienen "uso limitado para probar" y que hay que pasar a un plan que la incluya).
- **Dominios propios para Sites:** se pagan aparte, por dominio: USD 8/mes (anual) o USD 10/mes (mensual). No en Free.
- **Notion credits (complemento, solo Business/Enterprise):** USD 10 por 1.000 créditos/mes (mensual) o USD 13 por 1.000 (anual, pago por adelantado). Ver sección 4.

---

## 2. Tabla comparativa de límites y funciones

Fuentes: https://www.notion.com/pricing, https://www.notion.com/help/plan-downgrade, https://www.notion.com/help/understanding-block-usage, https://www.notion.com/help/saml-sso-configuration, https://www.notion.com/help/export-your-content, https://www.notion.com/help/guides/who-should-be-a-workspace-member-who-should-be-a-guest

Ojo: la tabla de la página de precios se lee mal fuera del navegador (pierde los tildes de cada celda). Donde la tabla de precios y la ayuda se contradicen, lo marco.

| Función / límite                                                              | Free                                                        | Plus                                                                                                                             | Business                                                                                          | Enterprise                                                                                       |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Bloques                                                                       | 1.000 con 2+ personas; 5.000 en espacio de una sola persona | Ilimitados                                                                                                                       | Ilimitados                                                                                        | Ilimitados                                                                                       |
| Tamaño máximo por archivo                                                     | 5 MB                                                        | 5 GB                                                                                                                             | 5 GB                                                                                              | 5 GB                                                                                             |
| Almacenamiento total de archivos                                              | 512 MB                                                      | 256 GB + 5 GB por asiento adicional                                                                                              | 512 GB + 10 GB por asiento adicional                                                              | A medida                                                                                         |
| Historial de página                                                           | 7 días                                                      | 30 días                                                                                                                          | 90 días                                                                                           | A medida                                                                                         |
| Invitados externos                                                            | 10                                                          | "Ilimitados" según la tabla de precios y la guía de ayuda (terceros y fuentes viejas dicen 100) (sin confirmar el número exacto) | "Ilimitados" (terceros viejos: 250) (sin confirmar)                                               | "Ilimitados"/a medida (sin confirmar)                                                            |
| Teamspaces abiertos/cerrados                                                  | Sí (sin confirmar el detalle por plan)                      | Sí                                                                                                                               | Sí                                                                                                | Sí                                                                                               |
| Teamspaces privados                                                           | No                                                          | No (al bajar a Plus no se pueden crear nuevos)                                                                                   | Sí (deducido de la tabla de downgrade)                                                            | Sí                                                                                               |
| Permisos avanzados de teamspace                                               | No                                                          | No                                                                                                                               | Sí                                                                                                | Sí                                                                                               |
| Permisos granulares de base de datos / permisos por columna                   | (sin confirmar)                                             | (sin confirmar)                                                                                                                  | (sin confirmar)                                                                                   | Sí (la tabla de precios lo ubica en Enterprise; los permisos por columna salieron el 13/10/2026) |
| SAML SSO                                                                      | No                                                          | No                                                                                                                               | Sí, 1 configuración (según la ayuda; la tabla de precios lo muestra en Enterprise: contradicción) | Sí, hasta 25 configuraciones por organización                                                    |
| SCIM                                                                          | No                                                          | No                                                                                                                               | No                                                                                                | Sí                                                                                               |
| Log de auditoría                                                              | No                                                          | No                                                                                                                               | No                                                                                                | Sí (hasta 365 días)                                                                              |
| Analíticas                                                                    | Básicas de página                                           | Básicas de página                                                                                                                | Avanzadas de página (agregan editores)                                                            | Analíticas del espacio de trabajo (por usuario, búsqueda, todo el espacio)                       |
| Automatizaciones                                                              | Solo botones                                                | Automatizaciones de base de datos                                                                                                | Automatizaciones de base de datos                                                                 | Ídem Business                                                                                    |
| Formularios                                                                   | Básicos                                                     | Personalizados (botón y confirmación)                                                                                            | + lógica condicional                                                                              | + lógica condicional                                                                             |
| Gráficos (charts)                                                             | 1 (al bajar se conserva el primero)                         | Ilimitados                                                                                                                       | Ilimitados                                                                                        | Ilimitados                                                                                       |
| Dominios notion.site                                                          | 1                                                           | 5                                                                                                                                | 5                                                                                                 | 5                                                                                                |
| Indexación en buscadores                                                      | Básica                                                      | Avanzada                                                                                                                         | Avanzada                                                                                          | Avanzada                                                                                         |
| Dominio propio                                                                | Pago aparte (no en Free)                                    | Pago aparte                                                                                                                      | Pago aparte                                                                                       | Pago aparte                                                                                      |
| Sin conexión                                                                  | Elegís páginas a mano                                       | + descarga automática de Recientes y Favoritos                                                                                   | Ídem                                                                                              | Ídem                                                                                             |
| Exportación PDF con subpáginas                                                | No                                                          | No                                                                                                                               | Sí                                                                                                | Sí                                                                                               |
| Exportación de todo el espacio (HTML, Markdown/CSV)                           | Sí (solo dueños del espacio)                                | Sí                                                                                                                               | Sí                                                                                                | Sí, + PDF + API de admin para exportar (beta)                                                    |
| Verificación de páginas                                                       | No                                                          | No                                                                                                                               | (sin confirmar)                                                                                   | Sí                                                                                               |
| Notion AI                                                                     | Prueba limitada                                             | Prueba limitada                                                                                                                  | 1.500 créditos Standard + 500 Select por asiento/mes                                              | A medida                                                                                         |
| Retención de datos en proveedores de LLM                                      | 30 días                                                     | 30 días                                                                                                                          | 30 días                                                                                           | Cero (ZDR)                                                                                       |
| Custom Agents, Notetaker, Enterprise Search, Workers                          | No (solo prueba)                                            | No (solo prueba)                                                                                                                 | Sí (Enterprise Search y Workers en beta)                                                          | Sí                                                                                               |
| Bases sincronizadas (Jira, GitHub, Salesforce)                                | No                                                          | No                                                                                                                               | Sí                                                                                                | Sí                                                                                               |
| Retención de papelera y contenido borrado                                     | 30 + 30 días, fijo                                          | 30 + 30, fijo                                                                                                                    | 30 + 30, fijo                                                                                     | Configurable de 1 día a 10 años                                                                  |
| Controles de seguridad (deshabilitar exportar, publicar, invitados, duplicar) | No                                                          | No                                                                                                                               | No                                                                                                | Sí                                                                                               |
| Residencia de datos                                                           | No                                                          | No                                                                                                                               | No                                                                                                | Sí, sin costo                                                                                    |
| HIPAA (BAA)                                                                   | No                                                          | No                                                                                                                               | No                                                                                                | Sí                                                                                               |
| Gestión de dominios, consola de organización, roles de admin granulares       | No                                                          | No                                                                                                                               | No                                                                                                | Sí                                                                                               |
| Límite de API (por conexión)                                                  | 180 req/min                                                 | 180 req/min                                                                                                                      | 600 req/min                                                                                       | 600 req/min                                                                                      |
| Soporte                                                                       | Estándar                                                    | Prioritario                                                                                                                      | Prioritario                                                                                       | Premium con CSM                                                                                  |

---

## 3. Reglas de facturación

Fuentes: https://www.notion.com/pricing (FAQ), https://www.notion.com/help/upgrade-or-downgrade-your-plan, https://www.notion.com/help/plan-downgrade, https://www.notion.com/help/paid-plan-trials, https://www.notion.com/help/add-members-admins-guests-and-groups, https://www.notion.com/help/whos-who-in-a-workspace, https://www.notion.com/help/understanding-block-usage

### Quién paga

- **Miembros:** cada miembro ocupa un asiento pago. Los **miembros restringidos** se cobran igual que los miembros.
- **Invitados:** gratis. Solo ven las páginas a las que se los invitó; no ven la sección Teamspaces.
- **Dominio de la empresa:** cualquier persona con un mail de un dominio de la organización (dominio permitido, el mismo dominio del dueño, o un dominio verificado) entra como **miembro pago, no como invitado**, esté o no por debajo del tope de invitados. Los dominios comunes (gmail.com) no cuentan.
- Convertir un invitado en miembro suma un asiento.
- En Enterprise, los miembros pueden pedir agregar invitados si el dueño lo habilita.

### Altas, bajas y prorrateo

- **Alta de miembro:** usa un asiento libre si hay; si no, se suma un asiento y se cobra el prorrateo del resto del ciclo.
- **Baja de miembro:** no genera crédito; el asiento queda libre para otra persona hasta fin del período. Cambiar una persona por otra no cambia la factura.
- **Recalculo:** al inicio de cada ciclo, la cantidad de asientos se ajusta a los miembros reales. La factura llega el día del alta original.
- **Cargos por error:** se reintegra el prorrateo si se avisa dentro de los 3 días de la factura, después de sacar a esos miembros.

### Cambio de plan

- **Subir de plan:** inmediato, empieza un nuevo período; se cobra al momento con crédito prorrateado por lo no usado.
- **Bajar de plan:** al final del ciclo.
- **Reembolsos:** total (no prorrateado) si se baja dentro de los 3 días en mensual o de los 30 días en anual. En UE/Reino Unido puede haber ventanas mayores para mensual.
- **Cancelación:** renovación automática hasta cancelar; el acceso sigue hasta fin del período. Si se pagó por App Store o Google Play, se cancela ahí.
- **Pago fallido:** hasta 8 reintentos en un mes; después el espacio queda con acceso limitado y finalmente pasa a Free.
- **Medios de pago:** tarjetas de crédito y débito. Suscripción desde el celular: solo si el dueño es el único miembro y no compró antes en web/escritorio. Facturando por las tiendas no se pueden comprar créditos y faltan funciones (SAML, gestión de dominios, teamspaces privados, exportar lista de miembros).

### Qué pasa al bajar de plan (https://www.notion.com/help/plan-downgrade)

Siempre que se baja desde Enterprise (a cualquier plan): se pierde la API de SCIM, el log de auditoría deja de registrar, la retención personalizada vuelve a 30 días y la duración de sesión pasa a ser por actividad.

| Qué                             | Bajar a Free                                                                           | Bajar a Plus                                                                                          | Bajar a Business |
| ------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------- |
| Invitados                       | Máximo 10 en total; los que sobran **se eliminan** al aplicarse la baja                | Los externos no cambian; los del dominio de la empresa deben pasar a miembros o pueden ser eliminados | Ídem Plus        |
| Historial                       | 7 días                                                                                 | 30 días                                                                                               | 90 días          |
| Teamspaces privados             | Los existentes quedan; no se crean nuevos. Hacer público uno privado es irreversible   | Ídem Free                                                                                             | Sin cambio       |
| Permisos avanzados de teamspace | Quedan los existentes, no se asignan nuevos                                            | Ídem                                                                                                  | Sin cambio       |
| Custom Agents                   | Se apagan (no se borran); solo lectura, modelo por defecto                             | Ídem                                                                                                  | Sin cambio       |
| Archivos                        | 5 MB por archivo, 512 MB total; si se pasa, se frenan las subidas nuevas               | Sin cambio                                                                                            | Sin cambio       |
| SAML SSO                        | Se pierde; los dominios verificados pierden la verificación                            | Ídem                                                                                                  | Sin cambio       |
| Automatizaciones                | Las existentes siguen corriendo pero solo lectura                                      | Sin cambio                                                                                            | Sin cambio       |
| Formularios                     | Se quitan las personalizaciones; la lógica condicional queda visible pero no se aplica | Lógica condicional restringida                                                                        | Sin cambio       |
| Sitios                          | Solo 1 dominio notion.site; los demás dejan de funcionar                               | Sin cambio                                                                                            | Sin cambio       |
| Bloques                         | 1.000 (2+ personas) o 5.000 (1 persona)                                                | Sin cambio                                                                                            | Sin cambio       |
| Gráficos                        | Se conserva el primero                                                                 | Sin cambio                                                                                            | Sin cambio       |
| Analíticas                      | Básicas                                                                                | Básicas                                                                                               | Sin cambio       |
| Verificación de páginas         | Quedan verificadas hasta vencer, no editables                                          | Ídem                                                                                                  | Sin cambio       |
| Seguridad avanzada              | Vuelve a valores por defecto y se bloquea                                              | Ídem                                                                                                  | Sin cambio       |

### Límite de bloques (plan Free)

- 1.000 bloques para espacios con 2+ personas, 5.000 para espacios de una sola persona (fuente: tabla de downgrade). La página "Understanding block usage" no da el número.
- El tope de 5.000 para una persona es nuevo (terceros lo fechan en noviembre de 2026; antes era ilimitado). Algunas fuentes viejas y parte de la documentación de desarrolladores todavía dicen "ilimitado".
- Cuenta todo lo que se agrega, incluso por API y MCP. Los teamspaces no cuentan.
- Al llegar al tope hay **3 días de gracia**. Después se puede ver, editar, mover, exportar y borrar, pero no agregar bloques. Borrar bloques o vaciar la papelera **no** baja el contador.
- La API devuelve 403 cuando se alcanza el tope de bloques.

### Pruebas (trials)

- Solo del plan Business. Duran 14 o 30 días según la oferta.
- Requieren dominio profesional (los dominios educativos y personales no califican). No sirven si ya se está en Business o Enterprise. Se inician desde web o escritorio.
- Desde Free suele pedirse medio de pago. Con medio de pago, al terminar pasa solo a Business; sin medio de pago, hay que confirmar.
- Incluyen toda la IA de Business (Notetaker, Research Mode, conectores).
- Si se cancela una prueba iniciada desde Free, se mantiene Business hasta el final y luego vuelve a Free.

---

## 4. Notion AI

Fuentes: https://www.notion.com/product/ai, https://www.notion.com/help/manage-your-ai-credits, https://www.notion.com/help/what-are-notion-credits, https://www.notion.com/blog/notion-ai-more-for-less (19/10/2026), https://www.notion.com/releases, https://www.notion.com/help/custom-agents, https://www.notion.com/help/guides/everything-you-can-do-with-notion-ai, https://www.notion.com/help/autofill, https://www.notion.com/help/ai-meeting-notes, https://www.notion.com/help/notion-ai-connectors, https://www.notion.com/help/enterprise-search, https://www.notion.com/help/understand-pricing-for-workers, https://www.notion.com/help/use-your-chatgpt-plan-with-notion-agent

### 4.1 Qué hace hoy

| Función                                       | Qué es                                                                                                                                                                                              | Plan                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| **Notion Agent** (chat de IA)                 | Tareas de varios pasos con contexto de Notion, apps conectadas y la web. Crea y edita páginas y bases. Se abre con el ícono abajo a la derecha o Shift+Cmd/Ctrl+J. Historial de chats.              | Business/Enterprise (prueba en Free/Plus)   |
| Escritura                                     | Redactar, reescribir, ajustar a una guía de estilo o al tono de una página mencionada con @, armar esquemas, plantillas.                                                                            | Ídem                                        |
| Resumir / traducir                            | Resumir documentos y respuestas; traducir una página entera eligiendo idioma.                                                                                                                       | Ídem                                        |
| Bloques de IA, fórmulas, edición en línea     | Generar o mejorar texto dentro de la página; escribir fórmulas.                                                                                                                                     | Ídem                                        |
| "Build with AI"                               | Crear una base de datos a partir de una descripción (propiedades y vistas).                                                                                                                         | Ídem                                        |
| Análisis de archivos                          | Lee PDFs e imágenes. Con "usar una computadora" trabaja con CSV, XLSX, PDF, DOCX, PPTX y ZIP y devuelve archivos descargables.                                                                      | Ídem                                        |
| Generación de imágenes                        | Crear, variar y editar imágenes e insertarlas en páginas.                                                                                                                                           | Ídem                                        |
| **Research Mode**                             | Investigación profunda que genera informes y resúmenes.                                                                                                                                             | Ídem                                        |
| **Autocompletar (Autofill) básico**           | Llena propiedades de texto, select y multi-select de una base (resumen, extracción, traducción, etiquetado) al crear o editar una fila. Solo usa el contenido de esa fila. **No consume créditos.** | Business/Enterprise; limitado en Free/Plus  |
| Autofill con Custom Agent                     | Instrucciones de varios pasos, busca en la web o el espacio, actualiza varias propiedades, también por horario. Consume Notion credits. No llena fórmulas, rollups, archivos, botones ni IDs.       | Business/Enterprise                         |
| **Enterprise Search / AI Connectors**         | Preguntas y búsqueda sobre Notion + apps conectadas + la web.                                                                                                                                       | Business/Enterprise (beta)                  |
| **Notion Notetaker** (antes AI Meeting Notes) | Transcribe, resume y saca tareas de reuniones, sin bot. Lanzado como "Notion Notetaker" el 1/12/2026.                                                                                               | Business/Enterprise                         |
| **Custom Agents**                             | Agentes compartidos que corren en segundo plano por disparadores u horarios. Pueden llamar a otros agentes (sub-agentes).                                                                           | Business/Enterprise                         |
| **Workers** (beta)                            | Código propio que corre en segundo plano (sincronizar datos, manejar webhooks, herramientas para agentes).                                                                                          | Business/Enterprise, gratis durante la beta |
| **Custom Blocks** (beta, 16/12/2026)          | Agentes o herramientas de código construyen bloques, vistas o páginas completas que corren sobre datos de Notion.                                                                                   | (sin confirmar el plan)                     |
| Ediciones sugeridas                           | El agente propone cambios que se aprueban uno por uno (28/08/2026).                                                                                                                                 | —                                           |
| App de iOS "Notion Agents"                    | Dar tareas a agentes desde el celular (15/09/2026).                                                                                                                                                 | —                                           |

Desde el 19/10/2026 los agentes tienen **su propia computadora y navegador**, pueden escribir scripts y trabajar en una tarea **más de 24 horas** (antes 5 minutos). Hay un modo "Review for me" en el que otro modelo revisa si una acción es segura antes de ejecutarla.

### 4.2 Custom Agents en detalle (https://www.notion.com/help/custom-agents)

- **Disparadores:** horario recurrente (diario, semanal, mensual, anual, con zona horaria); eventos de Notion (comentario nuevo, página agregada a una base, propiedad actualizada, página quitada de una base, reunión del Notetaker terminada), con filtros; eventos de Slack (mensaje en un canal, reacción, mención al agente).
- **Acceso:** páginas y bases elegidas, o "páginas compartidas con todo el espacio", o ninguna. Poner un link en las instrucciones no da acceso. La web se puede prender o apagar. Slack vía conector (canales elegidos para leer y para publicar).
- **Permisos sobre el agente:** acceso total, puede editar, puede ver e interactuar. Por defecto, disponible para todo el espacio.
- **Memoria** por agente, apagada por defecto.
- **Admin:** qué modelos pueden usar los agentes, quién puede crear agentes (Enterprise), restricción por proveedor, registro en el log de auditoría (Enterprise). Exportar analíticas a CSV (hasta 300 chats por período).

### 4.3 Notetaker (https://www.notion.com/help/ai-meeting-notes)

- App de escritorio (v4.7.0+, macOS 13+): captura audio del sistema y micrófono (Zoom, Meet, Teams). Navegador y celular: solo micrófono.
- Nombres de oradores: Google Meet necesita un complemento de Chrome; Zoom, Mac y un ajuste.
- Idiomas con etiquetas de orador: árabe, cantonés, chino (simplificado y tradicional), danés, neerlandés, inglés, finés, francés, alemán, hebreo, indonesio, italiano, japonés, coreano, noruego, polaco, portugués, ruso, español, sueco, tailandés y vietnamita.
- Consentimiento obligatorio (texto, mensaje de voz o en voz alta); el dueño puede forzar el aviso de audio.
- El audio queda en el dispositivo de quien graba; guardarlo localmente está apagado por defecto. En el celular se sube, se transcribe y se borra.
- Mínimo 1 minuto o 300 caracteres para generar resumen. **Tope de 10 horas por usuario por día.** No funciona sin conexión.
- Consumo: usa Auto y empieza a consumir créditos Standard desde diciembre de 2026, ~10 créditos por hora de reunión (resultado de búsqueda sobre la ayuda oficial). La página de créditos dice que "por ahora" Notetaker no descuenta. (sin confirmar cuál rige hoy)

### 4.4 Conectores de IA (https://www.notion.com/help/notion-ai-connectors)

| Categoría         | Apps                                          |
| ----------------- | --------------------------------------------- |
| Chat              | Slack, Microsoft Teams                        |
| Conocimiento      | Google Drive, Microsoft SharePoint y OneDrive |
| Proyectos         | Jira (beta), GitHub, Linear                   |
| CRM               | Salesforce                                    |
| Mail y calendario | Gmail, Microsoft Outlook, Google Calendar     |

- Requieren Business o Enterprise; el conector personal de Gmail es gratis en todos los planes. Los instala el dueño del espacio, que además debe ser admin de la otra app.
- Respetan los permisos de cada app (mapeo de permisos).
- Indexan **aproximadamente un año hacia atrás** desde la conexión. La carga inicial tarda hasta 36 horas; el contenido nuevo, hasta 3 horas.
- Los embeddings se guardan en **Turbopuffer** (SOC 2 Tipo II). Al desconectar, el contenido deja de ser buscable (hasta 1 hora) y se borra en un día.

### 4.5 Modelos

- **Auto** (recomendado): un enrutador que elige el modelo por tarea según calidad, velocidad y costo, y cambia de modelo si uno se traba. Notion dice que da resultados parecidos a Opus 5.5 y Astra a ~90% menos de costo promedio ("los créditos rinden ~10 veces más").
- **Proveedores:** Anthropic, OpenAI, Google, xAI y modelos de pesos abiertos, vía los creadores o proveedores de inferencia.
- **Modelos nombrados en fuentes oficiales (dic. 2026):** Claude Fable 5 (solo Business/Enterprise; lo tiene que habilitar el dueño porque Anthropic puede guardar prompts y respuestas por un tiempo), Claude Opus 5.5, Claude Sonnet 5.5, GPT 6.1-Sol, GPT-6 Luna, GPT-5.6 Sol, Kimi K3, Gemini, Grok, Astra. Fable y Astra figuran como modelos de "alto consumo" que se pagan con Notion credits.
- El selector muestra una lista corta con indicadores de velocidad, inteligencia y costo; se pueden fijar favoritos y subir el "esfuerzo".
- **Controles de modelo (09/09/2026):** el dueño elige qué modelos se habilitan, por separado para Notion Agent y para Custom Agents, y cuál es el modelo por defecto de los Custom Agents (Business y Enterprise; la ayuda de Custom Agents dice que restringir modelos es de Enterprise, salvo los Business que ya lo tenían configurado).

### 4.6 Cómo se cobra (sistema de créditos)

Vigente para espacios nuevos de Business/Enterprise desde el 19/10/2026 y para los existentes desde el 2/11/2026. En clientes con contrato, se aplica a la renovación.

| Tipo de crédito                                | Cantidad                                                                                                             | Qué cubre                                                                                                                                                                                                      | Reglas                                                                                                                                                                                                                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Standard**                                   | 1.500 por asiento/mes (Business; Enterprise a medida)                                                                | Notion Agent en Auto (incluido el chat), escritura y traducción, bloques de IA, fórmulas, edición en línea                                                                                                     | No se acumulan de un mes a otro, no se transfieren entre personas ni se suman con los Select.                                                                                                                                                                                  |
| **Select**                                     | 500 por asiento/mes                                                                                                  | Notion Agent con un modelo elegido a mano; Custom Agents propios (aunque se compartan)                                                                                                                         | Ídem. Si se acaban, se puede pasar a Auto y seguir con los Standard (al revés no).                                                                                                                                                                                             |
| **Notion credits** (pagos, de todo el espacio) | USD 10 por 1.000/mes (se renuevan cada mes, sin acumular) o USD 13 por 1.000/año (por adelantado, vencen al renovar) | Custom Agents pagados por el espacio, Workers, modelos de alto consumo (Fable, Astra), uso extra cuando se agotan Standard/Select, y **correr Notion Agent o Custom Agents vía API o desde una app conectada** | Solo Business/Enterprise y facturando por notion.com. El uso de excedentes está apagado por defecto; el dueño fija un límite por miembro. Los aumentos se aplican al instante y las bajas al mes siguiente, sin prorrateo. Si falla el pago de créditos, no se afecta el plan. |

- **Costo estimado por tarea** (ayuda oficial): simple 5 créditos con Auto / 50 con Opus 5.5; media 10 / 85; compleja 25 / 150.
- **Workers:** ~USD 0,0023 por ejecución (~4.348 ejecuciones por cada 1.000 créditos); gratis mientras estén en beta. De los ejemplos se deduce 1 crédito ≈ USD 0,01.
- **Agentes de ejemplo:** un resumen diario cuesta USD 0,10–0,30 por ejecución; un agente de preguntas y respuestas, USD 0,03–0,11 (según terceros que citan a Notion) (sin confirmar en la fuente oficial).
- **No consumen créditos hoy:** el Autofill básico, el Notetaker ("por ahora", ver 4.3), y el uso de API/MCP que no ejecuta agentes (aunque tiene límites de uso).
- **Free y Plus:** "cantidad limitada de respuestas de cortesía" para probar, sin número publicado y sin contador de créditos. Pasar de Free a Plus no renueva la prueba. El viejo "20 respuestas por miembro" fue una promoción de 2023 que ya terminó.
- **Prueba gratis de Custom Agents:** se podían probar gratis hasta el 3/5/2026; desde el 4/5/2026 pasaron a cobrarse con créditos.
- Se dice que una asignación gratis de 300 créditos por espacio al mes (sin confirmar, una sola fuente de terceros).
- **"AI Command Center"** (anunciado como "próximamente"): uso por miembro, función y agente, alertas y topes de gasto.

### 4.7 Usar tu propia suscripción o clave

- **Plan de ChatGPT (13/10/2026):** en Business/Enterprise se puede conectar una cuenta ChatGPT Plus o Pro (el blog también menciona Go) y usarla, sin recargo, en el Notion Agent personal al elegir un modelo GPT. No sirve para Custom Agents. Con Auto o modelos que no son GPT se usan créditos de Notion.
- **BYOK (traer tu propia clave):** existe, pero **en alfa privada, solo Enterprise**, pidiéndolo al equipo de cuenta (19/10/2026). Para Free/Plus/Business no hay BYOK.

### 4.8 Privacidad de datos de la IA (https://www.notion.com/help/notion-ai-security-practices)

- Ni Notion ni sus proveedores entrenan con datos de clientes por defecto; los contratos lo prohíben. Notion solo usa los datos si el usuario acepta compartirlos (opt-in).
- **Retención en proveedores de LLM:** 30 días o menos en Free/Plus/Business; **cero** en Enterprise para la mayoría de los modelos (los que no tienen ZDR vienen apagados y hay que habilitarlos a mano).
- Embeddings en una base vectorial (Turbopuffer); se borran dentro de los 60 días de borrar la página o el espacio.
- Cifrado TLS 1.2+ hacia los proveedores. Notion AI entra en el alcance de SOC 2 Tipo 2 e ISO 27001. HIPAA posible en Enterprise con APIs de retención cero.
- La lista de subprocesadores y dónde procesa cada uno está en la página de subprocesadores (no la revisé en detalle).
- No encontré documentado un interruptor para apagar Notion AI en todo el espacio (sin confirmar).

---

## 5. API pública e integraciones

Fuentes: https://developers.notion.com/reference/intro, https://developers.notion.com/llms.txt, https://developers.notion.com/reference/request-limits, https://developers.notion.com/reference/versioning, https://developers.notion.com/docs/authorization, https://developers.notion.com/reference/webhooks, https://developers.notion.com/guides/data-apis/query-large-data-sources

### 5.1 Generalidades

- REST sobre HTTPS en `https://api.notion.com`, JSON, autenticación `Authorization: Bearer` + header obligatorio `Notion-Version`. Las funciones beta se activan con un header `Notion-Beta`.
- **Versiones:** 2022-06-28, 2025-09-03 (introduce las "data sources": una base de datos puede tener varias fuentes de datos), 2026-03-11 y 2026-12-01, que parece la última (se deduce de los ejemplos; la página no lo dice explícitamente). Notion no planea dejar de soportar versiones viejas. Los cambios aditivos llegan a todas las versiones.
- Paginación por cursor (`start_cursor` / `next_cursor`). IDs con o sin guiones. Fechas en ISO 8601.
- SDK oficial de JavaScript (`@notionhq/client`).
- En junio de 2026 los links pasaron de notion.so a app.notion.com.

### 5.2 Qué permite (endpoints)

| Grupo                         | Operaciones                                                                                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Páginas                       | Crear, obtener, obtener el ítem de una propiedad, mover, actualizar, mandar a la papelera, **leer la página como Markdown y actualizar su contenido en Markdown**                                                               |
| Bloques                       | Agregar hijos, obtener, listar hijos, actualizar, borrar                                                                                                                                                                        |
| Bases de datos                | Crear, obtener, actualizar, listar, consultar                                                                                                                                                                                   |
| Data sources                  | Crear, obtener, actualizar, actualizar propiedades, consultar, listar plantillas                                                                                                                                                |
| Vistas                        | Crear, obtener, actualizar, borrar, listar, consultar los resultados de una vista                                                                                                                                               |
| Comentarios                   | Crear, obtener, actualizar, borrar, listar                                                                                                                                                                                      |
| Usuarios                      | Listar, obtener, obtener el bot del token                                                                                                                                                                                       |
| Búsqueda                      | Búsqueda por título (no es de texto completo)                                                                                                                                                                                   |
| Subida de archivos            | Crear, enviar (multipart), completar, obtener, listar                                                                                                                                                                           |
| Notas de reunión              | Crear, consultar, vincular a un evento de calendario                                                                                                                                                                            |
| Custom Agents                 | Consultar, obtener, insights, actualizar, límite de créditos, borrar, sesiones (crear, consultar eventos, cancelar). El Agent SDK está en beta pública desde el 15/09/2026.                                                     |
| Skills                        | Listar plugins, obtener o subir skills                                                                                                                                                                                          |
| Custom Blocks                 | Obtener o actualizar definiciones                                                                                                                                                                                               |
| OAuth                         | Crear, revisar, revocar y renovar tokens                                                                                                                                                                                        |
| **API de admin (Enterprise)** | Reportes de analíticas (actividad, contenido, uso de IA), retenciones legales (legal holds), usuarios y sesiones, grupos, agentes y créditos, políticas de créditos, conexiones MCP, tokens personales, exportación del espacio |

### 5.3 Límites de uso (rate limits y tamaños)

- **Por conexión, en ventanas de 60 segundos:** Business y Enterprise **600 req/min** (~10/s); los demás planes **180 req/min** (~3/s). Consultar una data source: ~3 req/s por conexión. Hay además un tope por espacio, compartido entre conexiones, sin número publicado.
- Al pasarse: HTTP 429 `rate_limited` con `Retry-After`; también 529 `service_overload`.
- Una consulta de data source devuelve como máximo **10.000 resultados**; para leer todo hay que partir por `created_time`.

| Límite de tamaño                          | Valor                   |
| ----------------------------------------- | ----------------------- |
| `text.content` de rich text               | 2.000 caracteres        |
| URL de link en rich text / cualquier URL  | 2.000 caracteres        |
| Expresión de ecuación                     | 1.000 caracteres        |
| Cualquier arreglo de bloques o rich text  | 100 elementos           |
| Mail / teléfono                           | 200 caracteres          |
| Opciones elegidas en un multi-select      | 100                     |
| Opciones de un select/multi-select/status | 1.000                   |
| Relación                                  | 100 páginas por request |
| Propiedad de personas                     | 1.000 usuarios y grupos |
| Bloques por payload                       | 1.000                   |
| Tamaño total del payload                  | 500 KB                  |

### 5.4 Tipos de conexión (integraciones)

- **Conexión interna:** token fijo de un solo espacio; solo la crea el **dueño del espacio** en el Developer Portal. Hay que compartir cada página a mano ("Agregar conexiones"); compartir una página da acceso a sus hijas.
- **Token personal (PAT):** lo crea cualquier usuario y actúa con los permisos de ese usuario, sin OAuth ni selector de páginas.
- **OAuth acotado (scoped) y público:** OAuth 2.0 con selector de páginas. El acotado se instala en un conjunto elegido de espacios; el público, en cualquiera. El alcance no se puede cambiar después. **No hace falta revisión ni publicación en el Marketplace** para empezar a autorizar. Cada miembro autoriza por su cuenta y solo puede compartir páginas a las que tiene acceso total.
- **Developer Portal** dentro de Notion (15/09/2026): ahí se gestionan Workers, conexiones y tokens, con logs de ejecución. Hay además una sección de desarrollador en la barra lateral (19/08/2026).

### 5.5 Webhooks

- Se configuran por conexión. El endpoint tiene que ser público con SSL.
- Verificación: Notion manda un `verification_token` una vez y hay que pegarlo para activar. Firma `X-Notion-Signature` (HMAC-SHA256 del cuerpo con ese token).
- **Eventos:** páginas (creada, contenido o propiedades actualizadas, movida, borrada, restaurada, bloqueada/desbloqueada, permisos actualizados, transcripción borrada), bases y data sources (creada, contenido o esquema actualizados, movida, borrada, restaurada), comentarios (creado, actualizado, borrado), subida de archivos (creada, completada, vencida, fallida), vistas (creada, actualizada, borrada).
- Los eventos de contenido se agrupan y pueden tardar 1 o 2 minutos; `comment.created` llega en segundos. Solo llegan eventos de objetos a los que la conexión tiene acceso.
- Reintentos (sin confirmar en esta página; el webhook SIEM del log de auditoría reintenta 8 veces en ~34 h).

### 5.6 MCP oficial de Notion

Fuentes: https://www.notion.com/help/notion-mcp, https://developers.notion.com/guides/mcp/get-started-with-mcp, https://developers.notion.com/guides/mcp/mcp-supported-tools

- **Servidor alojado:** `https://mcp.notion.com/mcp` (Streamable HTTP, recomendado). SSE en `https://mcp.notion.com/sse`, que se retira el **23/02/2027**. Para clientes que solo aceptan stdio: `npx -y mcp-remote https://mcp.notion.com/mcp`.
- **Autenticación:** OAuth por defecto. Tokens de MCP creados por el dueño (Business/Enterprise). Autorización gestionada por la empresa (Enterprise con SAML, sin pantalla de consentimiento).
- El servidor local de código abierto (`notion-mcp-server`) **ya no se mantiene activamente**; queda como último recurso.
- **Herramientas por categoría:** buscar y leer (incluidas las fuentes conectadas), colaborar (cambios, comentarios, ediciones propuestas), crear y organizar páginas, bases y vistas, archivos (subir, carpetas, links de descarga), skills, delegar a Custom Agents y memorias privadas, calendario (planificar el día, encontrar horarios).
- **Clientes nombrados:** Claude, ChatGPT, Cursor, Gemini (y otros: Grokbot, Muse). Galería de MCP con instalación en un clic.
- Actúa con todos los permisos del usuario que conecta; no los saltea. El uso cuenta para el límite de bloques.
- **Límites de uso:** más altos en Business/Enterprise; números (sin confirmar).
- **Admin (Enterprise):** aprobar clientes, bloquear herramientas no aprobadas, ver quién conectó cada cliente, desconectar a uno o a todos, hasta 200 clientes MCP propios aprobados.
- Novedades: Notion 3.8 (13/10/2026), conexiones MCP a agentes externos y a más de 150 herramientas, y una Skills API; 19/10/2026, renovación del MCP con "memoria compartida" (sincronizar memorias de otros agentes en Notion); 15/09/2026, conexión MCP propia y descarga de skills para Claude Code, Codex y Cursor.

### 5.7 Integraciones nativas

Fuentes: https://www.notion.com/help/synced-databases, https://www.notion.com/help/guides/notion-api-link-previews-feature, https://www.notion.com/help/guides/connecting-tools-to-notion, https://www.notion.com/releases

| Integración                   | Cómo funciona                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Bases sincronizadas**       | Sincronización continua y **en un solo sentido** de registros externos a una base de Notion. Las versiones nuevas (13/10/2026) son **GitHub, Jira y Salesforce**, con estado de salud en vivo. Las viejas (Jira, GitHub, Asana, GitLab) dejaron de actualizarse el 30/10/2026; no migran solas. Si se borra el ítem en el origen, se borra la fila (no se puede restaurar). Business/Enterprise. |
| **Link previews**             | Al pegar un link: "como vista previa", "como mención" o "como link". Vistas en vivo de Jira, GitHub, Slack, Trello, Asana, Figma, etc. No funcionan en comentarios, títulos ni campos de texto de bases. Cada persona se autentica. Hay una API para que terceros armen sus link previews.                                                                                                       |
| **Propiedades conectadas**    | Vincular archivos de Google Drive, diseños de Figma, tickets de Zendesk y PRs de GitHub dentro de bases; la propiedad de PR de GitHub muestra el estado.                                                                                                                                                                                                                                         |
| **Embeds**                    | Casi cualquier contenido web: Figma, InVision, documentos y planillas de Google, etc.                                                                                                                                                                                                                                                                                                            |
| **Slack**                     | Mandar mensajes a una base, notificaciones, links que se expanden, automatizaciones que avisan en Slack; también como conector de IA y disparador de Custom Agents.                                                                                                                                                                                                                              |
| **Conectores de IA**          | Ver 4.4.                                                                                                                                                                                                                                                                                                                                                                                         |
| Notion Calendar / Notion Mail | Productos aparte (Calendar se conecta a varios calendarios). Fuera de la residencia de datos.                                                                                                                                                                                                                                                                                                    |
| Zapier, Make, Pipedream       | Vía API y webhooks.                                                                                                                                                                                                                                                                                                                                                                              |

---

## 6. Seguridad y cumplimiento

Fuentes: https://www.notion.com/security, https://trust.notion.com/controls, https://www.notion.com/help/data-residency, https://www.notion.com/help/audit-log, https://www.notion.com/help/provision-users-and-groups-with-scim, https://www.notion.com/help/saml-sso-configuration, https://www.notion.com/help/guides/notion-enterprise-security-provisions, https://www.notion.com/help/workspace-settings, https://www.notion.com/help/custom-data-retention-settings, https://www.notion.com/help/duplicate-delete-and-restore-content, https://www.notion.com/help/delete-your-account

### 6.1 Certificaciones y cifrado

- **Auditorías:** SOC 2 (Tipo 2 según la página de IA), ISO 27001, ISO 27701, ISO 27018, ISMAP (Japón), BSI C5 (Alemania). GDPR y CCPA/CPRA. **HIPAA** con BAA en Enterprise. FedRAMP e ISO 27017: no aparecen.
- **Cifrado:** TLS 1.2+ en tránsito; AES-256 en reposo con rotación de claves. **Enterprise puede gestionar sus claves de cifrado** (detalle sin confirmar).
- **Infraestructura:** AWS, con failover entre regiones y backups automáticos en otra región. Pentests externos anuales (informes en el Trust Center), bug bounty en HackerOne, IDS/IPS, SIEM 24/7, WAF y protección DDoS, plan de recuperación ante desastres probado una vez por año.
- **IA:** defensas contra prompt injection, mínimo privilegio, confirmación humana, pruebas adversariales alineadas con el OWASP LLM Top 10.

### 6.2 Residencia de datos (solo Enterprise, sin costo)

| Región        | Primaria                 | Backup                 |
| ------------- | ------------------------ | ---------------------- |
| EE.UU.        | US-West-2 (Oregón)       | US-East-2 (Ohio)       |
| UE            | EU-Central-1 (Fráncfort) | EU-West-1 (Irlanda)    |
| Japón         | AP-Northeast-1 (Tokio)   | AP-Northeast-3 (Osaka) |
| Corea del Sur | AP-Northeast-2 (Seúl)    | AP-Northeast-2 (Seúl)  |

- **Cubre:** contenido de páginas, archivos subidos, índice de búsqueda y mensajes o archivos de terceros o bots guardados en Notion.
- **No cubre:** información de cuenta y datos de uso, subprocesadores (incluidos los LLM), Notion Calendar, Notion Mail y servicios beta.
- Para espacios existentes se migra pidiéndolo; los datos se borran de EE.UU. 30 días después. Para espacios nuevos, se fija una región por defecto en la consola de la organización. Japón y Corea se piden al equipo de cuenta (desde mayo de 2026).
- Puede haber procesamiento fuera de la región: LLM, plantillas duplicadas de otros espacios, bloques sincronizados de otra región.

### 6.3 Identidad: SSO, SCIM, sesiones

- **SAML SSO:** Business (1 configuración) y Enterprise (hasta 25). Hace falta verificar el dominio (cada subdominio por separado; un dominio pertenece a una sola organización). Modos: "cualquier método" o "solo SAML". Creación automática de cuentas (JIT), que no se recomienda combinar con SCIM. Los dueños pueden entrar por mail y contraseña si el IdP falla. En Enterprise se puede exigir autorización SAML para entrar al espacio sea cual sea el dominio. Los invitados no pueden usar SAML.
- **SCIM (solo Enterprise):** documentado para Okta, OneLogin, Rippling y aplicaciones SCIM propias (Entra ID y Google no aparecen en la página) (sin confirmar). Crea, actualiza y desactiva usuarios y grupos y asigna roles (dueño, admin de membresía, miembro, miembro restringido). **No gestiona invitados ni borra cuentas.** Un token por espacio, que se revoca si su dueño se va.
- **Gestión de dominios** (Enterprise): reclamar dominios, controlar la creación de espacios, panel de usuarios gestionados, consolidar espacios.
- 2FA disponible (el detalle por plan, sin confirmar). Duración de sesión personalizada en Enterprise.

### 6.4 Auditoría (solo Enterprise)

- Hasta **365 días**. Eventos de página (con su audiencia: privada, compartida interna, externa o en la web), espacio, Workers, cuenta, teamspace, formulario, data source, organización y Custom Agent.
- Exportación a CSV (30, 60 o 90 días, 1 año o un rango propio; con 2 horas de demora; llega por mail).
- **SIEM:** webhook JSON casi en tiempo real (uno por espacio; 8 reintentos en ~34 h; sin el contenido de las páginas; sin syslog).
- Solo registra desde que el espacio pasa a Enterprise.

### 6.5 Controles de admin (Enterprise, Configuración → Seguridad)

- Deshabilitar **publicar** Sites y formularios en la web (lo ya publicado se baja).
- Deshabilitar **duplicar** páginas a otros espacios.
- Deshabilitar **exportar** (PDF, HTML, Markdown, CSV), también por teamspace (el bloqueo por teamspace no lo saca de la exportación completa del espacio).
- Permitir o no que los miembros **inviten a invitados**, o solo que lo pidan.
- Políticas para toda la organización desde la consola de admin. Búsqueda de contenido por admins. Roles de admin granulares. Retenciones legales vía API de admin.
- Controles de IA: modelos permitidos, quién crea agentes, gobierno del MCP, tope de créditos por miembro, encender o apagar Notetaker y Workers.

### 6.6 Retención y borrado de datos

- **Página borrada:** va a la papelera (30 días por defecto), luego queda "borrada" otros 30 días (solo el dueño de un espacio Enterprise la puede restaurar desde la búsqueda de contenido), después se borra para siempre. No hay botón para vaciar toda la papelera.
- Free/Plus/Business: 30 + 30 días, fijo. **Enterprise:** cada período configurable de **1 día a 10 años**.
- Los chats de IA y de Custom Agents no pasan por la papelera: van directo a "borrado".
- **Espacio borrado:** queda inaccesible al instante y se borra de los servidores a los 30 días. Embeddings: hasta 60 días.
- **Backups:** el Trust Center aclara que no son un punto de restauración para el cliente; la página de borrado de cuenta (más vieja) dice que "quizás" se pueda restaurar dentro de los 30 días. Hay contradicción; el Trust Center es lo más reciente.

---

## 7. Límites técnicos y reglas generales

Fuentes: https://www.notion.com/help/optimize-database-load-times-and-performance, https://www.notion.com/help/use-pages-offline, https://www.notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know, https://www.notion.com/help/change-your-language, https://www.notion.com/help/export-your-content

### 7.1 Bases de datos y páginas

| Límite                                                | Valor                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Filas por base                                        | **250.000** (aviso al acercarse; al llegar, error al agregar)                                     |
| Propiedades por base                                  | 500                                                                                               |
| Datos de propiedades de una fila                      | 2,5 MB (sin contar archivos, fórmulas, rollups ni el cuerpo de la página)                         |
| Esquema de la base (todas las propiedades y opciones) | 1,5 MB                                                                                            |
| Relaciones de dos vías                                | Si una página es referenciada más de 10.000 veces, las referencias de más no se ven del otro lado |
| Widgets de un dashboard                               | 12 (máx. 4 por fila)                                                                              |
| Filas que carga primero una vista en línea            | 10, 25, 50 o 100, después "cargar más"                                                            |
| Tamaño máximo de una página (cantidad de bloques)     | No publicado (sin confirmar)                                                                      |

Rendimiento: el tiempo de carga crece con la cantidad de filas y propiedades visibles. Notion recomienda no poner muchas bases en línea en páginas muy visitadas, filtrar por fecha de creación, evitar cadenas largas de relaciones y rollups, y ocultar propiedades que no se usan.

### 7.2 Sin conexión (desde Notion 2.53, agosto de 2025)

- Solo en las apps de escritorio y celular, **no en el navegador**. Todos los planes.
- Se marca página por página ("Disponible sin conexión"), por dispositivo. **Las subpáginas no se descargan solas.**
- Al descargar una base, solo se bajan **las primeras 50 filas de la primera vista**.
- En planes pagos, Recientes y Favoritos se descargan solos (se puede apagar).
- Sin conexión no funcionan: embeds, bloques de IA, formularios, botones, Notetaker. Los cambios se guardan localmente y se sincronizan al reconectar.

### 7.3 Exportación

- PDF, HTML (con comentarios), Markdown y CSV (las bases completas van a CSV). PDF con subpáginas solo en Business/Enterprise.
- La exportación completa la hace solo el dueño, desde web o escritorio. Incluye teamspaces privados y archivos; el link dura 7 días y puede tardar hasta 30 horas.
- No se puede exportar la vista de formulario ni todas las vistas de una base a la vez. **El export no sirve para recrear el espacio** de forma automática.

### 7.4 Idiomas de la interfaz

22 opciones: inglés, inglés (Reino Unido), japonés, francés, alemán, español (España), español (Latinoamérica), portugués (Brasil), chino simplificado, chino tradicional, neerlandés, noruego, sueco, danés, finés, coreano, vietnamita, tailandés, indonesio, árabe, hebreo e italiano. En árabe y hebreo la interfaz se espeja (RTL). En el celular se usa el idioma del sistema.

### 7.5 Disponibilidad por país

No encontré una lista oficial de países (sin confirmar). Los precios se muestran en USD en la versión de EE.UU. (existen versiones localizadas de la página de precios por país; no revisé monedas locales).

---

## 8. Cronología reciente relevante (releases 2026)

Fuente: https://www.notion.com/releases

| Fecha      | Novedad                                                                                                                                                                             |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 16/12/2026 | Custom Blocks (beta)                                                                                                                                                                |
| 01/12/2026 | Notion Notetaker                                                                                                                                                                    |
| 02/11/2026 | Los espacios existentes pasan al sistema de créditos                                                                                                                                |
| 30/10/2026 | Las bases sincronizadas viejas dejan de actualizarse                                                                                                                                |
| 19/10/2026 | Agentes reconstruidos (computadora y navegador propios, tareas de más de 24 h), nuevo sistema de créditos, Auto, BYOK en alfa (Enterprise), renovación del MCP                      |
| 13/10/2026 | Notion 3.8: MCP hacia agentes externos, Skills API, historial con atribución; pago con plan de ChatGPT; permisos por columna; nuevas bases sincronizadas (GitHub, Jira, Salesforce) |
| 15/09/2026 | Notion 3.7: biblioteca de skills, conexión MCP propia; sub-agentes y Agent SDK (beta pública); Developer Portal; app de iOS para agentes                                            |
| 09/09/2026 | Controles de modelos para admins                                                                                                                                                    |
| 28/08/2026 | Ediciones sugeridas por agentes                                                                                                                                                     |
| 07/08/2026 | Compartir páginas con Custom Agents desde el menú Compartir                                                                                                                         |
| 04/05/2026 | Custom Agents pasan a cobrarse con créditos                                                                                                                                         |

---

## Fuentes

Todas consultadas el 17/12/2026.

**Precios y facturación**

- https://www.notion.com/pricing
- https://www.notion.com/en-gb/pricing/us?country=US
- https://www.notion.com/help/upgrade-or-downgrade-your-plan
- https://www.notion.com/help/plan-downgrade
- https://www.notion.com/help/understanding-block-usage
- https://www.notion.com/help/paid-plan-trials
- https://www.notion.com/help/add-members-admins-guests-and-groups
- https://www.notion.com/help/whos-who-in-a-workspace
- https://www.notion.com/help/guides/who-should-be-a-workspace-member-who-should-be-a-guest
- https://www.notion.com/help/notion-for-education
- Terceros (solo para confirmar precios mensuales y bloques): https://www.nuclino.com/articles/notion-pricing-changes-2026, https://www.enrichlabs.ai/blog/notion-pricing, https://www.tinyteam.io/blog/notion-pricing, https://notionmastery.com/pushing-notion-to-the-limits/

**Notion AI**

- https://www.notion.com/product/ai
- https://www.notion.com/help/manage-your-ai-credits
- https://www.notion.com/help/what-are-notion-credits
- https://www.notion.com/blog/notion-ai-more-for-less
- https://www.notion.com/help/custom-agents
- https://www.notion.com/help/guides/everything-you-can-do-with-notion-ai
- https://www.notion.com/help/autofill
- https://www.notion.com/help/ai-meeting-notes
- https://www.notion.com/help/notion-ai-connectors
- https://www.notion.com/help/enterprise-search
- https://www.notion.com/help/understand-pricing-for-workers
- https://www.notion.com/help/use-your-chatgpt-plan-with-notion-agent
- https://www.notion.com/help/notion-ai-security-practices
- https://www.notion.com/help/notion-ai-faqs
- https://www.notion.com/releases

**API, MCP e integraciones**

- https://developers.notion.com/reference/intro
- https://developers.notion.com/llms.txt
- https://developers.notion.com/reference/request-limits
- https://developers.notion.com/reference/versioning
- https://developers.notion.com/docs/authorization
- https://developers.notion.com/reference/webhooks
- https://developers.notion.com/guides/data-apis/query-large-data-sources
- https://developers.notion.com/docs/mcp
- https://developers.notion.com/guides/mcp/get-started-with-mcp
- https://developers.notion.com/guides/mcp/mcp-supported-tools
- https://www.notion.com/help/notion-mcp
- https://www.notion.com/help/synced-databases
- https://www.notion.com/help/guides/notion-api-link-previews-feature
- https://www.notion.com/help/guides/connecting-tools-to-notion

**Seguridad**

- https://www.notion.com/security
- https://trust.notion.com/controls
- https://www.notion.com/help/data-residency
- https://www.notion.com/help/audit-log
- https://www.notion.com/help/provision-users-and-groups-with-scim
- https://www.notion.com/help/saml-sso-configuration
- https://www.notion.com/help/guides/notion-enterprise-security-provisions
- https://www.notion.com/help/workspace-settings
- https://www.notion.com/help/custom-data-retention-settings
- https://www.notion.com/help/duplicate-delete-and-restore-content
- https://www.notion.com/help/delete-your-account

**Límites técnicos, sin conexión, idiomas, exportación**

- https://www.notion.com/help/optimize-database-load-times-and-performance
- https://www.notion.com/help/use-pages-offline
- https://www.notion.com/help/guides/working-offline-in-notion-everything-you-need-to-know
- https://www.notion.com/help/change-your-language
- https://www.notion.com/help/export-your-content
