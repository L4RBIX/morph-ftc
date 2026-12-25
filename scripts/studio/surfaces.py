"""Materials for the studio renders. Colour always comes from the CAD; only the surface response is decided here."""
import re

import bpy

# How a part is made, read from its catalogue name. Anything unknown is treated as a printed or cut plastic part.
KINDS = [
    ("rubber", r"tire|tyre|compliant|rhino|gecko|vector ?wheel|roller ?tire|gt2 ?belt|\bbelt|o-?ring|grip"),
    ("steel", r"screw|bolt|nut\b|washer|shim|bearing|shaft|rex bore|\bpin\b|spring|_9\d{4}a|hub ?lock|collar|подшипник|jsys|e-?clip"),
    ("metal", r"^\d{4}-\d{4}-\d{4}|channel|beam|standoff|sprocket|gear|extrusion|u-?channel|mount|motor|5203|5000-|5103|rev-41|hyper"),
    ("plastic", r"hub\b|battery|servo|axon|camera|limelight|pinpoint|cable|pcb|case|cover|connector"),
]


def kind_of(name, path=()):
    for text in (name, "/".join(path)):
        for kind, pattern in KINDS:
            if re.search(pattern, text, re.I):
                return kind
    return "plastic"


ROUGH = {"rubber": 0.62, "steel": 0.24, "metal": 0.31, "plastic": 0.42, "plate": 0.36}


def _node(t, kind, **inputs):
    n = t.nodes.new(kind)
    for k, v in inputs.items():
        n.inputs[k.replace("_", " ")].default_value = v
    return n


def _math(t, op, a, b, clamp=False):
    n = t.nodes.new("ShaderNodeMath")
    n.operation, n.use_clamp = op, clamp
    for i, x in enumerate((a, b)):
        if isinstance(x, (int, float)):
            n.inputs[i].default_value = x
        else:
            t.links.new(x, n.inputs[i])
    return n.outputs[0]


def surface(kind, rgb, rough=None, bevel=0.0004):
    """kind: steel, metal (anodised or bare aluminium), plate (hard-anodised or carbon plate), plastic, rubber."""
    lum = max(rgb)
    if kind == "metal" and lum < 0.03:
        kind = "plate"  # black anodising reads as a dark dielectric, not as a mirror
    name = f"{kind} {'%02x%02x%02x' % tuple(round(255 * min(1, c) ** (1 / 2.2)) for c in rgb)}"
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    out, b = t.nodes.new("ShaderNodeOutputMaterial"), t.nodes.new("ShaderNodeBsdfPrincipled")
    metallic = kind in ("steel", "metal")
    base = rough if rough is not None else ROUGH[kind]
    # Nothing leaves a workshop with one roughness everywhere: broad handling marks plus fine machining.
    at = t.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    broad = _node(t, "ShaderNodeTexNoise", Scale=0.035, Detail=4.0, Roughness=0.6)
    t.links.new(at, broad.inputs["Vector"])
    fine = _node(t, "ShaderNodeTexNoise", Scale=0.9, Detail=2.0)
    if metallic:
        stretch = t.nodes.new("ShaderNodeMapping")
        stretch.inputs["Scale"].default_value = (0.25, 5.0, 1.0)
        t.links.new(at, stretch.inputs[0])
        t.links.new(stretch.outputs[0], fine.inputs["Vector"])
    else:
        t.links.new(at, fine.inputs["Vector"])
    r = _math(t, "ADD", base - 0.09, _math(t, "MULTIPLY", broad.outputs[0], 0.14))
    r = _math(t, "ADD", r, _math(t, "MULTIPLY", fine.outputs[0], 0.05), True)
    edge = _node(t, "ShaderNodeBevel", Radius=bevel)
    edge.samples = 4
    bump = _node(t, "ShaderNodeBump", Strength=0.10 if kind == "rubber" else 0.04, Distance=0.0002)
    t.links.new(fine.outputs[0], bump.inputs["Height"])
    t.links.new(edge.outputs[0], bump.inputs["Normal"])
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Metallic"].default_value = 1.0 if metallic else 0.0
    b.inputs["Specular IOR Level"].default_value = 0.5 if kind != "plate" else 0.42
    if kind == "metal":
        b.inputs["Anisotropic"].default_value = 0.3
    t.links.new(r, b.inputs["Roughness"])
    t.links.new(bump.outputs[0], b.inputs["Normal"])
    t.links.new(b.outputs[0], out.inputs[0])
    m.diffuse_color = (*rgb, 1)
    m["rough"] = base
    return m
