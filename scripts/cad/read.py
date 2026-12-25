"""STEP -> parts. Keeps names, assembly path, exact placement and the original colours.

    cad/venv/bin/python -I scripts/cad/read.py <slug> <file.step> [linear_mm] [angular_rad] [reuse]

`reuse` keeps meshes that are already on disk and only reads names, places and colours again.

Writes cad/work/<slug>/parts.json (one entry per placed part) and parts/<key>.npz (one mesh per unique part:
v = vertices in mm, n = exact normals taken from the CAD surface, f = triangles, c = colour index per triangle).
Nothing is moved, merged or redrawn here.
"""
import json, pathlib, sys, time

import numpy as np
from OCP.BRep import BRep_Tool
from OCP.BRepLib import BRepLib_ToolTriangulatedShape
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.BRepTools import BRepTools
from OCP.Quantity import Quantity_Color
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TCollection import TCollection_ExtendedString
from OCP.TDataStd import TDataStd_Name
from OCP.TDF import TDF_Label, TDF_LabelSequence
from OCP.TDocStd import TDocStd_Document
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS
from OCP.XCAFDoc import XCAFDoc_ColorCurv, XCAFDoc_ColorGen, XCAFDoc_ColorSurf, XCAFDoc_ColorTool, XCAFDoc_DocumentTool, XCAFDoc_ShapeTool

ROOT = pathlib.Path(__file__).resolve().parents[2]
REUSE = "reuse" in sys.argv
args = [a for a in sys.argv[1:] if a != "reuse"]
slug, source = args[0], pathlib.Path(args[1])
LINEAR = float(args[2]) if len(args) > 2 else 0.12
ANGULAR = float(args[3]) if len(args) > 3 else 0.35
out = ROOT / "cad/work" / slug
(out / "parts").mkdir(parents=True, exist_ok=True)
t0 = time.time()
say = lambda *a: print(f"[{time.time() - t0:6.1f}s]", *a, flush=True)

doc = TDocStd_Document(TCollection_ExtendedString("BinXCAF"))
shapes = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
colours = XCAFDoc_DocumentTool.ColorTool_s(doc.Main())
reader = STEPCAFControl_Reader()
reader.SetNameMode(True)
reader.SetColorMode(True)
reader.SetLayerMode(False)
say("read", source.name, reader.ReadFile(str(source)))
say("transfer", reader.Transfer(doc))
del reader

palette, index = [], {}
KINDS = (XCAFDoc_ColorSurf, XCAFDoc_ColorGen, XCAFDoc_ColorCurv)


def swatch(q):
    rgb = (round(q.Red(), 4), round(q.Green(), 4), round(q.Blue(), 4))  # linear RGB, as OpenCascade stores it
    if rgb not in index:
        index[rgb] = len(palette)
        palette.append(rgb)
    return index[rgb]


def label_colour(label):
    q = Quantity_Color()
    for kind in KINDS:
        if XCAFDoc_ColorTool.GetColor_s(label, kind, q):
            return swatch(q)
    return -1


def shape_colour(shape):
    q = Quantity_Color()
    for kind in KINDS:
        if colours.GetColor(shape, kind, q):
            return swatch(q)
    return -1


def name(label):
    a = TDataStd_Name()
    return a.Get().ToExtString() if label.FindAttribute(TDataStd_Name.GetID_s(), a) else "?"


def matrix(loc):
    tr = loc.Transformation()
    return np.array([[tr.Value(i, j) for j in range(1, 5)] for i in range(1, 4)] + [[0, 0, 0, 1]])


def seq(s):
    return [s.Value(i + 1) for i in range(s.Length())]


def tessellate(shape, base):
    """Tolerance follows the size of each part, so a screw is not meshed as finely as a flywheel."""
    BRepMesh_IncrementalMesh(shape, LINEAR, False, ANGULAR, False)
    vs, ns, fs, cs, n = [], [], [], [], 0
    ex = TopExp_Explorer(shape, TopAbs_FACE)
    while ex.More():
        face = TopoDS.Face_s(ex.Current())
        ex.Next()
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(face, loc)
        if tri is None or tri.NbTriangles() == 0:
            continue
        tr = loc.Transformation()
        p = np.array([tri.Node(i).Transformed(tr).Coord() for i in range(1, tri.NbNodes() + 1)])
        q = np.array([tri.Triangle(i).Get() for i in range(1, tri.NbTriangles() + 1)], dtype=np.int32) - 1
        BRepLib_ToolTriangulatedShape.ComputeNormals_s(face, tri)
        d = np.array([tri.Normal(i).Transformed(tr).Coord() for i in range(1, tri.NbNodes() + 1)])
        if face.Orientation() == TopAbs_REVERSED:
            q, d = q[:, [0, 2, 1]], -d
        c = shape_colour(face)
        vs.append(p)
        ns.append(d)
        fs.append(q + n)
        cs.append(np.full(len(q), c if c >= 0 else base, dtype=np.int16))
        n += len(p)
    BRepTools.Clean_s(shape)
    if not vs:
        return None
    return np.concatenate(vs), np.concatenate(fs), np.concatenate(cs), np.concatenate(ns)


parts, cache = [], {}


def walk(label, path, m, colour, called="?"):
    own = label_colour(label)
    colour = own if own >= 0 else colour
    # Onshape names the occurrence and leaves "0" on the product.
    product = name(label)
    path = path + [called if product.strip("0?") == "" else product]
    if XCAFDoc_ShapeTool.IsAssembly_s(label):
        children = TDF_LabelSequence()
        XCAFDoc_ShapeTool.GetComponents_s(label, children)
        for c in seq(children):
            target, tint = TDF_Label(), label_colour(c)
            here = m @ matrix(XCAFDoc_ShapeTool.GetLocation_s(c))
            if XCAFDoc_ShapeTool.GetReferredShape_s(c, target):
                walk(target, path, here, tint, name(c))
            else:
                walk(c, path, m, tint)
        return
    key = label.Tag()
    stored = out / f"parts/{key}.npz"
    if key not in cache and REUSE and stored.exists():
        old = np.load(stored)
        cache[key] = (old["v"], len(old["f"]))
    if key not in cache:
        mesh = tessellate(XCAFDoc_ShapeTool.GetShape_s(label), own)
        if mesh is None:
            cache[key] = None
        else:
            np.savez(stored, v=mesh[0].astype("f4"), n=mesh[3].astype("f4"), f=mesh[1], c=mesh[2])
            cache[key] = (mesh[0], len(mesh[1]))
    if cache[key] is None:
        return
    v, count = cache[key]
    q = v @ m[:3, :3].T + m[:3, 3]
    parts.append({"key": key, "path": path, "m": np.round(m, 6).tolist(), "tint": colour,
                  "lo": q.min(0).round(3).tolist(), "hi": q.max(0).round(3).tolist(), "tris": count})
    if len(parts) % 250 == 0:
        say(len(parts), "placed,", len(cache), "unique, at", path[-1][:40])


roots = TDF_LabelSequence()
shapes.GetFreeShapes(roots)
for r in seq(roots):
    say("root", name(r))
    walk(r, [], np.eye(4), -1)

lo = np.min([p["lo"] for p in parts], 0)
hi = np.max([p["hi"] for p in parts], 0)
json.dump({"source": source.name, "linear": LINEAR, "angular": ANGULAR, "palette": palette, "parts": parts,
           "lo": lo.tolist(), "hi": hi.tolist()}, open(out / "parts.json", "w"), ensure_ascii=False)
say(len(parts), "placed parts,", len(cache), "unique,", sum(p["tris"] for p in parts), "triangles, size", (hi - lo).round(1).tolist(), "mm,", len(palette), "colours")
