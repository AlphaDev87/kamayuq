# Instalar la app de escritorio de Kamayuq

La app de escritorio es Kamayuq en su propia ventana, con el ícono en el Dock o en la barra de tareas. Usa la misma cuenta que la web.

La app no está firmada (firmarla cuesta dinero), así que la primera vez Mac y Windows muestran un aviso de seguridad. Es esperable: más abajo está cómo seguir en cada sistema.

## Descargar

Entrá a la [página de descargas](https://github.com/AlphaDev87/kamayuq/releases/latest) y bajá el archivo de tu sistema:

| Sistema                              | Archivo                                                              |
| ------------------------------------ | -------------------------------------------------------------------- |
| Mac con chip Apple (M1, M2, M3, M4…) | el que termina en `macos-arm64.dmg`                                  |
| Mac con procesador Intel             | el que termina en `macos-x64.dmg`                                    |
| Windows                              | el que termina en `windows-x64.nsis.exe`                             |
| Linux                                | el que termina en `linux-x64.appimage` (o `.deb` en Ubuntu y Debian) |

¿Qué Mac tenés? Tocá la manzana (arriba a la izquierda) → **Acerca de esta Mac**. Si dice **Chip Apple M…**, bajá el `arm64`; si dice **Procesador Intel**, el `x64`.

## Mac

1. Abrí el `.dmg` que bajaste y arrastrá **Kamayuq** a la carpeta **Aplicaciones**.
2. Abrí Kamayuq desde Aplicaciones. macOS avisa que no puede verificar la app: tocá **Listo** (no "Trasladar a la papelera").
3. Abrí **Configuración del Sistema → Privacidad y seguridad**, bajá hasta **Seguridad** y tocá **Abrir igualmente** al lado de "Se bloqueó Kamayuq…". Poné la contraseña de la Mac.
4. Confirmá con **Abrir igualmente**. Desde ahí la app abre normalmente.

**Actualizaciones:** cuando hay una versión nueva, aparece el aviso **Actualización disponible** abajo a la izquierda. Al tocarlo se abre la página de descarga: bajá el `.dmg` nuevo, arrastrá Kamayuq a Aplicaciones (reemplazá la anterior) y repetí los pasos 2 a 4. Tus documentos no se pierden: están en el servidor.

> Para quien use la Terminal: en lugar de los pasos 2 a 4 alcanza con `xattr -dr com.apple.quarantine /Applications/Kamayuq.app`.

## Windows

1. Abrí el `.nsis.exe` que bajaste.
2. Si aparece **Windows protegió su PC**, tocá **Más información** y después **Ejecutar de todas formas**.
3. Seguí el instalador. Al terminar, Kamayuq queda en el menú Inicio.

**Actualizaciones:** son automáticas. Cuando la app baja una versión nueva, avisa abajo a la izquierda: tocá el aviso para reiniciarla con la versión nueva.

## Linux

- **AppImage:** dale permiso de ejecución (clic derecho → Propiedades → Permitir ejecutar, o `chmod +x kamayuq-*.appimage`) y abrilo. Se actualiza solo.
- **.deb (Ubuntu, Debian):** `sudo apt install ./kamayuq-*.deb`. Para actualizar, bajá e instalá el `.deb` nuevo.

## Primer uso

Al abrir la app, tocá **Iniciar sesión** y entrá con el mismo email y contraseña que usás en la web. Tus espacios de trabajo aparecen igual que en kamayuq.com.ar.

## Alternativa sin instalar nada

Si preferís no instalar la app, podés usar la web como app desde el navegador:

- **Chrome o Edge:** entrá a kamayuq.com.ar y tocá el ícono de instalar en la barra de direcciones.
- **Safari (Mac):** entrá a kamayuq.com.ar y elegí **Archivo → Agregar al Dock**.

Abre en su propia ventana y siempre está en la última versión, sin avisos de seguridad.
