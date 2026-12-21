"""Gera modelos PBR em GLB (celular e moeda) via Blender bpy, sem interface."""
import os
import bpy

OUT = os.path.join(os.path.dirname(__file__))


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def pbr(name, color, metallic=0.0, roughness=0.5, emission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return m


def beveled_box(name, size, bevel, segments=6):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    mod = o.modifiers.new("bevel", "BEVEL")
    mod.width = bevel
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()
    return o


def cylinder(name, radius, depth, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=loc, rotation=rot, vertices=48)
    o = bpy.context.active_object
    o.name = name
    bpy.ops.object.shade_smooth()
    return o


def assign(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)


def export(name):
    path = os.path.join(OUT, f"{name}.glb")
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=False)
    print("exported", path)


def make_phone():
    reset()
    # Medidas aproximadas de um smartphone em metros
    W, H, D = 0.074, 0.156, 0.0082
    alu = pbr("aluminio", (0.78, 0.78, 0.8), metallic=1.0, roughness=0.28)
    glass = pbr("vidro", (0.06, 0.06, 0.07), metallic=0.0, roughness=0.04)
    screen = pbr("tela", (0.01, 0.01, 0.012), metallic=0.0, roughness=0.12)
    lens = pbr("lente", (0.02, 0.02, 0.025), metallic=0.3, roughness=0.08)

    body = beveled_box("corpo", (W, H, D), bevel=0.0045)
    assign(body, alu)

    # Vidro frontal e tela, levemente acima do corpo
    front = beveled_box("vidro_frontal", (W * 0.97, H * 0.975, 0.0006), bevel=0.0035)
    front.location = (0, 0, D / 2 + 0.0002)
    assign(front, glass)

    scr = beveled_box("tela", (W * 0.9, H * 0.92, 0.0004), bevel=0.0018)
    scr.location = (0, 0, D / 2 + 0.0006)
    assign(scr, screen)

    # Módulo de câmeras no canto superior traseiro
    bump = beveled_box("modulo_camera", (0.030, 0.030, 0.0012), bevel=0.0035)
    bump.location = (-W * 0.2, H * 0.36, -D / 2 - 0.0006)
    assign(bump, glass)
    for i, (dx, dy) in enumerate([(-0.007, 0.007), (0.007, 0.007), (-0.007, -0.007)]):
        c = cylinder(f"lente_{i}", 0.0048, 0.0018, (bump.location.x + dx, bump.location.y + dy, bump.location.z - 0.0008), rot=(1.5708, 0, 0))
        assign(c, lens)

    # Botões laterais
    btn = beveled_box("botao_lateral", (0.0022, 0.022, 0.0028), bevel=0.0008)
    btn.location = (W / 2 + 0.0006, H * 0.12, 0)
    assign(btn, alu)

    export("phone")


def make_coin():
    reset()
    silver = pbr("prata", (0.85, 0.85, 0.86), metallic=1.0, roughness=0.22)
    rim = pbr("aro", (0.9, 0.9, 0.92), metallic=1.0, roughness=0.16)

    R, T = 0.0125, 0.0022
    coin = cylinder("moeda", R, T, (0, 0, 0))
    assign(coin, silver)
    mod = coin.modifiers.new("bevel", "BEVEL")
    mod.width = 0.00045
    mod.segments = 3
    bpy.context.view_layer.objects.active = coin
    bpy.ops.object.modifier_apply(modifier=mod.name)

    # Aro gravado em relevo nas duas faces
    for z in (T / 2 + 0.00015, -T / 2 - 0.00015):
        bpy.ops.mesh.primitive_torus_add(major_radius=R * 0.86, minor_radius=0.00055, location=(0, 0, z), major_segments=96, minor_segments=12)
        t = bpy.context.active_object
        t.name = f"aro_{z:+.3f}"
        assign(t, rim)
        bpy.ops.object.shade_smooth()

    export("coin")


if __name__ == "__main__":
    make_phone()
    make_coin()
