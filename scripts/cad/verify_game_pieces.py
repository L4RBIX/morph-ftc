"""Inspect analytic faces of locally held AndyMark STEP files. No mesh export.

cad/venv/bin/python -I scripts/cad/verify_game_pieces.py > docs/fidelity/measurements.json
"""
from hashlib import sha256
import json
from math import asin, atan2, degrees
from pathlib import Path
import numpy as np
from OCP.BRepAdaptor import BRepAdaptor_Surface
from OCP.GeomAbs import GeomAbs_Cylinder, GeomAbs_Sphere
from OCP.STEPControl import STEPControl_Reader
from OCP.TopAbs import TopAbs_FACE
from OCP.TopExp import TopExp_Explorer
from OCP.TopoDS import TopoDS


def measure(path):
    reader = STEPControl_Reader()
    reader.ReadFile(str(path))
    assert reader.TransferRoots()
    faces = TopExp_Explorer(reader.OneShape(), TopAbs_FACE)
    radii, centres, bores, diameters = set(), set(), [], set()
    while faces.More():
        surface = BRepAdaptor_Surface(TopoDS.Face_s(faces.Current()))
        faces.Next()
        if surface.GetType() == GeomAbs_Sphere:
            sphere = surface.Sphere()
            radii.add(round(sphere.Radius(), 6))
            centres.add(tuple(round(v, 7) for v in sphere.Location().Coord()))
        elif surface.GetType() == GeomAbs_Cylinder:
            cylinder = surface.Cylinder()
            diameters.add(round(cylinder.Radius() * 2, 6))
            axis = cylinder.Axis()
            unit = np.array(axis.Direction().Coord())
            # The sign of a cylinder axis is arbitrary. Locate it on the
            # correct shell half by evaluating the midpoint of its V range.
            point = np.array(axis.Location().Coord()) + unit * (surface.FirstVParameter() + surface.LastVParameter()) / 2
            bores.append((point, unit))

    assert len(centres) == len(diameters) == 1 and len(radii) == 2
    centre = np.array(centres.pop())
    rings = {}
    for point, unit in bores:
        vector = point - centre
        assert np.linalg.norm(np.cross(vector, unit)) < 1e-5
        x, y, z = vector / np.linalg.norm(vector)
        latitude = round(degrees(asin(y)), 5)
        longitude = 0 if abs(latitude) == 90 else round(degrees(atan2(x, z)), 5) % 360
        rings.setdefault(latitude, set()).add(longitude)
    assert [len(rings[key]) for key in sorted(rings)] == [1, 4, 8, 8, 4, 1]
    return {
        "file": path.name,
        "sha256": sha256(path.read_bytes()).hexdigest(),
        "diameterMm": 2 * max(radii),
        "wallMm": round(max(radii) - min(radii), 6),
        "boreMm": diameters.pop(),
        "rowLatitudeDeg": sorted(rings),
        "holesPerRow": [len(rings[key]) for key in sorted(rings)],
        "firstLongitudeDeg": [round(min(rings[key]), 5) for key in sorted(rings)],
    }


if __name__ == "__main__":
    files = sorted((Path(__file__).resolve().parents[2] / "cad/originals/biobuzz").glob("am-585*.STEP"))
    assert len(files) == 3, "Place the three original STEP files in cad/originals/biobuzz"
    print(json.dumps([measure(path) for path in files], indent=2))
