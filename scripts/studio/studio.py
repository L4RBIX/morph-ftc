"""A photo studio for robots: Cycles on the GPU, large soft sources, transparent background with a caught shadow.

Imported by assemble.py (previews) and shoot.py (finals). One unit is one metre, +x is the front of the robot, +z is up.
"""
import math, os, pathlib, time

import bpy
from mathutils import Vector

# Cycles fills an M2 with 8 million light paths, 6 GB of them. This many render just as fast and leave the Mac usable.
os.environ.setdefault("CYCLES_CONCURRENT_STATES_MAX", "1500000")


def engine(width, height, samples, noise=0.02, keep=False):
    """keep holds the scene and the denoiser on the GPU between frames. Good for films. A large still would stack one on
    top of the other: 14 GB for a single photograph on a 16 GB machine, against 6.5 GB without."""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for d in prefs.devices:
        d.use = d.type == "METAL"
    c = sc.cycles
    c.device, c.samples = "GPU", samples
    c.use_adaptive_sampling, c.adaptive_threshold = True, noise
    c.use_denoising, c.denoiser, c.denoising_use_gpu = True, "OPENIMAGEDENOISE", keep
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 6, 3, 4, 4
    c.sample_clamp_indirect = 6
    c.caustics_reflective = c.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = width, height, 100
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "8"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.use_persistent_data = keep


def aim(o, to):
    o.rotation_euler = (Vector(to) - o.location).to_track_quat("-Z", "Y").to_euler()


def softbox(at, to, size, watts, colour=(1, 1, 1), spread=180):
    d = bpy.data.lights.new("softbox", "AREA")
    d.shape, d.size, d.size_y, d.energy, d.color, d.spread = "RECTANGLE", size[0], size[1], watts, colour, math.radians(spread)
    o = bpy.data.objects.new("softbox", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = at
    aim(o, to)
    return o


def ambient(strength, colour=(1, 1, 1)):
    w = bpy.data.worlds.new("studio")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value, bg.inputs[1].default_value = (*colour, 1), strength


def floor(z=0.0):
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, z))
    o = bpy.context.object
    o.name, o.is_shadow_catcher = "floor", True
    return o


def rig(tone="dark", centre=(0, 0, 0.16)):
    """Black robots need big graded reflections, not brightness: one overhead bank, one long side bank, two rims."""
    warm, cool = (1, 0.95, 0.87), (0.9, 0.95, 1)
    k = 1.0 if tone == "dark" else 1.25
    softbox((-0.15, 0.1, 1.25), centre, (1.5, 1.1), 26 * k)
    softbox((0.9, -1.25, 0.75), centre, (1.3, 0.7), 20 * k, warm)
    softbox((1.35, 0.9, 0.55), centre, (0.5, 1.1), 9 * k, cool)
    softbox((-1.25, -0.75, 0.62), centre, (0.16, 1.3), 13 * k, cool, 120)
    softbox((-0.9, 1.25, 0.8), centre, (1.4, 0.14), 16 * k, warm, 120)
    ambient(0.10 if tone == "dark" else 0.55)


def camera(at, to, lens=70, shift=(0, 0)):
    d = bpy.data.cameras.new("camera")
    d.lens, d.sensor_width, d.clip_start, d.clip_end = lens, 36, 0.01, 50
    d.shift_x, d.shift_y = shift
    o = bpy.data.objects.new("camera", d)
    bpy.context.scene.collection.objects.link(o)
    o.location = at
    aim(o, to)
    bpy.context.scene.camera = o
    return o


def orbit(azimuth, elevation, distance, centre):
    """Azimuth 0 looks at the front, 90 at the robot's left side, 180 at the back."""
    a, e = math.radians(azimuth), math.radians(elevation)
    return (centre[0] + distance * math.cos(e) * math.cos(a), centre[1] + distance * math.cos(e) * math.sin(a), centre[2] + distance * math.sin(e))


def bounds():
    pts = [o.matrix_world @ Vector(c) for o in bpy.data.objects if o.type == "MESH" and o.name != "floor" and not o.hide_render for c in o.bound_box]
    return Vector(min(p[i] for p in pts) for i in range(3)), Vector(max(p[i] for p in pts) for i in range(3))


def shoot(path):
    t = time.time()
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print("SHOT", path.name, round(time.time() - t, 1), "s", flush=True)


def preview(folder, size=(760, 570)):
    engine(*size, 24, 0.06)
    bpy.context.scene.render.film_transparent = False
    lo, hi = bounds()
    mid = (lo + hi) / 2
    reach = (hi - lo).length
    rig("light", tuple(mid))
    ambient(0.8, (0.86, 0.85, 0.83))
    floor(lo.z).is_shadow_catcher = False
    for name, az, el in (("front", 35, 20), ("back", 215, 24), ("side", 90, 4), ("top", 0.01, 89)):
        camera(orbit(az, el, reach * 2.6, mid), mid, 72)
        shoot(folder / f"{name}.png")
