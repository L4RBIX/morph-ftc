"""parts -> Blender scene, one object per placed CAD part. Geometry is copied, never redrawn.

    Blender -b --factory-startup -P scripts/cad/assemble.py -- <slug> [preview]

Reads cad/work/<slug>/parts.json and, when it exists, cad/robots/<slug>.json (which part belongs to which mechanism).
Saves cad/work/<slug>/model.blend for the renders, and robot.json + meshes.bin for pack.mjs, so the web model and the
photographs come from one and the same assignment. With "preview" it also renders four quick views to cad/work/<slug>/preview/.
"""
import json, math, pathlib, re, sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts/studio"))
from surfaces import surface, kind_of  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
slug = args[0]
work = ROOT / "cad/work" / slug
data = json.loads((work / "parts.json").read_text())
spec_file = ROOT / "cad/robots" / f"{slug}.json"
spec = json.loads(spec_file.read_text()) if spec_file.exists() else {}

AXES = {"+x": (1, 0, 0), "-x": (-1, 0, 0), "+y": (0, 1, 0), "-y": (0, -1, 0), "+z": (0, 0, 1), "-z": (0, 0, -1)}


def frame():
    """CAD millimetres -> metres with +x to the front, +y to the left, +z up, standing on z = 0."""
    f = spec.get("frame", {})
    front, up = np.array(AXES[f.get("front", "+x")], float), np.array(AXES[f.get("up", "+z")], float)
    r = np.stack([front, np.cross(up, front), up])
    lo, hi = np.array(f.get("lo", data["lo"])), np.array(f.get("hi", data["hi"]))
    corners = np.array([[(lo, hi)[i][0], (lo, hi)[j][1], (lo, hi)[k][2]] for i in (0, 1) for j in (0, 1) for k in (0, 1)]) @ r.T
    mid = (corners.min(0) + corners.max(0)) / 2
    m = np.eye(4)
    m[:3, :3] = r * 0.001
    m[:3, 3] = -np.array([mid[0], mid[1], corners.min(0)[2]]) * 0.001
    return m


def hit(rule, i, p):
    i = p.get("occ", i)
    if "i" in rule and not any(a <= i <= b for a, b in rule["i"]):
        return False
    if "piece" in rule and p.get("piece") not in rule["piece"]:
        return False
    if "path" in rule and not re.search(rule["path"], "/".join(p["path"]), re.I):
        return False
    if "box" in rule:
        c = (np.array(p["lo"]) + np.array(p["hi"])) / 2
        if not all(a <= x <= b for x, (a, b) in zip(c, rule["box"])):
            return False
    return True


def finish(i, p):
    """Surface overrides that follow the part itself, whichever mechanism it sits in."""
    return next((r["surface"] for r in spec.get("finish", []) if hit(r, i, p)), None)


def assign(i, p):
    """First matching rule wins. Returns (node, surface override) or None for things that are not robot."""
    for rule in spec.get("rules", []):
        if hit(rule, i, p):
            return None if rule.get("skip") else (rule.get("node", "Chassis"), rule.get("surface") or finish(i, p))
    return "Chassis", finish(i, p)


light = json.loads((work / "light.json").read_text())["parts"]
raw = np.memmap(work / "light.bin", "u1", "r")


def part(key):
    """One unique part from lighten.mjs: vertices (mm), normals, triangles, colour index per triangle."""
    at, verts, tris = (light[str(key)][k] for k in ("at", "verts", "tris"))
    a, b, c = at + verts * 12, at + verts * 24, at + verts * 24 + tris * 12
    f, colour = raw[b:c].view("<u4").reshape(-1, 3), raw[c:c + tris * 4].view("<i4")
    # Tiny parts can end up with triangles that use one corner twice. They have no surface, and Blender crashes on them.
    real = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])
    return {"v": raw[at:a].view("<f4").reshape(-1, 3), "n": raw[a:b].view("<f4").reshape(-1, 3), "f": f[real], "c": colour[real]}


def mesh_of(key, tints, flip):
    d = part(key)
    v, n, f, c = d["v"], d["n"], d["f"], d["c"]
    if flip:
        f = f[:, [0, 2, 1]]
    me = bpy.data.meshes.new(f"{key}")
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.ravel())
    me.loops.add(f.size)
    me.loops.foreach_set("vertex_index", f.astype("i4").ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(len(f), dtype="i4") * 3)
    used = np.unique(c)
    me.polygons.foreach_set("material_index", np.searchsorted(used, c).astype("i4"))
    me.update(calc_edges=True)
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    me.normals_split_custom_set_from_vertices(n.astype(float).tolist())
    for u in used:
        me.materials.append(tints(int(u)))
    return me


def look(m):
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    return {"name": m.name, "kind": m.name.split()[0], "rgb": [round(x, 5) for x in b.inputs["Base Color"].default_value[:3]], "rough": m["rough"]}


def digits():
    """The number-plate digits as ordinary triangles, so the web model carries the same ones as the photographs."""
    dg = bpy.context.evaluated_depsgraph_get()
    for o in [o for o in bpy.data.objects if o.type == "FONT"]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        me.calc_loop_triangles()
        f = np.array([t.loops for t in me.loop_triangles])
        v = np.array([me.vertices[l.vertex_index].co for l in me.loops]) * 1000
        n = np.array([c.vector for c in me.corner_normals])
        yield o, {"v": v, "n": n, "f": f, "c": np.zeros(len(f), int)}


def poses(nodes):
    """A mechanism the team happened to draw half-way through its travel can be put at rest: "pose": [{node, axis, deg, why}].
    Everything the node carries turns with it about the node's own axis. Shapes and sizes stay as drawn. Node -> 4x4 in metres."""
    ways = {"front": (1, 0, 0), "side": (0, 1, 0), "up": (0, 0, 1)}
    made = {}
    for e in spec.get("pose", []):
        at = Matrix.Translation(nodes[e["node"]].location)
        made.setdefault(e["node"], []).append(np.array(at @ Matrix.Rotation(math.radians(e["deg"]), 4, Vector(ways[e["axis"]])) @ at.inverted()))
    out = {}
    for name in nodes:
        turn, n = np.eye(4), name
        while n:
            for m in made.get(n, []):
                turn = m @ turn
            n = spec.get("nodes", {}).get(n, {}).get("parent")
        out[name] = turn
    return out


def dump(placed, nodes, box):
    """What pack.mjs needs: placements in robot metres, and every unique mesh once, in millimetres."""
    index, at, extra = {}, 0, {}
    for o, mesh in digits():
        extra[o.name] = mesh
        placed.append({"key": o.name, "m": [[x / 1000 for x in r[:3]] + [r[3]] for r in o.matrix_world][:3] + [[0, 0, 0, 1]], "node": o.name.split(" ", 1)[1],
                       "name": "number plate digits", "looks": {"0": look(o.data.materials[0])}})
    with open(work / "meshes.bin", "wb") as f:
        for key in sorted({p["key"] for p in placed}):
            d = extra[key] if key in extra else part(key)
            blocks = [d["v"].astype("<f4"), d["n"].astype("<f4"), d["f"].astype("<u4"), d["c"].astype("<i4")]
            index[key] = {"at": at, "verts": len(d["v"]), "tris": len(d["f"])}
            for b in blocks:
                f.write(b.tobytes())
                at += b.nbytes
    info = {n: {**spec.get("nodes", {}).get(n, {"group": "chassis"}), "pivot": [round(x, 6) for x in o.matrix_world.translation]} for n, o in nodes.items()}
    keep = {k: spec[k] for k in ("slug", "name", "team", "explodeLift", "plates", "ball") if k in spec}
    size = (box[1] - box[0]).round(1).tolist()  # of the parts that belong to the robot, in CAD axes
    (work / "robot.json").write_text(json.dumps({**keep, "nodes": info, "meshes": index, "parts": placed, "cad": {"mm": size, "parts": len(data["parts"])}}, ensure_ascii=False))


def number(plate, base, nodes):
    """Team digits for number plates that are blank in the CAD. The plate itself is the CAD part."""
    c = bpy.data.curves.new("digits", "FONT")
    c.body, c.size, c.extrude, c.align_x, c.align_y = plate["text"], plate["size"] * 0.001, 0.0002, "CENTER", "CENTER"
    c.font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Bold.ttf", check_existing=True)
    w = spec["surfaces"]["White"]
    c.materials.append(surface(w["kind"], w["rgb"], w.get("rough")))
    o = bpy.data.objects.new("digits " + plate["parent"], c)
    bpy.context.scene.collection.objects.link(o)
    turn = base[:3, :3] * 1000
    z = turn @ np.array(AXES[plate["face"]], float)
    y = np.array([0, 0, 1.0])
    m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2] = np.cross(y, z), y, z
    m[:3, 3] = (base @ np.array([*plate["at"], 1]))[:3]
    o.parent = nodes[plate["parent"]]
    o.matrix_parent_inverse = nodes[plate["parent"]].matrix_world.inverted()
    o.matrix_world = Matrix(m.tolist())


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    base = frame()
    nodes, cache, seen = {}, {}, {}
    for name, node in {"Chassis": {}, **spec.get("nodes", {})}.items():
        o = bpy.data.objects.new(name, None)
        o.empty_display_size = 0.03
        bpy.context.scene.collection.objects.link(o)
        nodes[name] = o
        if "pivot" in node:
            o.location = Vector((base @ np.array([*node["pivot"], 1]))[:3])
    posed = poses(nodes)
    for name, o in nodes.items():
        o.location = (Matrix(posed[name].tolist()) @ o.location.to_4d()).to_3d()
    bpy.context.view_layer.update()
    for name, node in spec.get("nodes", {}).items():
        if node.get("parent"):
            world = nodes[name].matrix_world.copy()
            nodes[name].parent = nodes[node["parent"]]
            nodes[name].matrix_world = world
    bpy.context.view_layer.update()
    palette = data["palette"]
    placed, lows, highs = [], [], []
    for i, p in enumerate(data["parts"]):
        place = assign(i, p)
        if place is None:
            continue
        node, over = place
        if not hit({"i": spec.get("size", {}).get("without", [])}, i, p):
            lows.append(p["lo"])
            highs.append(p["hi"])
        world = posed[node] @ base @ np.array(p["m"])
        flip = np.linalg.det(world[:3, :3]) < 0
        kind = over or kind_of(p["path"][-1], p["path"])

        def tints(c, kind=kind, tint=p["tint"]):
            rgb = palette[tint] if tint >= 0 and c < 0 else palette[c] if c >= 0 else (0.35, 0.35, 0.35)
            named = spec.get("surfaces", {}).get(kind)
            if named and named.get("bare") and c >= 0:  # only what the CAD leaves uncoloured: lettering keeps its own colour
                return surface(named["kind"], rgb, named.get("rough"))
            return surface(named["kind"], named["rgb"], named.get("rough")) if named else surface(kind, rgb)

        used = np.unique(part(p["key"])["c"]).tolist() if p["key"] not in seen else seen[p["key"]]
        seen[p["key"]] = used
        placed.append({"key": str(p["key"]), "m": np.round(world, 9).tolist(), "node": node, "name": p["path"][-1],
                       "looks": {str(u): look(tints(u)) for u in used}})
        # Part colours usually live on the part; an assembly-level tint only fills parts that carry none.
        sig = (p["key"], flip, kind, p["tint"])
        if sig not in cache:
            cache[sig] = mesh_of(p["key"], tints, False)
        o = bpy.data.objects.new(f"{i:04d} {p['path'][-1][:48]}", cache[sig])
        bpy.context.scene.collection.objects.link(o)
        o.parent = nodes[node]
        o.matrix_parent_inverse = nodes[node].matrix_world.inverted()
        o.matrix_world = Matrix(world.tolist())
        o["occurrence"] = p.get("occ", i)
        o["path"] = "/".join(p["path"])
    for plate in spec.get("plates", []):
        number(plate, base, nodes)
    print("objects", len([o for o in bpy.data.objects if o.type == "MESH"]), "triangles", sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"))
    dump(placed, nodes, (np.min(lows, 0), np.max(highs, 0)))
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(work / "model.blend"), compress=True)


main()
if "preview" in args:
    import studio

    studio.preview(work / "preview")
