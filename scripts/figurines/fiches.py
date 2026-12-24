"""Illustrations des fiches de révision, modélisées et rendues avec Blender (module bpy). Voir README.md.

Usage : python fiches.py <dossier des fichiers .glb de export.mjs> [identifiants…]
Repère : x vers la droite, y vers le fond, z vers le haut. Un objet tient dans un cube de 2 posé sur le sol.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
OUT = HERE / '../../src/assets/fiches'
BELT_OUT = HERE / '../../src/assets/ceintures'
GLB = Path(sys.argv[1])
SIZE = 480
TAU = math.tau

INK, CREAM, WHITE = '#17161B', '#F3E9D2', '#F4F2EC'
RED, DARK_RED, GOLD, WOOD, DARK_WOOD = '#C8281C', '#8E1B14', '#E3A32B', '#A8672F', '#5E3418'
PINK, LEAF, NAVY, STONE = '#F6A3BD', '#4C8F4A', '#2C3A5E', '#8B919B'


# ── Matières ──────────────────────────────────
def linear(color):
    c = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c] + [1]


CACHE = {}


def mat(color, rough=0.45, coat=0.0, metal=0.0, grain=None, scale=1.0, strength=0.3, vary=0.0, glow=0.0, glass=0.0, soft=0.0, image=None):
    """Matière. `grain` : relief `weave` (tissu), `wood`, `straw` (paille) ou `noise`. `vary` : nuance de la couleur."""
    key = (color, rough, coat, metal, grain, scale, strength, vary, glow, glass, soft, image)
    if key in CACHE:
        return CACHE[key]
    m = bpy.data.materials.new('m')
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    p = nodes['Principled BSDF']

    def new(kind, **values):
        n = nodes.new(kind)
        for name, value in values.items():
            if name in n.inputs:
                n.inputs[name].default_value = value
            else:
                setattr(n, name, value)
        return n

    p.inputs['Base Color'].default_value = linear(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = 0.12
    if glow:
        p.inputs['Emission Color'].default_value = linear(color)
        p.inputs['Emission Strength'].default_value = glow
    if glass:
        p.inputs['Transmission Weight'].default_value = glass
        p.inputs['IOR'].default_value = 1.2
    if soft:
        p.inputs['Subsurface Weight'].default_value = soft
        p.inputs['Subsurface Radius'].default_value = (0.2, 0.1, 0.06)
        p.inputs['Subsurface Scale'].default_value = 0.4
    coord = new('ShaderNodeTexCoord')
    if image:
        tex = new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(image), check_existing=True)
        links.new(coord.outputs['UV'], tex.inputs['Vector'])
        links.new(tex.outputs['Color'], p.inputs['Base Color'])
    if grain:
        stretch = new('ShaderNodeMapping')
        links.new(coord.outputs['Object'], stretch.inputs['Vector'])
        bump = new('ShaderNodeBump', Strength=strength, Distance=0.02)
        if grain in ('weave', 'straw'):
            # Deux trames croisées
            waves = []
            for axis in ('X', 'Z' if grain == 'weave' else 'Y'):
                w = new('ShaderNodeTexWave', bands_direction=axis, Scale=(26 if grain == 'weave' or axis == 'X' else 7) * scale)
                links.new(stretch.outputs['Vector'], w.inputs['Vector'])
                waves.append(w)
            height = new('ShaderNodeMath', operation='MULTIPLY' if grain == 'weave' else 'ADD')
            for i, w in enumerate(waves):
                links.new(w.outputs['Fac'], height.inputs[i])
            fac = height.outputs['Value']
        else:
            if grain == 'wood':
                stretch.inputs['Scale'].default_value = (9, 9, 0.8)
            n = new('ShaderNodeTexNoise', Scale=(4 if grain == 'wood' else 6) * scale, Detail=6.0)
            links.new(stretch.outputs['Vector'], n.inputs['Vector'])
            fac = n.outputs['Fac']
        links.new(fac, bump.inputs['Height'])
        links.new(bump.outputs['Normal'], p.inputs['Normal'])
        if vary:
            ramp = new('ShaderNodeValToRGB')
            base = linear(color)
            ramp.color_ramp.elements[0].color = [v * (1 - vary) for v in base[:3]] + [1]
            ramp.color_ramp.elements[0].position = 0.3
            ramp.color_ramp.elements[1].color = [min(1, v * (1 + vary * 0.5)) for v in base[:3]] + [1]
            ramp.color_ramp.elements[1].position = 0.7
            links.new(fac, ramp.inputs['Fac'])
            links.new(ramp.outputs['Color'], p.inputs['Base Color'])
    CACHE[key] = m
    return m


def cloth(c): return mat(c, 0.85, grain='weave', strength=0.45)
def wood(c=WOOD): return mat(c, 0.5, 0.15, grain='wood', strength=0.25, vary=0.35)
def lacquer(c): return mat(c, 0.28, 0.6)
def gold(c=GOLD): return mat(c, 0.27, 0.35, 0.62)
def stone(c=STONE): return mat(c, 0.85, grain='noise', strength=0.35, vary=0.18)
def paper(c=CREAM): return mat(c, 0.8, grain='noise', scale=5, strength=0.12, vary=0.05)
def plaster(c=WHITE): return mat(c, 0.75, grain='noise', scale=3, strength=0.08)


# ── Modelage ──────────────────────────────────
def link(data, material, at=(0, 0, 0), turn=(0, 0, 0), size=(1, 1, 1), smooth=True):
    o = bpy.data.objects.new('o', data)
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = at, turn, size
    if material:
        data.materials.append(material)
    if smooth and hasattr(data, 'polygons'):
        data.polygons.foreach_set('use_smooth', [True] * len(data.polygons))
    return o


def modifier(o, kind, **values):
    m = o.modifiers.new(kind, kind)
    for name, value in values.items():
        setattr(m, name, value)
    return o


def bevel(o, r, segments=4):
    return modifier(o, 'BEVEL', width=r, segments=segments, limit_method='ANGLE', harden_normals=True)


def raw(vertices, faces, material, **where):
    data = bpy.data.meshes.new('m')
    data.from_pydata(vertices, [], faces)
    data.update()
    return link(data, material, **where)


def box(x, y, z, material, r=0.02, **where):
    v = [(sx * x / 2, sy * y / 2, sz * z / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return bevel(raw(v, f, material, **where), min(r, x * 0.49, y * 0.49, z * 0.49))


def surface(fn, nu, nv, material, close_u=False, close_v=False, uv=False, **where):
    """Surface paramétrée : fn(u, v) avec u et v de 0 à 1."""
    cu, cv = nu if close_u else nu + 1, nv if close_v else nv + 1
    v = [fn(i / nu, j / nv) for i in range(cu) for j in range(cv)]
    f = [(i * cv + j, (i + 1) % cu * cv + j, (i + 1) % cu * cv + (j + 1) % cv, i * cv + (j + 1) % cv) for i in range(nu) for j in range(nv)]
    o = raw(v, f, material, **where)
    if uv:
        layer = o.data.uv_layers.new()
        corner = 0
        for i in range(nu):
            for j in range(nv):
                for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                    layer.data[corner].uv = (a / nu, b / nv)
                    corner += 1
    return o


def lathe(profile, material, steps=96, **where):
    """Solide de révolution : profil [(rayon, hauteur)]."""
    n = len(profile) - 1
    return surface(lambda u, v: (profile[round(v * n)][0] * math.cos(u * TAU), profile[round(v * n)][0] * math.sin(u * TAU), profile[round(v * n)][1]), steps, n, material, close_u=True, **where)


def cylinder(r, h, material, r2=None, edge=0.02, steps=72, **where):
    r2 = r if r2 is None else r2
    return bevel(lathe([(0, -h / 2), (r, -h / 2), (r2, h / 2), (0, h / 2)], material, steps, **where), edge)


def ball(r, material, squash=(1, 1, 1), power=2.0, swell=None, **where):
    """Boule, ou bloc arrondi si `power` dépasse 2."""
    def fn(u, v):
        a, b = u * TAU, (v - 0.5) * math.pi
        p = [math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b)]
        k = sum(abs(c) ** power for c in p) ** (-1 / power) * (swell(*p) if swell else 1)
        return tuple(c * k * r * s for c, s in zip(p, squash))
    return surface(fn, 72, 40, material, close_u=True, **where)


def ring(r, t, material, **where):
    return surface(lambda u, v: ((r + t * math.cos(v * TAU)) * math.cos(u * TAU), (r + t * math.cos(v * TAU)) * math.sin(u * TAU), t * math.sin(v * TAU)), 96, 20, material, True, True, **where)


def spline(points, closed=False, steps=12):
    """Courbe de Catmull-Rom passant par les points."""
    p = [Vector(q) for q in points]
    n = len(p)
    out = []
    for i in range(n if closed else n - 1):
        a, b, c, d = (p[(i + k) % n] if closed else p[min(max(i + k, 0), n - 1)] for k in (-1, 0, 1, 2))
        for s in range(steps):
            t = s / steps
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out if closed else out + [p[-1]]


def tube(points, r, material, taper=None, smooth=12, closed=False, **where):
    """Tige suivant une courbe. `taper(t)` : épaisseur relative le long de la tige."""
    line = spline(points, closed, smooth) if smooth else [Vector(p) for p in points]
    c = bpy.data.curves.new('c', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = '3D', r, 6, True
    s = c.splines.new('POLY')
    s.points.add(len(line) - 1)
    s.use_cyclic_u = closed
    for i, p in enumerate(line):
        s.points[i].co = (*p, 1)
        s.points[i].radius = taper(i / (len(line) - 1)) if taper else 1
        s.points[i].tilt = 0
    s.use_smooth = True
    return link(c, material, smooth=False, **where)


def plate(outline, depth, material, r=0.02, holes=(), **where):
    """Forme plate dessinée en (x, z), épaisse de `depth`, aux arêtes arrondies."""
    c = bpy.data.curves.new('c', 'CURVE')
    c.dimensions, c.fill_mode, c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = '2D', 'BOTH', max(depth / 2 - r, 0), r, 4, -r
    for line in (outline, *holes):
        s = c.splines.new('POLY')
        s.points.add(len(line) - 1)
        s.use_cyclic_u = True
        for i, p in enumerate(line):
            s.points[i].co = (p[0], p[1], 0, 1)
    turn = where.pop('turn', (0, 0, 0))
    o = link(c, material, smooth=False, **where)
    o.matrix_world = Matrix.Translation(o.location) @ (Matrix.Rotation(turn[2], 4, 'Z') @ Matrix.Rotation(turn[1], 4, 'Y') @ Matrix.Rotation(turn[0], 4, 'X')) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    return o


def text(value, size, material, font, depth=0.004, **where):
    c = bpy.data.curves.new('t', 'FONT')
    c.body, c.size, c.extrude, c.align_x, c.align_y = value, size, depth, 'CENTER', 'CENTER'
    c.font = bpy.data.fonts.load(str(font), check_existing=True)
    return link(c, material, smooth=False, **where)


def star(r, inner=0.42, n=5):
    return [(math.sin(i * math.pi / n) * r * (inner if i % 2 else 1), math.cos(i * math.pi / n) * r * (inner if i % 2 else 1)) for i in range(2 * n)]


def group(objects, at=(0, 0, 0), turn=(0, 0, 0), size=1.0):
    """Place ensemble des objets, listes comprises."""
    flat = []

    def walk(o):
        if isinstance(o, (list, tuple)):
            for x in o:
                walk(x)
        elif o:
            flat.append(o)
    walk(objects)
    e = bpy.data.objects.new('g', None)
    bpy.context.scene.collection.objects.link(e)
    for o in flat:
        if o.parent is None:
            o.parent = e
    e.location, e.rotation_euler, e.scale = at, turn, (size,) * 3
    return e


def imported(name, at=(0, 0, 0), turn=(0, 0, 0), size=1.0):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(GLB / f'{name}.glb'))
    return group([o for o in bpy.data.objects if o not in before and o.parent is None], at, turn, size)


# ── Éléments japonais ─────────────────────────
def roof(wx, wy, tx, ty, h, z, tiles, ridge, lift=0.1, rows=15):
    """Toit à pans courbes et coins relevés, couvert de tuiles. (wx, wy) : demi-débords ; (tx, ty) : demi-faîte."""
    curve = lambda s: h * (1 - s) ** 1.55

    def point(side, q, s):
        half = [tx + (wx - tx) * s, ty + (wy - ty) * s]
        along, out = (half[0], half[1]) if side % 2 == 0 else (half[1], half[0])
        p = Vector((q * along, -out, z + curve(s) + lift * abs(q) ** 3.5 * s ** 2.5))
        return Matrix.Rotation(side * math.pi / 2, 3, 'Z') @ p
    parts = []
    for side in range(4):
        parts.append(modifier(surface(lambda u, v, side=side: point(side, u * 2 - 1, v), 40, 20, tiles), 'SOLIDIFY', thickness=0.035, offset=-1))
        eave, top = (wx, tx) if side % 2 == 0 else (wy, ty)
        n = max(3, round(rows * eave / 1.1))
        for i in range(n):
            a = (i + 0.5) / n * 2 - 1
            line = []
            for k in range(15):
                s = k / 14
                half = top + (eave - top) * s
                if abs(a) * eave <= half + 1e-6:
                    line.append(point(side, a * eave / max(half, 1e-6), s) + Vector((0, 0, 0.012)))
            if len(line) > 1:
                parts.append(tube(line, 0.02, tiles, smooth=0))
        parts.append(tube([point(side, 1, k / 12) + Vector((0, 0, 0.03)) for k in range(13)], 0.034, ridge, smooth=0))
        parts.append(ball(0.045, ridge, at=point(side, 1, 1) + Vector((0, 0, 0.04))))
    if tx > 0.05:
        parts.append(box(tx * 2 + 0.12, 0.09, 0.09, ridge, 0.03, at=(0, 0, z + h + 0.03)))
        parts += [ball(0.075, ridge, at=(s * (tx + 0.05), 0, z + h + 0.06)) for s in (-1, 1)]
    return parts


def lattice(w, h, material, light, cols=3, rows=4, **where):
    """Panneau coulissant de papier et de bois."""
    bar = 0.018
    return group([
        box(w, 0.02, h, light, 0.004),
        *[box(bar, 0.035, h, material, 0.004, at=((i / cols - 0.5) * w, -0.012, 0)) for i in range(cols + 1)],
        *[box(w, 0.035, bar, material, 0.004, at=(0, -0.012, (i / rows - 0.5) * h)) for i in range(rows + 1)],
    ], **where)


def blossom(size=1.0, color=PINK, **where):
    petal = mat(color, 0.55, soft=0.35)

    def shape(u, v):
        w, l = u * 2 - 1, v
        width = 0.2 * math.sin(math.pi * min(l * 0.62 + 0.12, 1)) ** 0.8
        length = 0.42 * l - 0.055 * (1 - min(1, abs(w) * 2.6)) * l ** 8
        return (w * width, 0.05 + length, 0.02 + 0.13 * l * l + 0.05 * w * w)
    parts = [modifier(surface(shape, 16, 16, petal, turn=(0, 0, i / 5 * TAU)), 'SOLIDIFY', thickness=0.02) for i in range(5)]
    parts.append(ball(0.05, mat('#D9486E', 0.6), squash=(1, 1, 0.6), at=(0, 0, 0.03)))
    for i in range(10):
        a = i / 10 * TAU + 0.3
        r = 0.13 if i % 2 else 0.17
        tip = (math.cos(a) * r, math.sin(a) * r, 0.13)
        parts += [tube([(0, 0, 0.03), tip], 0.006, mat('#F9D0DC', 0.6), smooth=0), ball(0.018, mat('#F2B632', 0.5), at=tip)]
    return group(parts, size=size, **where)


def coil(color, r=0.44, h=0.3, turns=6, tail=0.55, **where):
    """Ceinture roulée, avec ses coutures et le bout qui dépasse."""
    n, inner = 340, 0.07

    def path(t):
        a = t * turns * TAU
        k = inner + (r - inner) * t
        return Vector((math.sin(a) * k, -math.cos(a) * k, 0))
    line = [path(i / n) for i in range(n + 1)]
    line += [line[-1] + Vector((tail * i / 14, 0.015 * math.sin(i / 3), 0)) for i in range(1, 15)]
    m = len(line) - 1
    band = cloth(color)
    parts = [modifier(surface(lambda u, v: tuple(line[round(u * m)] + Vector((0, 0, (v - 0.5) * h))), m, 1, band), 'SOLIDIFY', thickness=(r - inner) / turns * 0.8, offset=0)]
    thread = mat(color, 0.9)
    outer = line[-14 - n // turns:]
    for k in (-0.3, 0, 0.3):
        parts.append(tube([p + (Vector((p.x, p.y, 0)).normalized() * 0.024 if i < len(outer) - 14 else Vector((0, -0.024, 0))) + Vector((0, 0, k * h)) for i, p in enumerate(outer)], 0.006, thread, smooth=0))
    return group(parts, **where)


def rope(points, r, material, twists=9):
    line = spline(points, steps=24)
    out = []
    for k in range(3):
        strand = []
        for i, p in enumerate(line):
            t = i / (len(line) - 1)
            a = t * twists * TAU + k * TAU / 3
            w = r * (0.55 + 0.6 * math.sin(math.pi * t))
            strand.append(p + Vector((0, math.cos(a) * w * 0.55, math.sin(a) * w * 0.55)))
        out.append(tube(strand, r * 0.62, material, taper=lambda t: 0.55 + 0.6 * math.sin(math.pi * t), smooth=0))
    return out


# ── Illustrations ─────────────────────────────
YUJI, NUNITO = GLB / 'YujiBoku-Regular.ttf', GLB / 'Nunito.ttf'
random.seed(7)


def dojo():
    timber, light = wood('#7A4522'), mat('#FFE6B0', 0.7, glow=0.55)
    front, w, d = -0.5, 1.5, 1.0
    posts = [-0.75, -0.375, 0.375, 0.75]
    return group([
        box(1.9, 1.4, 0.1, stone(), 0.02, at=(0, 0, 0.05)),
        *[box(1.72 / 9 - 0.008, 1.26, 0.07, wood('#B77A42'), 0.01, at=((i - 4) * 1.72 / 9, 0, 0.17)) for i in range(9)],
        *[box(0.5 + i * 0.1, 0.13, 0.055, stone('#A3A8B0'), 0.01, at=(0, -0.83 + -i * 0.1, 0.12 - i * 0.06)) for i in range(2)],
        box(w, d, 0.56, plaster(), 0.01, at=(0, 0, 0.48)),
        *[box(0.07, 0.07, 0.6, timber, 0.012, at=(x, front - 0.02, 0.5)) for x in posts],
        *[box(0.07, 0.07, 0.6, timber, 0.012, at=(0.75, y, 0.5)) for y in (0, 0.5)],
        box(w + 0.1, 0.06, 0.06, timber, 0.01, at=(0, front - 0.03, 0.72)), box(0.06, d + 0.1, 0.06, timber, 0.01, at=(0.77, 0, 0.72)),
        *[lattice(0.36, 0.46, timber, light, at=(x, front - 0.015, 0.46)) for x in (-0.185, 0.185)],
        *[lattice(0.24, 0.24, timber, light, 3, 3, at=(x, front - 0.015, 0.52)) for x in (-0.56, 0.56)],
        lattice(0.3, 0.24, timber, light, 3, 3, at=(0.765, -0.24, 0.52), turn=(0, 0, math.pi / 2)),
        roof(1.18, 0.95, 0.5, 0.02, 0.5, 0.76, mat(NAVY, 0.42, 0.25), mat('#1C2743', 0.4, 0.3), 0.13),
        box(0.46, 0.04, 0.17, wood(DARK_WOOD), 0.015, at=(0, -0.985, 0.86), turn=(-0.2, 0, 0)),
        text('道場', 0.135, gold(), YUJI, at=(0, -1.01, 0.862), turn=(math.pi / 2 - 0.2, 0, 0)),
    ], turn=(0, 0, -0.42), size=0.86)


def pagode():
    timber, tiles = lacquer('#B5281C'), mat('#3B4660', 0.42, 0.25)
    parts = [box(1.5, 1.5, 0.1, stone(), at=(0, 0, 0.05)), box(1.3, 1.3, 0.08, stone('#A3A8B0'), at=(0, 0, 0.14))]
    z = 0.18
    for i in range(3):
        w, h = 0.78 - i * 0.14, 0.32 - i * 0.02
        parts += [box(w, w, h, plaster(), 0.01, at=(0, 0, z + h / 2))]
        for side in range(4):
            r = Matrix.Rotation(side * math.pi / 2, 3, 'Z')
            for x in (-0.5, -0.18, 0.18, 0.5):
                parts.append(box(0.045, 0.045, h, timber, 0.008, at=r @ Vector((x * w, -w / 2, z + h / 2))))
            parts.append(lattice(w * 0.3, h * 0.66, timber, mat('#FFE6B0', 0.7, glow=0.5), 2, 3, at=r @ Vector((0, -w / 2 - 0.005, z + h * 0.45)), turn=(0, 0, side * math.pi / 2)))
            if i:
                parts += [box(w + 0.2, 0.022, 0.022, timber, 0.005, at=r @ Vector((0, -w / 2 - 0.1, z + k)), turn=(0, 0, side * math.pi / 2)) for k in (0.06, 0.12)]
                parts += [box(0.02, 0.02, 0.14, timber, 0.004, at=r @ Vector((x * (w + 0.18) / 2, -w / 2 - 0.1, z + 0.06))) for x in (-1, -0.5, 0, 0.5, 1)]
        z += h
        parts += [box(w + 0.12, w + 0.12, 0.05, timber, 0.01, at=(0, 0, z - 0.02))]
        e = 0.82 - i * 0.15
        top = 0.3 - i * 0.06 if i < 2 else 0.02
        parts += roof(e, e, top, top, 0.17 if i < 2 else 0.3, z - 0.02, tiles, mat('#252E44', 0.4, 0.3), 0.09, 13)
        z += 0.14 if i < 2 else 0.27
    parts += [cylinder(0.018, 0.5, gold(), at=(0, 0, z + 0.22)), ball(0.05, gold(), at=(0, 0, z + 0.03)), ball(0.035, gold(), at=(0, 0, z + 0.48))]
    parts += [ring(0.062 - k * 0.006, 0.011, gold(), at=(0, 0, z + 0.12 + k * 0.05)) for k in range(6)]
    return group(parts, turn=(0, 0, -0.5), size=0.94)


def pinceau():
    dark = mat('#111015', 0.35, 0.3)
    hair = [(0.1, 0.42), (0.125, 0.33), (0.12, 0.22), (0.085, 0.11), (0.035, 0.03), (0, 0)]
    brush = [
        lathe(hair, mat('#1B1A20', 0.5, 0.2, grain='wood', strength=0.6)),
        lathe([(0.1, 0.4), (0.115, 0.44), (0.11, 0.56), (0.075, 0.62)], lacquer('#7E1812')),
        cylinder(0.058, 1.05, wood('#C08A4E'), r2=0.05, at=(0, 0, 1.12)),
        cylinder(0.056, 0.1, lacquer('#7E1812'), at=(0, 0, 1.68)), ring(0.028, 0.008, lacquer(RED), at=(0, 0, 1.76), turn=(math.pi / 2, 0, 0)),
    ]
    return group([
        surface(lambda u, v: ((u - 0.5) * 1.5, (v - 0.5) * 1.62, 0.03 + 0.05 * (2 * u - 1) ** 6), 30, 30, paper('#FBF6E8')),
        text('道', 1.12, mat('#15141A', 0.6), YUJI, at=(-0.06, 0.02, 0.036)),
        box(0.17, 0.17, 0.012, mat('#C22A1E', 0.7), 0.01, at=(0.52, -0.62, 0.05)),
        text('柔', 0.13, mat('#FBF6E8', 0.7), YUJI, at=(0.52, -0.62, 0.058)),
        group([box(0.42, 0.62, 0.12, stone('#3A3B42'), 0.03, at=(0, 0, 0.06)), cylinder(0.15, 0.02, dark, at=(0, -0.08, 0.125)), box(0.24, 0.1, 0.02, dark, at=(0, 0.2, 0.125))], at=(1.02, 0.34, 0)),
        group(brush, at=(0.28, -0.2, 0.05), turn=(0.12, 0.42, 0)),
    ], at=(-0.12, 0, 0), turn=(0, 0, 0.16), size=0.82)


def rouleau():
    brocade = mat('#274B73', 0.7, grain='weave', strength=0.5)
    cap = lacquer(DARK_RED)
    return group([
        box(1.02, 0.025, 1.6, brocade, 0.008, at=(0, 0, 1.02)),
        box(0.84, 0.03, 1.1, gold('#D9B45C'), 0.004, at=(0, -0.004, 1.02)),
        box(0.8, 0.034, 1.06, paper('#FBF4E1'), 0.004, at=(0, -0.006, 1.02)),
        text('精力', 0.42, mat(INK, 0.6), YUJI, at=(0, -0.028, 1.28), turn=(math.pi / 2, 0, 0)),
        text('善用', 0.42, mat(INK, 0.6), YUJI, at=(0, -0.028, 0.85), turn=(math.pi / 2, 0, 0)),
        box(0.1, 0.01, 0.1, mat('#C22A1E', 0.7), 0.006, at=(0.3, -0.026, 0.58)),
        cylinder(0.05, 1.1, wood(DARK_WOOD), at=(0, 0, 1.84), turn=(0, math.pi / 2, 0)),
        cylinder(0.075, 1.08, brocade, at=(0, 0, 0.2), turn=(0, math.pi / 2, 0)),
        *[cylinder(0.06, 0.14, cap, at=(s * 0.61, 0, 0.2), turn=(0, math.pi / 2, 0)) for s in (-1, 1)],
        *[cylinder(0.078, 0.03, gold(), at=(s * 0.545, 0, 0.2), turn=(0, math.pi / 2, 0)) for s in (-1, 1)],
        tube([(-0.34, 0, 1.88), (0, 0, 2.08), (0.34, 0, 1.88)], 0.012, mat('#B5472F', 0.8)),
        *[box(0.05, 0.008, 0.62, mat('#B9863A', 0.8), 0.003, at=(s * 0.24, -0.02, 1.62), size=(1, 1, 0.55)) for s in (-1, 1)],
    ], turn=(0, 0, -0.35))


def neige():
    bark, snow = mat('#5A3820', 0.85, grain='noise', scale=2, strength=0.9, vary=0.35), mat('#FFFFFF', 0.75, grain='noise', scale=4, strength=0.15, soft=0.25)
    main = [(-1.02, 0, 0.5), (-0.66, 0, 1.0), (-0.2, 0, 1.32), (0.3, 0, 1.28), (0.72, 0, 0.92), (0.98, 0, 0.42)]
    line = spline(main, steps=20)
    twigs = [[(0.55, 0, 1.1), (0.52, -0.08, 0.86), (0.6, -0.1, 0.62)], [(-0.75, 0, 0.9), (-0.62, -0.1, 0.72), (-0.6, -0.1, 0.52)]]
    parts = [tube(main, 0.075, bark, taper=lambda t: 1.15 - 0.85 * t)] + [tube(t, 0.032, bark, taper=lambda t: 1 - 0.6 * t) for t in twigs]
    # La neige : des boules qui se fondent les unes dans les autres
    blob = bpy.data.metaballs.new('neige')
    blob.resolution = blob.render_resolution = 0.022
    blob.threshold = 0.25
    for i in range(14, 88, 2):
        e = blob.elements.new()
        p = line[i]
        e.co = p + Vector((random.uniform(-0.02, 0.02), random.uniform(-0.03, 0.03), 0.07 + 0.02 * math.sin(i * 0.5)))
        e.radius = 0.145 + 0.03 * math.sin(i * 0.42) + random.uniform(-0.01, 0.015)
    parts.append(link(blob, snow, smooth=False))
    leaf = mat(LEAF, 0.5, 0.2)
    for x, z, a in ((0.6, 0.64, 0.5), (0.53, 0.82, -0.6), (-0.6, 0.54, 0.45), (-0.63, 0.7, -0.6), (0.97, 0.44, -0.25)):
        parts.append(modifier(surface(lambda u, v: ((u - 0.5) * 0.17 * math.sin(math.pi * (v * 0.94 + 0.03)) ** 0.8, -0.1 * v * v + 0.12 * abs(u - 0.5), -0.27 * v), 12, 18, leaf, at=(x, -0.09, z), turn=(0, a, 0)), 'SOLIDIFY', thickness=0.01))
    for _ in range(26):
        parts.append(ball(random.uniform(0.013, 0.034), snow, at=(random.uniform(-0.95, 0.95), random.uniform(-0.3, 0.2), random.uniform(0.02, 0.86))))
    parts += [ball(0.07, snow, squash=(1.2, 1, 0.8), at=(0.74, -0.1, 0.16)), ball(0.045, snow, at=(0.84, -0.1, 0.3))]
    return group(parts, at=(0, 0, 0.02))


def medal(color, face, **where):
    laurel = gold(color)
    parts = [lathe([(0, -0.045), (0.5, -0.045), (0.54, -0.02), (0.54, 0.02), (0.5, 0.045), (0.47, 0.03), (0.455, 0.018), (0, 0.018)], gold(color), 128, turn=(math.pi / 2, 0, 0))]
    parts.append(modifier(plate(star(0.24), 0.05, gold(face), 0.012, at=(0, -0.03, 0.01)), 'WELD'))
    for s in (-1, 1):
        for i in range(9):
            a = s * (0.5 + i * 0.27)
            p = (math.sin(a) * 0.37, -0.03, -math.cos(a) * 0.37)
            parts.append(ball(0.06, laurel, squash=(0.42, 0.3, 1), at=p, turn=(0, -a - s * 1.05, 0)))
    parts += [ring(0.07, 0.02, laurel, at=(0, 0, 0.6), turn=(math.pi / 2, 0, 0))]
    return group(parts, **where)


def medaille():
    ribbon = []
    for s in (-1, 1):
        for x, color in ((-0.09, '#22408F'), (0, WHITE), (0.09, '#D0312A')):
            ribbon.append(box(0.092, 0.022, 0.92, cloth(color), 0.004, at=(s * 0.27 + x * 0.913, s * 0.014, 1.52 - s * x * 0.408), turn=(0, s * 0.42, 0)))
    return group([ribbon, medal('#F9C44A', '#FFE9A8', at=(0, -0.03, 0.55))], at=(0, 0, 0.02), turn=(0, 0, -0.22))


def coupe():
    g = gold('#EDB33A')
    parts = [
        box(0.72, 0.72, 0.2, lacquer('#2A1712'), 0.025, at=(0, 0, 0.1)), box(0.58, 0.58, 0.12, lacquer('#2A1712'), 0.02, at=(0, 0, 0.26)),
        box(0.36, 0.02, 0.1, g, 0.008, at=(0, -0.365, 0.1)),
        lathe([(0, 0.32), (0.23, 0.32), (0.235, 0.35), (0.12, 0.4), (0.06, 0.47), (0.05, 0.56), (0.085, 0.6), (0.085, 0.63), (0.05, 0.67), (0.07, 0.74), (0.2, 0.84), (0.34, 1.0), (0.42, 1.22), (0.46, 1.5), (0.49, 1.58), (0.5, 1.6), (0.47, 1.6), (0.44, 1.5), (0.39, 1.22), (0.3, 1.02), (0, 0.9)], g, 128),
        ring(0.442, 0.012, gold('#FFE08A'), at=(0, 0, 1.36)), ring(0.3, 0.012, gold('#FFE08A'), at=(0, 0, 0.95)),
        plate(star(0.17), 0.04, gold('#FFE9A8'), 0.01, at=(0, -0.425, 1.17), turn=(0.22, 0, 0)),
    ]
    for s in (-1, 1):
        parts.append(tube([(s * 0.44, 0, 1.44), (s * 0.66, 0, 1.5), (s * 0.78, 0, 1.32), (s * 0.68, 0, 1.08), (s * 0.48, 0, 0.98), (s * 0.35, 0, 1.0)], 0.036, g, taper=lambda t: 1 - 0.35 * t))
        parts.append(ball(0.05, g, at=(s * 0.7, 0, 1.46)))
    return group(parts, turn=(0, 0, -0.3), size=1.08)


def podium():
    parts = []
    for x, h, color, n in ((0, 0.74, '#E9B23C', '1'), (-0.66, 0.5, '#BFC5CF', '2'), (0.66, 0.36, '#BE7A45', '3')):
        parts += [
            box(0.64, 0.66, h, plaster('#F2EFE8'), 0.025, at=(x, 0, h / 2)), box(0.66, 0.68, 0.06, gold(color), 0.02, at=(x, 0, h)),
            text(n, 0.36, mat({'1': '#C98A12', '2': '#7E8795', '3': '#A35A26'}[n], 0.4), NUNITO, depth=0.015, at=(x, -0.335, h / 2 - 0.03), turn=(math.pi / 2, 0, 0)),
        ]
    parts.append(group([coupe()], at=(0, 0, 0.77), size=0.56))
    return group(parts, turn=(0, 0, -0.3), size=0.98)


def globe():
    water = mat('#2F7FCB', 0.32, 0.5, image=GLB / 'globe.png')
    sphere = surface(lambda u, v: (math.cos(u * TAU) * math.sin(v * math.pi), math.sin(u * TAU) * math.sin(v * math.pi), -math.cos(v * math.pi)), 128, 64, water, uv=True, size=(0.66,) * 3, turn=(0, 0, 0.6))
    brass = gold('#D9A441')
    arc = [(math.sin(a) * 0.76, 0, math.cos(a) * 0.76) for a in [i / 40 * math.pi for i in range(41)]]
    axis = group([sphere, tube(arc, 0.028, brass, smooth=0), *[cylinder(0.022, 0.14, brass, at=(0, 0, s * 0.72)) for s in (-1, 1)], *[ball(0.045, brass, at=(0, 0, s * 0.79)) for s in (-1, 1)]], at=(0, 0, 1.1), turn=(0, 0.41, 0))
    base = lathe([(0, 0), (0.46, 0), (0.48, 0.03), (0.46, 0.07), (0.38, 0.09), (0.33, 0.13), (0.12, 0.17), (0.055, 0.24), (0.05, 0.36), (0, 0.38)], wood('#6E3B1C'))
    return group([axis, base], size=1.0)


def france():
    def wave(u, v):
        x = u * 1.36
        return (x, 0.1 * math.sin(x * 4.6 + v * 0.7) * min(1, u * 2.2), 0.94 * v - 0.09 * u * u + 0.02 * math.sin(x * 5))
    parts = []
    for i, color in enumerate(('#21409A', WHITE, '#D8302A')):
        o = surface(lambda u, v, i=i: wave((i + u) / 3, v), 26, 24, cloth(color), at=(-0.62, 0, 0.98))
        parts.append(modifier(o, 'SOLIDIFY', thickness=0.018))
    parts += [
        cylinder(0.032, 2.0, wood('#8A5428'), at=(-0.65, 0, 1.0)), lathe([(0, 0), (0.05, 0.01), (0.055, 0.04), (0.035, 0.07), (0.06, 0.12), (0.045, 0.2), (0, 0.28)], gold(), at=(-0.65, 0, 1.98)),
        lathe([(0, 0), (0.24, 0), (0.25, 0.03), (0.2, 0.06), (0.07, 0.09), (0.05, 0.16), (0, 0.16)], gold('#B98A35'), at=(-0.65, 0, 0)),
        *[ring(0.04, 0.012, gold(), at=(-0.65, 0, z)) for z in (1.06, 1.42, 1.84)],
    ]
    return group(parts, turn=(0, 0, -0.12), size=0.97)


def judogi():
    """Veste pliée et nouée par sa ceinture, comme dans le sac du judoka."""
    white, belt, thread = mat('#E3DFD4', 0.9, grain='noise', strength=0.12, scale=7), cloth('#1B1A20'), mat('#D9D5C9', 0.9)
    parts = []
    for i, (w, h, d) in enumerate(((1.5, 0.14, 1.02), (1.46, 0.13, 1.0), (1.42, 0.13, 0.98), (1.36, 0.14, 0.96))):
        parts.append(ball(0.5, white, squash=(w, d, h), power=7, at=((0.012, -0.015, 0.01, 0)[i], (0, 0.01, -0.01, 0)[i], 0.075 + i * 0.128)))
    z = 0.075 + 3 * 0.128 + 0.07
    # Revers croisés, avec leurs surpiqûres
    for s, up in ((1, 0.0), (-1, 0.026)):
        a, b = Vector((s * 0.3, 0.4, z + up)), Vector((-s * 0.18, -0.42, z + up))
        side = Vector((b.y - a.y, a.x - b.x, 0)).normalized() * 0.1
        parts.append(modifier(surface(lambda u, v: tuple(a.lerp(b, u) + side * (2 * v - 1) + Vector((0, 0, 0.018 * math.sin(math.pi * v)))), 20, 8, white), 'SOLIDIFY', thickness=0.045, offset=0))
        for k in (-0.75, -0.25, 0.25, 0.75):
            parts.append(tube([a.lerp(b, t / 10) + side * k + Vector((0, 0, 0.036)) for t in range(11)], 0.005, thread, smooth=0))
    h = z + 0.03
    # Ceinture autour de la pile
    loop = [(0, -0.54, 0.0), (0, -0.545, h * 0.5), (0, -0.5, h), (0, 0, h + 0.03), (0, 0.5, h), (0, 0.545, h * 0.5), (0, 0.54, 0)]
    path = spline(loop, steps=10)
    parts.append(modifier(surface(lambda u, v: tuple(path[round(u * (len(path) - 1))] + Vector(((v - 0.5) * 0.17 + 0.02, 0, 0))), len(path) - 1, 2, belt), 'SOLIDIFY', thickness=0.035, offset=0))
    ears = [[(0, 0, 0.02), (0.24, -0.05, 0.03), (0.5, -0.13, 0.0), (0.72, -0.17, -0.02)], [(0, 0, 0.02), (-0.2, -0.12, 0.03), (-0.42, -0.2, 0.01), (-0.6, -0.31, -0.02)]]
    for line in ears:
        p = spline(line, steps=8)
        parts.append(modifier(surface(lambda u, v, p=p: tuple(p[round(u * (len(p) - 1))] + Vector((0, (v - 0.5) * 0.16, h + 0.045))), len(p) - 1, 2, belt), 'SOLIDIFY', thickness=0.035, offset=0))
    parts += [ball(0.12, belt, squash=(1.05, 0.85, 0.6), power=2.8, at=(0.02, 0, h + 0.08)), box(0.13, 0.2, 0.05, belt, 0.02, at=(0.02, 0, h + 0.135), turn=(0, 0, 0.35))]
    return group(parts, at=(0, 0, 0.12), turn=(0, 0, -0.5), size=1.12)


def torii():
    red, dark = lacquer('#C8301F'), lacquer('#221D24')
    parts = []
    for s in (-1, 1):
        parts += [
            cylinder(0.105, 1.5, red, r2=0.088, at=(s * 0.66, 0, 0.8), turn=(0, -s * 0.045, 0)), cylinder(0.122, 0.2, dark, at=(s * 0.69, 0, 0.17)),
            cylinder(0.21, 0.09, stone('#9AA0A9'), at=(s * 0.69, 0, 0.045)), cylinder(0.115, 0.05, dark, at=(s * 0.628, 0, 1.5)),
        ]
    for w, h, d, z, lift, m in ((1.98, 0.12, 0.2, 1.59, 0.07, red), (2.16, 0.075, 0.27, 1.685, 0.09, dark), (1.66, 0.11, 0.1, 1.22, 0, red)):
        parts.append(beam(w, h, d, z, lift, m))
    parts += [
        box(0.2, 0.06, 0.27, dark, 0.012, at=(0, -0.03, 1.405)), box(0.15, 0.03, 0.22, gold(), 0.008, at=(0, -0.052, 1.405)),
        text('道', 0.15, mat(INK, 0.5), YUJI, at=(0, -0.07, 1.4), turn=(math.pi / 2, 0, 0)),
        rope([(-0.6, -0.1, 1.12), (-0.3, -0.12, 0.99), (0, -0.12, 0.95), (0.3, -0.12, 0.99), (0.6, -0.1, 1.12)], 0.055, mat('#DDBB73', 0.85, grain='noise', scale=6, strength=0.4)),
    ]
    white = paper('#FFFFFF')
    for x, z in ((-0.36, 0.98), (0, 0.92), (0.36, 0.98)):
        parts += [box(0.1, 0.012, 0.1, white, 0.003, at=(x + (0.035 if k % 2 else -0.02), -0.13 - k * 0.008, z - 0.03 - k * 0.085), turn=(0, 0.35 if k % 2 else -0.35, 0)) for k in range(3)]
    return group(parts, turn=(0, 0, -0.4), size=1.02)


def beam(w, h, d, z, lift, m, n=40):
    """Poutre droite ou légèrement cintrée."""
    v = [((i / n - 0.5) * w, y, z + lift * (2 * i / n - 1) ** 2 + k) for i in range(n + 1) for y, k in ((-d / 2, -h / 2), (d / 2, -h / 2), (d / 2, h / 2), (-d / 2, h / 2))]
    f = [(i * 4 + a, i * 4 + b, (i + 1) * 4 + b, (i + 1) * 4 + a) for i in range(n) for a, b in ((0, 1), (1, 2), (2, 3), (3, 0))]
    f += [(3, 2, 1, 0), (n * 4, n * 4 + 1, n * 4 + 2, n * 4 + 3)]
    return bevel(raw(v, f, m, smooth=False), 0.014, 3)


def ceintures():
    lay = lambda color, x, y, a, **k: coil(color, at=(x, y, 0.15), turn=(0, 0, a), **k)
    return group([
        lay('#E9B31E', -0.5, 0.0, 3.5), lay('#1F8A52', 0.5, 0.05, 0.1), lay('#2A5DC8', 0.02, -0.8, -0.35),
        group([coil('#D8641A', tail=0.4, at=(0, 0, 0), turn=(math.pi / 2, 0, 0))], at=(0.02, 0.3, 0.76), turn=(0, 0, 0.25)),
    ], at=(0, 0, 0.1), size=1.0)


def flamme():
    def tongue(r, h, bend, material, at, twist=0.5, seed=0.0):
        def fn(u, v):
            a = u * TAU
            w = r * (math.sin(math.pi * v ** 0.62) ** 0.85) * (1 - 0.25 * v)
            w *= 1 + 0.13 * math.sin(3 * a + v * 5 + seed) * v
            return (math.cos(a + twist * v) * w + bend * v ** 2.4 * math.sin(v * 3.1 + seed), math.sin(a + twist * v) * w * 0.72, h * v)
        return surface(fn, 80, 60, material, close_u=True, at=at)
    outer, mid, core = mat('#E23A12', 0.35, 0.3, glow=0.55, soft=0.3), mat('#FF8A12', 0.35, 0.3, glow=0.8), mat('#FFDB66', 0.35, glow=1.1)
    return group([
        tongue(0.56, 1.95, 0.3, outer, (0, 0.12, 0)), tongue(0.33, 1.2, -0.42, outer, (-0.32, 0.05, 0.05), seed=1), tongue(0.3, 1.02, 0.4, outer, (0.36, 0.05, 0.04), seed=0.6),
        tongue(0.4, 1.3, 0.22, mid, (0.02, -0.18, 0.02), seed=0.3), tongue(0.27, 0.78, -0.16, core, (0, -0.4, 0.03), seed=0.5),
        ball(0.05, mid, at=(-0.5, -0.1, 1.42)), ball(0.032, core, at=(0.56, -0.1, 1.3)), ball(0.026, mid, at=(0.42, -0.1, 1.62)),
    ])


def coeur():
    def fn(u, v):
        a, b = u * TAU, (v - 0.5) * math.pi
        x = 16 * math.sin(a) ** 3
        z = 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)
        k = math.cos(b) ** 0.75 if math.cos(b) > 0 else 0
        return (x * k / 17, math.sin(b) * 0.36, (z + 2.5) * k / 17)
    red = mat('#D5283A', 0.22, 0.9, soft=0.2)
    heart = modifier(surface(fn, 160, 48, red, close_u=True), 'REMESH', mode='VOXEL', voxel_size=0.022, use_smooth_shade=True)
    return group([modifier(heart, 'SMOOTH', factor=0.5, iterations=45)], at=(0, 0, 1.06), turn=(0.05, 0, -0.38), size=0.92)


def casque():
    timber = wood('#6B3A1C')
    return group([
        imported('casque', at=(0, 0, 0.72), size=0.66),
        ball(0.66, mat('#17151B', 0.45, 0.35), squash=(1.05, 0.94, 0.94), power=2.25, at=(0, 0, 0.72)), cylinder(0.3, 0.12, timber, at=(0, 0, 0.17)),
        box(1.0, 0.8, 0.09, lacquer('#1D1A20'), 0.025, at=(0, 0, 0.09)), *[box(0.12, 0.7, 0.07, gold(), 0.02, at=(s * 0.38, 0, 0.03)) for s in (-1, 1)],
    ], turn=(0, 0, -0.35), size=1.02)


def daruma():
    return imported('daruma', at=(0, 0, 0.98), turn=(0, 0, -0.18), size=1.28)


def cerisier():
    bark = mat('#5B3A2A', 0.8, grain='noise', scale=2.5, strength=0.9, vary=0.3)
    parts = [
        tube([(-1, 0, 0.3), (-0.55, 0, 0.62), (-0.05, 0, 0.82), (0.4, 0, 1.24), (0.86, 0, 1.78)], 0.066, bark, taper=lambda t: 1.15 - 0.85 * t),
        tube([(-0.05, 0, 0.82), (-0.2, -0.03, 1.2), (-0.42, -0.05, 1.56)], 0.038, bark, taper=lambda t: 1 - 0.65 * t),
        tube([(0.2, 0, 1.04), (0.52, -0.03, 1.0), (0.84, -0.05, 0.86)], 0.032, bark, taper=lambda t: 1 - 0.6 * t),
    ]
    face = lambda x, z, s, tx=0.0, tz=0.0, c=PINK: blossom(s, c, at=(x, -0.1, z), turn=(math.pi / 2 + tx, tz, 0.0))
    parts += [
        face(-0.42, 1.5, 0.86, 0.1, 0.2), face(0.36, 1.2, 1.0, -0.05, -0.15, '#F9B7CB'), face(-0.36, 0.66, 0.94, 0.05, 0.1, '#FBC8D7'),
        face(0.84, 0.88, 0.8, 0.15, -0.2), face(0.82, 1.72, 0.62, 0.1, 0.25, '#FBC8D7'), face(0.02, 1.02, 0.55, 0.2, 0.3),
    ]
    bud = mat('#E0668B', 0.5, soft=0.3)
    parts += [ball(0.07, bud, squash=(0.8, 0.8, 1.2), at=(x, -0.04, z)) for x, z in ((-0.1, 1.42), (0.62, 1.5), (0.56, 1.02), (-0.78, 0.52))]
    for x, z, a, b in ((-0.72, 0.18, 0.4, 0.2), (0.12, 0.3, -0.5, 0.6), (0.62, 0.42, 0.9, -0.3), (0.36, 0.08, 0.1, 0.4)):
        parts.append(modifier(surface(lambda u, v: ((u - 0.5) * 0.2 * math.sin(math.pi * (v * 0.75 + 0.15)), 0.08 * (2 * u - 1) ** 2, 0.2 * v), 10, 10, mat(PINK, 0.55, soft=0.35), at=(x, -0.25, z), turn=(a, b, a)), 'SOLIDIFY', thickness=0.012))
    return group(parts, at=(0.02, 0, 0.02))


def fuji():
    from mathutils import noise

    def fn(u, v):
        a = u * TAU
        r = 0.17 + 0.95 * v
        rough = noise.fractal(Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, v * 1.6)), 0.9, 2.1, 5)
        gully = 0.035 * math.sin(a * 13 + 2 * rough) * math.sin(math.pi * min(1, v * 1.2))
        return (math.cos(a) * r, math.sin(a) * r * 0.7, 1.12 * (1 - v) ** 1.7 + (rough * 0.05 + gully) * min(1, v * 3) * (1 - v) ** 0.3)
    o = surface(fn, 260, 110, mat('#4B62A6', 0.8, grain='noise', scale=1.2, strength=0.5, vary=0.25), close_u=True)
    snow = mat('#FFFFFF', 0.7, soft=0.2)
    o.data.materials.append(snow)
    for f in o.data.polygons:
        c = f.center
        a = math.atan2(c.y, c.x)
        if c.z > 0.56 + 0.1 * math.sin(a * 13) + 0.06 * math.sin(a * 5 + 1):
            f.material_index = 1
    cloud = bpy.data.metaballs.new('nuage')
    cloud.resolution = cloud.render_resolution = 0.025
    cloud.threshold = 0.3
    for x, z, r in ((-0.98, 0.3, 0.2), (-0.78, 0.36, 0.28), (-0.56, 0.31, 0.22), (0.52, 0.18, 0.2), (0.72, 0.24, 0.27), (0.95, 0.2, 0.21)):
        e = cloud.elements.new()
        e.co, e.radius = (x, -0.72, z), r
    return group([
        o, cylinder(0.17, 0.02, snow, at=(0, 0, 1.1), size=(1, 0.7, 1)),
        ball(0.62, mat('#D9301F', 0.45, 0.3, glow=0.25), squash=(1, 0.25, 1), at=(0.12, 0.9, 1.28)), link(cloud, mat('#FFFFFF', 0.8, soft=0.3), smooth=False),
    ], size=0.93)


def tatamis():
    parts = []
    for i, (color, a) in enumerate((('#2F7D4F', 0.0), ('#C23A2C', 0.09), ('#2F7D4F', -0.05))):
        vinyl = mat(color, 0.6, grain='straw', strength=0.55, scale=0.9)
        parts.append(group([
            box(1.72, 1.12, 0.17, mat('#23252B', 0.8), 0.02, at=(0, 0, 0.095)), box(1.74, 1.14, 0.08, vinyl, 0.028, at=(0, 0, 0.19)),
        ], at=(0, 0, i * 0.245), turn=(0, 0, a)))
    belt = coil('#1B1A20', r=0.27, h=0.2, turns=5, tail=0.4, at=(0.12, -0.05, 0.84), turn=(0, 0, 0.4))
    return group([parts, belt], at=(0, 0, 0.1), turn=(0, 0, -0.55), size=1.02)


def drapeaux():
    def one(color, s):
        def fn(u, v):
            return (u * 0.78, 0.06 * math.sin(u * 6.5 + v) * u, v * 0.62 - 0.05 * u)
        return group([
            modifier(surface(fn, 40, 20, cloth(color), at=(0.03, 0, 0.95)), 'SOLIDIFY', thickness=0.016), cylinder(0.03, 1.75, wood('#C08A4E'), at=(0, 0, 0.82)),
            ball(0.05, gold(), at=(0, 0, 1.72)), cylinder(0.042, 0.34, cloth('#1B1A20'), at=(0, 0, 0.16)),
        ], at=(-s * 0.42, s * 0.05, 0.12), turn=(0, s * 0.5, 0), size=1)
    white, blue = one(WHITE, 1), one('#2457B8', -1)
    blue.scale.x = -1
    return group([white, blue], size=1.0)


def zori():
    straw = mat('#D8B878', 0.8, grain='straw', strength=0.9, scale=1.3, vary=0.18)
    parts = []
    for s in (-1, 1):
        def sole(z, h, k):
            line = [(math.cos(a) * 0.33 * k * (1 + 0.1 * math.sin(a)), math.sin(a) * 0.74 * k) for a in [i / 64 * TAU for i in range(64)]]
            n = len(line)
            v = [(x, y, z) for x, y in line] + [(x, y, z + h) for x, y in line]
            return [v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]]
        strap = [mat('#A81E1B', 0.6, grain='weave', strength=0.5)] * 2
        parts.append(group([
            bevel(raw(*sole(0, 0.09, 1), mat('#2A2320', 0.8), smooth=False), 0.02), bevel(raw(*sole(0.09, 0.09, 1.0), mat('#F0E6CF', 0.8), smooth=False), 0.03), bevel(raw(*sole(0.17, 0.05, 0.965), straw, smooth=False), 0.022),
            *[tube([(0, 0.4, 0.2), (t * 0.05, 0.36, 0.31), (t * 0.17, 0.12, 0.37), (t * 0.28, -0.2, 0.29), (t * 0.3, -0.34, 0.19)], 0.042, strap[0]) for t in (-1, 1)],
            ball(0.045, strap[0], at=(0, 0.38, 0.27)),
        ], at=(s * 0.4, s * 0.06, 0), turn=(0, 0, -s * 0.09)))
    return group(parts, at=(0, 0, 0.1), turn=(0, 0, 0.45), size=1.18)


def savon():
    bubble = mat('#DDF3FF', 0.02, 0.6, glass=0.93)
    soap = mat('#79C7A8', 0.32, 0.35, soft=0.4)
    parts = [
        box(1.35, 0.9, 0.09, wood('#C9975A'), 0.03, at=(0, 0, 0.13)), *[box(0.09, 0.8, 0.09, wood('#A8743C'), 0.02, at=(x, 0, 0.045)) for x in (-0.5, 0.5)],
        ball(0.5, soap, squash=(1.04, 0.66, 0.36), power=4, at=(0, 0, 0.36)), text('柔道', 0.24, mat('#5FAE8F', 0.4), YUJI, depth=0.006, at=(0, 0, 0.545)),
    ]
    random.seed(3)
    for x, y, z, r in ((-0.38, -0.2, 0.66, 0.15), (-0.12, -0.05, 0.84, 0.21), (0.3, -0.05, 0.78, 0.17), (0.12, -0.25, 0.64, 0.1), (0.46, -0.3, 0.36, 0.1), (-0.52, -0.28, 0.3, 0.12), (-0.36, 0, 1.2, 0.12), (0.22, 0, 1.25, 0.16), (0.52, 0, 1.08, 0.08), (-0.05, 0, 1.55, 0.09), (0.42, 0, 1.6, 0.06)):
        parts.append(ball(r, bubble, at=(x, y, z)))
    return group(parts, turn=(0, 0, -0.35), size=1.1)


def galets():
    from mathutils import noise
    parts = []
    z = 0
    for i, (r, h, color, dx) in enumerate(((0.66, 0.2, '#5F6672', 0), (0.5, 0.17, '#9AA1AC', 0.05), (0.38, 0.14, '#6E7582', -0.04), (0.26, 0.11, '#C3C8D0', 0.03), (0.16, 0.08, '#8A6E5E', -0.01))):
        z += h
        bumpy = lambda x, y, k, i=i: 1 + 0.07 * noise.noise(Vector((x * 1.3 + i * 3, y * 1.3, k * 1.3)))
        parts.append(ball(1, mat(color, 0.55, 0.12, grain='noise', scale=2.2, strength=0.18, vary=0.3), squash=(r, r * 0.84, h), power=2.25, swell=bumpy, at=(dx, 0, 0.12 + z), turn=(0, (0, 0.05, -0.06, 0.05, 0)[i], i)))
        z += h * 0.9
    sand = mat('#E9DCC0', 0.95, grain='noise', scale=9, strength=0.35)
    parts.append(bevel(surface(lambda u, v: (math.cos(u * TAU) * v, math.sin(u * TAU) * v, 0.1 * (1 - max(0, (v - 0.93) / 0.07) ** 2) + 0.016 * math.sin(v * 62) * (0.5 < v < 0.95)), 128, 130, sand, close_u=True), 0.001))
    parts += [blossom(0.62, at=(0.56, -0.6, 0.15), turn=(0.35, 0.1, 0.4))]
    return group(parts, size=0.98)


def chrono():
    rim, face, ink = gold('#E2A93A'), mat('#FBF8F0', 0.4), mat(INK, 0.4)
    parts = [
        lathe([(0, -0.12), (0.66, -0.12), (0.76, -0.07), (0.78, 0), (0.76, 0.07), (0.7, 0.12), (0.66, 0.12), (0.64, 0.08), (0, 0.08)], rim, 128), cylinder(0.645, 0.01, face, edge=0.001, at=(0, 0, 0.085)),
        ball(0.66, mat('#FFFFFF', 0.02, glass=1.0), squash=(1, 1, 0.1), at=(0, 0, 0.11)),
    ]
    for i in range(60):
        a = i / 60 * TAU
        long = i % 5 == 0
        parts.append(box(0.022 if long else 0.009, 0.085 if long else 0.045, 0.006, ink, 0.002, at=(math.sin(a) * (0.565 if long else 0.585), math.cos(a) * (0.565 if long else 0.585), 0.094), turn=(0, 0, -a)))
    for n, a in (('60', 0), ('15', 0.25), ('30', 0.5), ('45', 0.75)):
        parts.append(text(n, 0.17, ink, NUNITO, depth=0.002, at=(math.sin(a * TAU) * 0.42, math.cos(a * TAU) * 0.42, 0.094)))
    wedge = [(0, 0)] + [(math.sin(a) * 0.33, math.cos(a) * 0.33) for a in [i / 30 * TAU / 3 for i in range(31)]]
    parts.append(raw([(x, y, 0.093) for x, y in wedge], [tuple(range(len(wedge)))], mat('#F6C9BE', 0.6), smooth=False))
    red = lacquer('#CE2B20')
    parts += [box(0.03, 0.6, 0.012, red, 0.005, at=(math.sin(TAU / 3) * 0.2, math.cos(TAU / 3) * 0.2, 0.112), turn=(0, 0, -TAU / 3)), cylinder(0.05, 0.03, red, at=(0, 0, 0.115))]
    parts += [cylinder(0.075, 0.18, rim, at=(0, 0.85, 0), turn=(math.pi / 2, 0, 0)), cylinder(0.13, 0.12, rim, at=(0, 0.98, 0), turn=(math.pi / 2, 0, 0)), ring(0.15, 0.022, rim, at=(0, 1.02, 0))]
    parts += [group([cylinder(0.045, 0.14, rim, at=(0, 0.84, 0), turn=(math.pi / 2, 0, 0)), cylinder(0.075, 0.07, rim, at=(0, 0.93, 0), turn=(math.pi / 2, 0, 0))], turn=(0, 0, -0.7))]
    return group([group(parts, turn=(math.pi / 2 - 0.12, 0, 0))], at=(0, 0, 0.86), turn=(0, 0, -0.35), size=0.98)


def carton():
    return group([
        box(0.96, 0.05, 1.36, mat('#CB2219', 0.32, 0.5), 0.022), box(0.82, 0.054, 1.22, mat('#F8EDE6', 0.5), 0.01), box(0.79, 0.058, 1.19, mat('#CB2219', 0.4, 0.3), 0.01),
        text('反', 0.52, mat('#FFFFFF', 0.4), YUJI, at=(0, -0.031, 0.27), turn=(math.pi / 2, 0, 0)), text('則', 0.52, mat('#FFFFFF', 0.4), YUJI, at=(0, -0.031, -0.27), turn=(math.pi / 2, 0, 0)),
    ], at=(0, 0, 1), turn=(-0.05, 0.16, -0.4), size=1.1)


def interdit():
    white, red = mat('#F7F5F0', 0.3, 0.6), mat('#C9241C', 0.25, 0.8)
    bar = box(1.2, 0.16, 0.05, red, 0.02, at=(0, 0, 0.075), turn=(0, 0, -math.pi / 4))
    return group([group([
        lathe([(0, -0.06), (0.8, -0.06), (0.83, -0.03), (0.83, 0.03), (0.8, 0.06), (0, 0.06)], white, 128),
        lathe([(0.6, 0.055), (0.605, 0.085), (0.63, 0.1), (0.76, 0.1), (0.785, 0.085), (0.79, 0.055)], red, 128), bar,
        *[cylinder(0.028, 0.02, gold('#B9BDC5'), at=(math.cos(a) * 0.695, math.sin(a) * 0.695, 0.105)) for a in (TAU / 4, -TAU / 4)],
    ], turn=(math.pi / 2, 0, 0))], at=(0, 0, 1.0), turn=(0, 0, -0.4), size=1.04)


def belt(left, right=None):
    """Ceinture nouée, vue de face. `right` : autre moitié ; rouge et blanche, elle est en damier."""
    checker = left == 'red' and right == 'white'
    a, b = cloth(BELTS[left]), cloth(BELTS[right or left])

    def band(points, w, material):
        line = spline(points, steps=10)
        n = len(line) - 1

        def fn(u, v):
            i = round(u * n)
            d = line[min(i + 1, n)] - line[max(i - 1, 0)]
            side = Vector((-d.z, 0, d.x)).normalized() * (v - 0.5) * w
            return tuple(line[i] + side)
        o = modifier(surface(fn, n, 6, material), 'SOLIDIFY', thickness=0.045, offset=0)
        if checker:
            o.data.materials.append(b if material is a else a)
            for f in o.data.polygons:
                f.material_index = int(f.center.length / 0.24) % 2
        for k in () if checker else (-0.32, 0, 0.32):
            tube([Vector(fn(i / 30, k + 0.5)) + Vector((0, -0.026, 0)) for i in range(31)], 0.0045, material, smooth=0)
        return o if checker else bevel(o, 0.01, 2)
    band([(-1.02, 0.14, 0.02), (-0.6, 0.03, 0.0), (-0.1, -0.03, 0.02)], 0.25, a)
    band([(1.02, 0.14, 0.02), (0.6, 0.03, 0.0), (0.1, -0.03, 0.02)], 0.25, b)
    band([(-0.04, -0.09, -0.02), (-0.18, -0.13, -0.24), (-0.4, -0.12, -0.6)], 0.22, a)
    band([(0.04, -0.09, -0.02), (0.2, -0.13, -0.24), (0.38, -0.12, -0.62)], 0.22, b)
    ball(0.17, a, squash=(1, 0.75, 0.95), power=3, at=(0, -0.09, 0.01), turn=(0, 0.25, 0))
    group([o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and o.parent is None], at=(0, 0, 1.3))


BELTS = {'white': '#F1EEE6', 'yellow': '#F2C022', 'orange': '#EC7417', 'green': '#1F8F56', 'blue': '#2C62D6', 'brown': '#6E3E20', 'black': '#1B1A20', 'red': '#CF2A20'}
BELT_PAIRS = [*((c,) for c in BELTS), ('red', 'white'), ('white', 'yellow'), ('yellow', 'orange'), ('orange', 'green')]


def pose(name):
    return lambda: imported(name, size=0.74)


# ── Rendu ─────────────────────────────────────
ART = {
    'dojo': dojo, 'pagode': pagode, 'pinceau': pinceau, 'rouleau': rouleau, 'neige': neige, 'medaille': medaille, 'coupe': coupe, 'podium': podium,
    'globe': globe, 'france': france, 'judogi': judogi, 'torii': torii, 'ceintures': ceintures, 'flamme': flamme, 'coeur': coeur, 'casque': casque,
    'daruma': daruma, 'cerisier': cerisier, 'fuji': fuji, 'tatamis': tatamis, 'drapeaux': drapeaux, 'zori': zori, 'savon': savon, 'galets': galets,
    'chrono-or': chrono, 'carton': carton, 'interdit': interdit,
    **{'-'.join(('ceinture', *pair)): (lambda pair=pair: belt(*pair)) for pair in BELT_PAIRS},
    **{name: pose(name) for name in ('salut', 'ippon', 'waza-ari', 'yuko', 'osaekomi', 'shido')},
}
# Objets vus de plus haut, et objets en l'air, sans ombre au sol
HIGH = {'pinceau': 38, 'judogi': 34, 'ceintures': 34, 'zori': 40, 'tatamis': 26, 'savon': 20, 'galets': 20}
FLOATING = {'coeur', 'neige', 'cerisier', 'medaille', 'interdit', 'chrono-or', 'carton', 'drapeaux'}


def studio():
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples, scene.cycles.use_denoising = 96, True
    scene.render.resolution_x = scene.render.resolution_y = SIZE
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.world = bpy.data.worlds.new('w')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.82, 0.88, 1, 1)
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5
    for at, size, power, color in (((-2.2, -2.6, 5.4), 3.4, 340, (1, 0.94, 0.85)), ((4, -3, 2.4), 3, 80, (0.85, 0.92, 1)), ((1.6, 3, 4.6), 2.4, 200, (1, 0.97, 0.95))):
        light = bpy.data.lights.new('l', 'AREA')
        light.size, light.energy, light.color = size, power, color
        o = bpy.data.objects.new('l', light)
        scene.collection.objects.link(o)
        o.location = at
        o.rotation_euler = (Vector((0, 0, 0.9)) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()


def camera(high, objects):
    """Cadre l'objet entier, au plus près."""
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    graph = bpy.context.evaluated_depsgraph_get()
    points = []
    for o in objects:
        if o.type in ('MESH', 'CURVE', 'FONT', 'META'):
            e = o.evaluated_get(graph)
            shape = e.to_mesh()
            points += [e.matrix_world @ v.co for v in shape.vertices]
            e.to_mesh_clear()
    data = bpy.data.cameras.new('c')
    data.lens = 85
    o = bpy.data.objects.new('c', data)
    scene.collection.objects.link(o)
    scene.camera = o
    a = math.radians(high)
    look = Vector((0, -math.cos(a), math.sin(a)))
    o.rotation_euler = (-look).to_track_quat('-Z', 'Y').to_euler()
    turn = o.rotation_euler.to_matrix().inverted()
    local = [turn @ p for p in points]
    lo, hi = (Vector(f(p[k] for p in local) for k in range(3)) for f in (min, max))
    mid = (lo + hi) / 2
    span = max(hi.x - lo.x, hi.y - lo.y)
    distance = span / 2 / math.tan(data.angle / 2) * 1.12 + (hi.z - lo.z) / 2
    o.location = turn.inverted() @ (mid + Vector((0, 0, distance)))


def render(name):
    CACHE.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    studio()
    random.seed(7)
    before = set(bpy.data.objects)
    ART[name]()
    made = [o for o in bpy.data.objects if o not in before]
    camera(HIGH.get(name, 9), made)
    small = name.startswith('ceinture-')
    if name not in FLOATING and not small:
        ground = raw([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [(0, 1, 2, 3)], mat('#FFFFFF', 0.9), smooth=False)
        ground.is_shadow_catcher = True
    shot = GLB / f'{name}.png'
    bpy.context.scene.render.filepath = str(shot)
    bpy.ops.render.render(write_still=True)
    # L'ombre s'efface avant le bord de l'image.
    image = Image.open(shot)
    fade = Image.new('L', image.size, 0)
    ImageDraw.Draw(fade).rounded_rectangle([14, 14, SIZE - 15, SIZE - 15], 90, fill=255)
    fade = fade.filter(ImageFilter.GaussianBlur(9))
    image.putalpha(ImageChops.multiply(image.getchannel('A'), fade))
    if small:
        image = Image.open(shot).crop((0, 100, SIZE, 380)).resize((192, 112), Image.LANCZOS)
    image.save((BELT_OUT if small else OUT) / f'{name}.webp', quality=80, method=6)


for folder in (OUT, BELT_OUT):
    folder.mkdir(parents=True, exist_ok=True)
for name in sys.argv[2:] or ART:
    render(name)
