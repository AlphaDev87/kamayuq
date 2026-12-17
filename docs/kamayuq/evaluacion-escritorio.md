# Fase 3: evaluación de la app de escritorio

Evaluación del 2026-12-16. La decisión de producto era hacer la app de escritorio solo si cuesta poco.

## Lo que se probó

- **Compilación:** la app de Electron compila y se empaqueta para Mac (arm64) sin errores, en menos de un minuto con la web ya compilada. Pesa 312 MB.
- **Estado:** sale con el nombre, los íconos y la carpeta de datos de AFFiNE, y sin firmar. No se pudo abrir junto a la app oficial de AFFiNE instalada en la misma computadora, porque usan el mismo nombre y la misma carpeta de datos.

## Qué falta para tener una app usable

| Trabajo               | Qué implica                                                                                                                                                                                                                                                                      | Estimado                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Marca                 | Nombre "Kamayuq", identificador propio (`ar.com.kamayuq.app`), esquema `kamayuq://` en lugar de `affine://`, íconos de Mac y Windows, menú sin enlaces a affine.pro                                                                                                              | 1 día                                                    |
| Servidor              | Hoy la app toma el servidor de `location.origin`, que en Electron no es una dirección web: hay que fijar `https://kamayuq.com.ar`. Ajustar la lista de destinos permitidos (`redirect-proxy.ts`, `protocol.ts`) y el inicio de sesión, que vuelve a la app por el esquema propio | 1 a 2 días                                               |
| Actualizaciones       | El actualizador consulta `affine.pro/api/worker/releases`. Pasarlo a GitHub Releases del repo kamayuq, que es público y gratis, con un workflow que compile Mac y Windows en los runners gratuitos de GitHub                                                                     | 1 a 2 días                                               |
| Términos y privacidad | La app de escritorio enlaza a los de AFFiNE: hacen falta páginas propias                                                                                                                                                                                                         | Medio día, más el texto legal                            |
| **Total**             |                                                                                                                                                                                                                                                                                  | **5 a 7 días**, más probar cada versión en Mac y Windows |

## Lo que no se resuelve sin pagar

- **Mac:** sin la cuenta de Apple Developer (USD 99 por año), la app no está firmada ni notarizada. Al abrirla, macOS dice que no puede verificar al desarrollador: hay que permitirla a mano en Configuración del sistema → Privacidad y seguridad → "Abrir igualmente". Además, **la actualización automática de Mac exige una app firmada**: cada versión nueva habría que descargarla e instalarla a mano.
- **Windows:** sin certificado de firma, SmartScreen muestra "Windows protegió tu PC" en la primera instalación ("Más información" → "Ejecutar de todas formas"). La actualización automática sí funciona.

## Alternativa sin costo: instalar la web como app

`kamayuq.com.ar` ya se puede instalar como app desde el navegador: el manifest tiene nombre, íconos y modo `standalone`.

- **Chrome o Edge (Mac y Windows):** ícono de instalar en la barra de direcciones, o menú ⋮ → "Transmitir, guardar y compartir" → "Instalar página como app".
- **Safari (Mac):** Archivo → "Agregar al Dock".

La app instalada abre en su propia ventana, con el ícono de Kamayuq en el Dock o la barra de tareas, y siempre está en la última versión, porque es la web. No funciona sin conexión ni tiene las funciones propias de escritorio (grabar reuniones, bandeja del sistema, importar desde OneNote).

## Recomendación inicial

No hacer la app de Electron por ahora: cuesta una semana de trabajo más el mantenimiento de cada versión, y en Mac queda con avisos de seguridad y sin actualización automática si no se paga la cuenta de Apple.

## Decisión (2026-12-16)

Se hace igual, sin firmar. La app se usa internamente, así que los avisos de Mac y Windows se resuelven con un instructivo de instalación.

- **Mac:** sin firma; la primera vez hay que permitirla en Privacidad y seguridad. Cuando hay versión nueva, la app avisa y abre la página de descarga.
- **Windows:** sin firma; aviso de SmartScreen en la primera instalación y actualización automática.
- **Linux:** sin restricciones.

Si la Red obtiene personería jurídica, puede pedir la cuenta de Apple sin cargo (exención para organizaciones sin fines de lucro) y firmar la app de Mac. Para Windows existe SignPath Foundation, que firma gratis proyectos de código abierto.

Se hace en tres tramos: marca y servidor, publicación y actualizaciones, e instructivo.
