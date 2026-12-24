import bpy
import math
import os

# Clear default scene
bpy.ops.wm.read_factory_settings(use_empty=True)

def make_mat(name, color, metallic=0.4, roughness=0.35, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat

mat_shield = make_mat("Sunshield", (0.16, 0.24, 0.38), metallic=0.65, roughness=0.32)
mat_solar = make_mat("SolarPanel", (0.06, 0.15, 0.34), metallic=0.75, roughness=0.22, emission=(0.05, 0.22, 0.45), emission_strength=0.35)
mat_gold = make_mat("GoldFoil", (0.85, 0.65, 0.20), metallic=0.88, roughness=0.28)
mat_body = make_mat("PayloadBody", (0.78, 0.84, 0.92), metallic=0.55, roughness=0.35)
mat_lens = make_mat("OpticLens", (0.20, 0.85, 1.0), metallic=0.2, roughness=0.1, emission=(0.2, 0.9, 1.0), emission_strength=2.2)

objs = []

# 1. Deployable octagonal sunshield base (iconic Gaia "hat brim")
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=1.25, depth=0.07, location=(0, 0, 0.035))
shield = bpy.context.active_object
shield.name = "GaiaSunshield"
shield.data.materials.append(mat_shield)
objs.append(shield)

# 2. Inner solar array ring on sunshield
bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.88, depth=0.09, location=(0, 0, 0.05))
solar = bpy.context.active_object
solar.name = "SolarRing"
solar.data.materials.append(mat_solar)
objs.append(solar)

# 3. Central thermal tent (conical/cylindrical payload housing)
bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.62, radius2=0.46, depth=0.56, location=(0, 0, 0.36))
tent = bpy.context.active_object
tent.name = "PayloadTent"
tent.data.materials.append(mat_body)
objs.append(tent)

# 4. Gold thermal ring collar
bpy.ops.mesh.primitive_torus_add(major_radius=0.58, minor_radius=0.05, location=(0, 0, 0.12))
collar = bpy.context.active_object
collar.name = "ThermalCollar"
collar.data.materials.append(mat_gold)
objs.append(collar)

# 5. Dual astrometry telescope apertures (106.5 degrees apart like real Gaia!)
for i, angle_deg in enumerate([0, 106.5]):
    rad = math.radians(angle_deg)
    x = math.cos(rad) * 0.48
    y = math.sin(rad) * 0.48
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.14, depth=0.28, location=(x, y, 0.42))
    tube = bpy.context.active_object
    tube.name = f"TelescopeAperture_{i}"
    tube.rotation_euler = (0, math.pi / 2, rad)
    tube.data.materials.append(mat_gold)
    objs.append(tube)

    lx = math.cos(rad) * 0.62
    ly = math.sin(rad) * 0.62
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.11, depth=0.04, location=(lx, ly, 0.42))
    lens = bpy.context.active_object
    lens.name = f"OpticLens_{i}"
    lens.rotation_euler = (0, math.pi / 2, rad)
    lens.data.materials.append(mat_lens)
    objs.append(lens)

# 6. Top communications dome & beacon
bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.22, location=(0, 0, 0.68))
dome = bpy.context.active_object
dome.name = "CommDome"
dome.data.materials.append(mat_gold)
objs.append(dome)

# Apply transforms and add UV unwrap to all objects
for obj in objs:
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=66.0)
    bpy.ops.object.mode_set(mode='OBJECT')

out_path = "/workspace/assets/models/gaia_probe.glb"
os.makedirs(os.path.dirname(out_path), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=out_path,
    export_format='GLB',
    export_lights=False,
    export_materials='EXPORT',
    export_texcoords=True,
    export_normals=True,
)
print("Exported:", out_path)
