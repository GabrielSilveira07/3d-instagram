"""Celular v2 (Blender bpy, sem interface): cantos contínuos, moldura de titânio, vidro traseiro fosco,
módulo de câmeras elevado com 3 lentes em camadas (anel, vidro, elemento interno), flash, botões e ilha na tela.
Medidas em metros (proporção de um smartphone de 6,1")."""
import os
import bpy  # noqa: E402  (bpy antes de bmesh)
import bmesh

OUT = os.path.dirname(os.path.abspath(__file__))


def mat(name, color, metallic=0.0, roughness=0.5, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    return m


def rounded_slab(name, w, h, d, corner, edge, corner_segments=16, edge_segments=4):
    """Caixa com cantos de planta arredondados (bevel por peso nas arestas verticais) e borda suave."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.name = name
    o.scale = (w, h, d)
    bpy.ops.object.transform_apply(scale=True)
    me = o.data
    bm = bmesh.new()
    bm.from_mesh(me)
    layer = bm.edges.layers.float.get("bevel_weight_edge") or bm.edges.layers.float.new("bevel_weight_edge")
    for e in bm.edges:
        v0, v1 = e.verts
        vertical = abs(v0.co.x - v1.co.x) < 1e-6 and abs(v0.co.y - v1.co.y) < 1e-6
        e[layer] = 1.0 if vertical else 0.0
    bm.to_mesh(me)
    bm.free()
    m1 = o.modifiers.new("cantos", "BEVEL")
    m1.limit_method = "WEIGHT"
    m1.width = corner
    m1.segments = corner_segments
    m1.profile = 0.7  # canto contínuo (squircle)
    m2 = o.modifiers.new("borda", "BEVEL")
    m2.limit_method = "ANGLE"
    m2.width = edge
    m2.segments = edge_segments
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier="cantos")
    bpy.ops.object.modifier_apply(modifier="borda")
    bpy.ops.object.shade_smooth()
    return o


def cyl(name, r, depth, loc, m, verts=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def assign(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)


bpy.ops.wm.read_factory_settings(use_empty=True)

W, H, D = 0.0716, 0.1476, 0.0083
titanio = mat("titanio", (0.48, 0.48, 0.5), 1.0, 0.32)
traseira = mat("vidro_fosco", (0.16, 0.16, 0.17), 0.0, 0.55)
frente = mat("vidro_frente", (0.01, 0.01, 0.012), 0.0, 0.04, coat=1.0)
tela = mat("tela", (0.02, 0.02, 0.025), 0.0, 0.1)
lente_vidro = mat("lente_vidro", (0.01, 0.01, 0.015), 0.6, 0.05, coat=1.0)
lente_int = mat("lente_interna", (0.05, 0.06, 0.09), 0.9, 0.15)
anel = mat("anel", (0.62, 0.62, 0.64), 1.0, 0.22)
modulo = mat("modulo", (0.2, 0.2, 0.21), 0.0, 0.18, coat=0.6)
flash = mat("flash", (0.9, 0.88, 0.8), 0.0, 0.3)
ilha = mat("ilha", (0.0, 0.0, 0.0), 0.0, 0.3)

corpo = rounded_slab("corpo", W, H, D, corner=0.0105, edge=0.0016)
assign(corpo, titanio)

costas = rounded_slab("costas", W * 0.985, H * 0.99, 0.0006, corner=0.0102, edge=0.00025, edge_segments=2)
costas.location = (0, 0, -D / 2 - 0.0001)
assign(costas, traseira)

vf = rounded_slab("vidro_frontal", W * 0.985, H * 0.99, 0.0006, corner=0.0102, edge=0.00025, edge_segments=2)
vf.location = (0, 0, D / 2 + 0.0001)
assign(vf, frente)

tl = rounded_slab("tela", W * 0.93, H * 0.955, 0.0002, corner=0.0085, edge=0.00005, edge_segments=1)
tl.location = (0, 0, D / 2 + 0.00045)
assign(tl, tela)

il = rounded_slab("ilha", 0.0185, 0.0055, 0.0002, corner=0.00274, edge=0.00005, edge_segments=1)
il.location = (0, H * 0.455, D / 2 + 0.0006)
assign(il, ilha)

# módulo de câmeras
MX, MY = -W / 2 + 0.0185, H / 2 - 0.0185
mod = rounded_slab("modulo_camera", 0.031, 0.031, 0.0014, corner=0.0072, edge=0.0005, edge_segments=3)
mod.location = (MX, MY, -D / 2 - 0.0008)
assign(mod, modulo)
z0 = -D / 2 - 0.0015
for i, (dx, dy) in enumerate([(-0.0068, 0.0068), (-0.0068, -0.0068), (0.0068, 0.0)]):
    x, y = MX + dx, MY + dy
    a = cyl(f"anel_{i}", 0.0060, 0.0022, (x, y, z0 - 0.0008), anel)
    a.rotation_euler = (0, 0, 0)
    v = cyl(f"lente_{i}", 0.0050, 0.0006, (x, y, z0 - 0.0019), lente_vidro)
    e = cyl(f"elemento_{i}", 0.0026, 0.0004, (x, y, z0 - 0.0021), lente_int)
fl = cyl("flash", 0.0019, 0.0004, (MX + 0.0068, MY + 0.0085, z0), flash)
lid = cyl("lidar", 0.0017, 0.0004, (MX + 0.0068, MY - 0.0085, z0), lente_vidro)

# botões
for name, y, hh, side in [("lateral", 0.018, 0.024, 1), ("acao", 0.042, 0.007, -1), ("vol_mais", 0.026, 0.011, -1), ("vol_menos", 0.011, 0.011, -1)]:
    b = rounded_slab(f"botao_{name}", 0.0016, hh, 0.0030, corner=0.0007, edge=0.0002, corner_segments=6, edge_segments=2)
    b.location = (side * (W / 2 + 0.0004), y, 0)
    assign(b, titanio)

bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "phone_v2.glb"), export_format="GLB")
print("ok")
