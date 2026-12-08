"""Genera la vista visual de la guía de marca.

La página es solo local (no se publica): docs/kamayuq/marca.html.
Las fuentes Alegreya se cargan de packages/frontend/core/public/fonts/alegreya.css,
las mismas que sirve la app.

Los colores se definen solo acá. Al generar, se verifica cada contraste
declarado en PARES y el script falla si alguno queda por debajo del mínimo.

Uso: python3 docs/kamayuq/marca/generar.py
"""

import base64
import html
import pathlib
import sys

AQUI = pathlib.Path(__file__).resolve().parent
SALIDA = AQUI.parent / 'marca.html'

# --- Colores -----------------------------------------------------------------

MARCA = {
    'salvia': '#ACC38F',  # chakana del logo; acento en tema oscuro
    'verde-oscuro': '#5C7740',  # acento en tema claro
    'salmon': '#DB8D79',  # tierra en tema oscuro
    'terracota': '#9A4232',  # tierra en tema claro
    'negro': '#000000',  # K del logo
}

# Valores por tema. Los neutros vienen del custom.css de producción (estilo Notion).
TEMAS = {
    'claro': {
        'fondo': '#FFFFFF',
        'fondo-2': '#F7F7F5',
        'fondo-3': '#F1F1EF',
        'borde': '#E9E9E7',
        'texto': '#37352F',
        'texto-2': '#73726E',  # Notion usa #787774 (4,48: no llega a 4,5)
        'acento': '#5C7740',
        'acento-hover': '#4E6536',
        'boton': '#5C7740',  # relleno de botones, interruptores y casillas
        'boton-texto': '#FFFFFF',
        'acento-suave': '#F0F4EB',
        'tierra': '#9A4232',
        'tierra-suave': '#F8E8E4',
        'error': '#C4332B',
        'aviso': '#B35E0A',
        'exito': '#5C7740',
    },
    'oscuro': {
        'fondo': '#191919',
        'fondo-2': '#202020',
        'fondo-3': '#252525',
        'borde': '#2C2C2B',
        'texto': '#F0EFED',
        'texto-2': '#9B9A97',
        'acento': '#ACC38F',
        'acento-hover': '#BDCFA5',
        # En oscuro los rellenos siguen en verde oscuro con texto blanco: AFFiNE pone texto
        # blanco sobre el acento en muchos lugares y la salvia con blanco no se lee (1,9).
        # Es lo mismo que hace Notion (botones #2383e2, enlaces #529cca).
        'boton': '#5C7740',
        'boton-texto': '#FFFFFF',
        'acento-suave': '#33382E',
        'tierra': '#DB8D79',
        'tierra-suave': '#39231F',
        'error': '#FF7369',
        'aviso': '#FFA344',
        'exito': '#ACC38F',
    },
}

# (primer plano, fondo, mínimo, para qué)
PARES = [
    ('texto', 'fondo', 4.5, 'Texto principal'),
    ('texto-2', 'fondo', 4.5, 'Texto secundario'),
    ('acento', 'fondo', 4.5, 'Enlaces y texto de acento'),
    ('acento', 'fondo-2', 4.5, 'Acento en la barra lateral'),
    ('boton-texto', 'boton', 4.5, 'Texto de botón principal'),
    ('acento', 'acento-suave', 4.5, 'Elemento seleccionado'),
    ('tierra', 'fondo', 4.5, 'Texto de Chasqui y de marca'),
    ('tierra', 'tierra-suave', 4.5, 'Respuesta de Chasqui'),
    ('texto', 'tierra-suave', 4.5, 'Texto dentro de la respuesta de Chasqui'),
    ('error', 'fondo', 4.5, 'Mensajes de error'),
    ('aviso', 'fondo', 4.5, 'Avisos'),
]


def luminancia(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def contraste(a, b):
    a, b = luminancia(a), luminancia(b)
    return (max(a, b) + 0.05) / (min(a, b) + 0.05)


def verificar():
    filas, fallas = [], []
    for fg, bg, minimo, uso in PARES:
        valores = {}
        for tema, t in TEMAS.items():
            r = contraste(t[fg], t[bg])
            valores[tema] = r
            if r < minimo:
                fallas.append(f'{tema}: {fg} sobre {bg} = {r:.2f} (mínimo {minimo})')
        filas.append((uso, fg, bg, minimo, valores))
    if fallas:
        sys.exit('Contrastes insuficientes:\n  ' + '\n  '.join(fallas))
    return filas


# --- Logo --------------------------------------------------------------------

ICONO = (AQUI / 'logos' / 'kamayuq-icono.svg').read_text()
NOMBRE_OSCURO = (AQUI / 'logos' / 'kamayuq-logo-nombre-oscuro.svg').read_text()
NOMBRE_BLANCO = (AQUI / 'logos' / 'kamayuq-logo-nombre-blanco.svg').read_text()


def uri(svg):
    return 'data:image/svg+xml;base64,' + base64.b64encode(svg.encode()).decode()


def icono(chakana, k):
    # La K se reemplaza primero, con un marcador, para no pisarla si la chakana es negra.
    svg = ICONO.replace('#000000', '@K@').replace('#ACC38F', chakana).replace('@K@', k)
    return uri(svg)


VARIANTES = [
    ('Principal', 'Uso general: app, pestaña, ícono de app.', MARCA['salvia'], MARCA['negro'], ['#FFFFFF', '#191919']),
    ('Tierra claro', 'Fondos claros: mails, papel, web pública.', MARCA['terracota'], '#FFFFFF', ['#FFFFFF', '#F7F6F3']),
    ('Tierra oscuro', 'Fondos oscuros: web pública, presentaciones.', MARCA['salmon'], MARCA['negro'], ['#191919', '#252525']),
    ('Monocromo', 'Un solo color: sellos, marcas de agua, grabados.', None, None, ['#FFFFFF', '#191919']),
]

NO_HACER = [
    ('Mezclar verde y tierra', 'La K salvia sobre terracota da 3,4 y a 16 px se empasta.', MARCA['terracota'], MARCA['salvia'], '#FFFFFF'),
    ('K de color', 'La K va siempre negra o blanca.', MARCA['salvia'], MARCA['terracota'], '#FFFFFF'),
    ('Coral', 'Descartado: no es parte de la paleta.', '#E6624A', MARCA['negro'], '#FFFFFF'),
    ('Terracota sobre oscuro', 'La chakana se pierde (2,7). En oscuro va salmón.', MARCA['terracota'], '#FFFFFF', '#191919'),
]


# --- Página ------------------------------------------------------------------

def variables_css():
    partes = []
    for tema, t in TEMAS.items():
        decl = ''.join(f'--{k}:{v};' for k, v in t.items())
        partes.append(f'.tema-{tema}{{{decl}}}')
    return '\n'.join(partes)


def muestra(nombre, hexa, rol, texto_oscuro):
    color = '#191919' if texto_oscuro else '#FFFFFF'
    return (f'<div class="muestra"><div class="chip" style="background:{hexa};color:{color}">'
            f'<span>{hexa}</span></div><b>{nombre}</b><small>{rol}</small></div>')


def mockup(tema):
    t = TEMAS[tema]
    logo = NOMBRE_OSCURO if tema == 'claro' else NOMBRE_BLANCO
    return f'''
<div class="app tema-{tema}">
  <aside>
    <img class="app-logo" src="{uri(logo)}" alt="Kamayuq">
    <div class="nav activo">Saberes del equipo</div>
    <div class="nav">Recetas de la abuela</div>
    <div class="nav">Proyecto riego</div>
    <div class="nav chasqui-nav"><span class="avatar">Ch</span>Chasqui</div>
  </aside>
  <main>
    <h4>Saberes del equipo</h4>
    <p>Todo lo que sabemos, en un solo lugar. Revisá la <a href="#">guía de cultivo</a> antes de la próxima siembra.</p>
    <div class="etiquetas"><span class="tag verde">Completado</span><span class="tag gris">Borrador</span></div>
    <div class="chasqui">
      <div class="chasqui-cab"><span class="avatar">Ch</span><b>Chasqui</b></div>
      <p>Encontré tres documentos sobre riego. Propongo unirlos en uno solo con un índice.</p>
      <div class="acciones"><button class="primario">Aplicar cambio</button><button class="secundario">Descartar</button></div>
    </div>
    <p class="error">⚠ No se pudo guardar. Revisá tu conexión e intentá de nuevo.</p>
  </main>
</div>'''


def pagina():
    filas = verificar()

    marca = ''.join([
        muestra('Salvia', MARCA['salvia'], 'Chakana del logo · acento en oscuro', True),
        muestra('Verde oscuro', MARCA['verde-oscuro'], 'Acento en claro', False),
        muestra('Salmón', MARCA['salmon'], 'Tierra en oscuro', True),
        muestra('Terracota', MARCA['terracota'], 'Tierra en claro', False),
        muestra('Negro', MARCA['negro'], 'K del logo', False),
    ])

    def estados(tema):
        t = TEMAS[tema]
        return ''.join(
            f'<div class="estado" style="color:{t[k]}"><span style="background:{t[k]}"></span>{n} <code>{t[k]}</code></div>'
            for k, n in [('exito', 'Éxito'), ('aviso', 'Aviso'), ('error', 'Error')])

    tabla = ''.join(
        f'<tr><td>{uso}</td>'
        + ''.join(
            f'<td><span class="par tema-{tema}" style="color:var(--{fg});background:var(--{bg})">Aa</span>'
            f' {v:.1f} ✓</td>' for tema, v in valores.items())
        + f'<td>{minimo}</td></tr>'
        for uso, fg, bg, minimo, valores in filas)

    variantes = ''
    for nombre, uso, chakana, k, fondos in VARIANTES:
        celdas = ''
        for f in fondos:
            if chakana is None:  # monocromo: la K queda calada con el color del fondo
                c = '#000000' if luminancia(f) > 0.5 else '#FFFFFF'
                src = icono(c, f)
            else:
                src = icono(chakana, k)
            celdas += f'<div class="fondo-logo" style="background:{f}"><img src="{src}" width="96"></div>'
        variantes += f'<div class="tarjeta"><h4>{nombre}</h4><div class="par-logos">{celdas}</div><p>{uso}</p></div>'

    no_hacer = ''.join(
        f'<div class="tarjeta no"><div class="fondo-logo" style="background:{f}"><img src="{icono(c, k)}" width="72"></div>'
        f'<h4>✕ {n}</h4><p>{p}</p></div>'
        for n, p, c, k, f in NO_HACER)

    texto_muestra = ('Kamayuq es un espacio donde se concentran los saberes. Cada documento, cada idea y cada '
                     'receta encuentran su lugar, y Chasqui ayuda a llevarlos de un lado a otro.')

    return f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<title>Kamayuq · Guía de marca</title>
<link rel="stylesheet" href="../../packages/frontend/core/public/fonts/alegreya.css">
<style>
{variables_css()}
:root{{--sistema:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI Variable Display","Segoe UI",Helvetica,Arial,sans-serif;}}
*{{box-sizing:border-box}}
body{{margin:0;background:#F7F6F3;color:#37352F;font-family:var(--sistema);line-height:1.5}}
.pagina{{max-width:1120px;margin:0 auto;padding:40px 32px 80px}}
header{{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:8px}}
header img{{height:56px}}
.borrador{{font-size:12px;background:#F0F4EB;color:#4E6536;padding:4px 10px;border-radius:99px;font-weight:600}}
.esencia{{font-family:"Alegreya",serif;font-size:22px;font-style:italic;color:#5F5E5B;margin:16px 0 0;max-width:760px}}
h2{{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#9A4232;margin:56px 0 4px}}
h3{{font-size:22px;margin:0 0 8px}}
.intro{{color:#73726E;margin:0 0 20px;max-width:760px}}
code{{font-family:ui-monospace,Menlo,monospace;font-size:12px}}
.fila{{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}}
.muestra{{display:flex;flex-direction:column;gap:2px;font-size:14px}}
.muestra small{{color:#73726E;font-size:12px}}
.chip{{height:96px;border-radius:12px;display:flex;align-items:flex-end;padding:10px;border:1px solid #0000000F;margin-bottom:6px}}
.chip span{{font-family:ui-monospace,Menlo,monospace;font-size:12px;opacity:.9}}
.familias{{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px}}
.familia{{background:#fff;border:1px solid #E9E9E7;border-radius:12px;padding:20px}}
.familia h4{{margin:0 0 4px}} .familia p{{margin:0 0 12px;color:#73726E;font-size:14px}}
.dos{{display:grid;grid-template-columns:1fr 1fr;gap:8px}}
.lado{{border-radius:8px;padding:14px;font-size:13px}}
.lado b{{display:block;font-size:15px}}
.proporcion{{display:flex;height:40px;border-radius:8px;overflow:hidden;margin-top:12px;font-size:12px}}
.proporcion div{{display:flex;align-items:center;padding:0 10px;white-space:nowrap}}
.estados{{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}}
.estados>div{{border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:6px}}
.estado{{display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px}}
.estado span{{width:14px;height:14px;border-radius:4px;display:inline-block}}
table{{width:100%;border-collapse:collapse;background:#fff;border:1px solid #E9E9E7;border-radius:12px;overflow:hidden;font-size:14px;margin-top:16px}}
th,td{{text-align:left;padding:8px 14px;border-bottom:1px solid #F1F1EF}}
th{{font-size:12px;color:#73726E;font-weight:600}}
.par{{display:inline-block;width:40px;text-align:center;border-radius:6px;font-weight:700;padding:2px 0;border:1px solid #0000000F}}
.rejilla{{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}}
.tarjeta{{background:#fff;border:1px solid #E9E9E7;border-radius:12px;padding:16px}}
.tarjeta h4{{margin:0 0 10px;font-size:15px}} .tarjeta p{{margin:10px 0 0;font-size:13px;color:#73726E}}
.par-logos{{display:grid;grid-template-columns:1fr 1fr;gap:6px}}
.fondo-logo{{display:flex;align-items:center;justify-content:center;padding:12px;border-radius:8px;border:1px solid #0000000F}}
.fondo-logo img{{max-width:100%;height:auto}}
.tarjeta.no h4{{color:#C4332B;margin-top:10px}}
.apps{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}
.app{{display:grid;grid-template-columns:170px 1fr;border-radius:12px;overflow:hidden;border:1px solid #E9E9E7;background:var(--fondo);color:var(--texto);font-size:13px;min-height:380px}}
.app aside{{background:var(--fondo-2);padding:14px 10px;border-right:1px solid var(--borde)}}
.app-logo{{height:28px;margin:0 6px 14px}}
.nav{{padding:5px 8px;border-radius:6px;color:var(--texto-2);display:flex;align-items:center;gap:6px}}
.nav.activo{{background:var(--acento-suave);color:var(--acento);font-weight:600}}
.chasqui-nav{{color:var(--tierra);margin-top:10px}}
.app main{{padding:20px 22px}}
.app h4{{font-size:20px;margin:0 0 8px}}
.app a{{color:var(--acento);text-decoration:underline;text-underline-offset:2px}}
.etiquetas{{display:flex;gap:6px;margin:10px 0 14px}}
.tag{{padding:1px 8px;border-radius:4px;font-size:12px}}
.tema-claro .tag.verde{{background:#DBEDDB;color:#32302C}} .tema-oscuro .tag.verde{{background:#39674C;color:#F0EFED}}
.tema-claro .tag.gris{{background:#E3E2E0;color:#32302C}} .tema-oscuro .tag.gris{{background:#5F5E58;color:#F0EFED}}
.chasqui{{background:var(--tierra-suave);border-left:3px solid var(--tierra);border-radius:8px;padding:12px 14px}}
.chasqui p{{margin:6px 0 10px}}
.chasqui-cab{{display:flex;align-items:center;gap:8px;color:var(--tierra)}}
.avatar{{width:20px;height:20px;border-radius:50%;background:var(--tierra);color:var(--fondo);font-size:10px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}}
.acciones{{display:flex;gap:8px}}
button{{font:inherit;font-size:13px;border-radius:6px;padding:5px 12px;cursor:pointer}}
.primario{{background:var(--boton);color:var(--boton-texto);border:0;font-weight:600}}
.secundario{{background:transparent;color:var(--texto);border:1px solid var(--borde)}}
.error{{color:var(--error);font-size:12px;margin-top:14px}}
.tipos{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}
.tipo{{background:#fff;border:1px solid #E9E9E7;border-radius:12px;padding:20px}}
.tipo .etq{{font-size:12px;color:#73726E;font-family:var(--sistema);margin-bottom:12px}}
.tipo .grande{{font-size:30px;line-height:1.15;margin:0 0 10px;font-weight:700}}
.tipo p{{font-size:16px;margin:0}}
.f-sistema{{font-family:var(--sistema)}} .f-sans{{font-family:"Alegreya Sans",sans-serif}} .f-serif{{font-family:"Alegreya",serif}}
.pendientes li{{margin-bottom:6px}}
</style></head>
<body><div class="pagina">

<header><img src="{uri(NOMBRE_OSCURO)}" alt="Kamayuq"><span class="borrador">Versión 1 · 8/12/2026</span></header>
<p class="esencia">Kamayuq es un espacio donde se concentran los saberes, como lo dice el origen andino de la palabra.</p>

<h2>1 · Color</h2>
<h3>Dos familias: verde para actuar, tierra para identificar</h3>
<p class="intro">El verde es la marca y la acción: todo lo que se toca. La tierra es identidad: Chasqui y los momentos de marca, nunca algo clickeable. Cada familia tiene una versión para tema claro y otra para tema oscuro.</p>
<div class="fila">{marca}</div>

<div class="familias">
  <div class="familia"><h4>Verde · acción</h4><p>Botones, enlaces, selección, foco. También éxito.</p>
    <div class="dos">
      <div class="lado" style="background:#fff;border:1px solid #E9E9E7;color:#5C7740"><b>Claro</b>#5C7740 · hover #4E6536</div>
      <div class="lado" style="background:#191919;color:#ACC38F"><b>Oscuro</b>#ACC38F texto · botones #5C7740</div>
    </div></div>
  <div class="familia"><h4>Tierra · identidad</h4><p>Chasqui, ingreso, estados vacíos, encabezados de mails, web pública.</p>
    <div class="dos">
      <div class="lado" style="background:#fff;border:1px solid #E9E9E7;color:#9A4232"><b>Claro</b>#9A4232 · fondo #F8E8E4</div>
      <div class="lado" style="background:#191919;color:#DB8D79"><b>Oscuro</b>#DB8D79 · fondo #39231F</div>
    </div></div>
</div>

<p class="intro" style="margin-top:24px">Proporción orientativa en una pantalla: los neutros de Notion mandan, el verde acompaña y la tierra aparece poco, para que siga significando algo.</p>
<div class="proporcion">
  <div style="flex:85;background:#F1F1EF;color:#73726E">Neutros ~85 %</div>
  <div style="flex:10;background:#5C7740;color:#fff">Verde ~10 %</div>
  <div style="flex:5;background:#9A4232;color:#fff">Tierra</div>
</div>

<p class="intro" style="margin-top:24px">Estados. El error es un rojo más vivo que el terracota y lleva siempre ícono y texto, nunca solo color.</p>
<div class="estados">
  <div style="background:#fff;border:1px solid #E9E9E7">{estados("claro")}</div>
  <div style="background:#191919">{estados("oscuro")}</div>
</div>

<table><tr><th>Uso</th><th>Claro</th><th>Oscuro</th><th>Mínimo WCAG</th></tr>{tabla}</table>

<h2>2 · Logo</h2>
<h3>Cuatro variantes, un solo color de marca por logo</h3>
<p class="intro">La chakana lleva un solo color de la paleta y la K va siempre negra o blanca. La principal es la de uso general; la tierra queda para contextos puntuales, no como alternativa intercambiable.</p>
<div class="rejilla">{variantes}</div>
<p class="intro" style="margin-top:28px"><b>Qué no hacer</b></p>
<div class="rejilla">{no_hacer}</div>

<h2>3 · En uso</h2>
<h3>Verde para la acción, tierra para Chasqui</h3>
<p class="intro">Lo que escribe Chasqui se reconoce de un vistazo por la tierra. Sus acciones, como "Aplicar cambio", siguen en verde: el color de acción es uno solo en toda la app.</p>
<div class="apps">{mockup("claro")}{mockup("oscuro")}</div>

<h2>4 · Tipografía</h2>
<h3>Sistema para la app, Alegreya Sans para la web, Alegreya para los mails</h3>
<p class="intro">La fuente del sistema (la de Notion) sigue siendo la principal. Alegreya, de Juan Pablo del Peral (Huerta Tipográfica, Argentina), fue diseñada para textos literarios largos; es la alternativa con sentido. Licencia libre (OFL), alojada en nuestro servidor: <code>/fonts/alegreya.css</code>.</p>
<div class="tipos">
  <div class="tipo f-sistema"><div class="etq">Sistema · app</div><p class="grande">Saberes del equipo</p><p>{texto_muestra}</p></div>
  <div class="tipo f-sans"><div class="etq">Alegreya Sans · web pública</div><p class="grande">Saberes del equipo</p><p>{texto_muestra}</p></div>
  <div class="tipo f-serif"><div class="etq">Alegreya · mails</div><p class="grande">Saberes del equipo</p><p>{texto_muestra}</p></div>
</div>

<h2>5 · Pendiente</h2>
<ul class="pendientes">
  <li>Logotipo con el nombre: lo está haciendo el diseñador. El de esta página usa la fuente del sistema.</li>
  <li>Tono de los textos con ejemplos "así sí / así no".</li>
  <li>Pasar los colores a variables CSS en el código (issue #23).</li>
</ul>

</div></body></html>'''


if __name__ == '__main__':
    SALIDA.write_text(pagina())
    print(f'Generado {SALIDA}')
