"""One colour curve for photographs and live models.

    Blender -b --factory-startup -P scripts/studio/grade.py -- cad/work/grade.cube     (publish.py and film.py run this when needed)

Renders are saved with Blender's AgX view, which washes out strong colours: a yellow plate turns to cream. The live models
use another curve (CustomToneMapping in src/three/Studio.tsx) that stays close to the colour in the CAD. This undoes AgX with
Blender's own colour configuration and goes most of the way to the live curve, so a photograph can hand over to the live
model without a jump. No picture has to be rendered again.
"""
import sys

import bpy
import numpy as np
import PyOpenColorIO as ocio

N, EXPOSURE = 65, 1.0
STRENGTH = 0.6  # all the way, red light bouncing between red parts turns to neon


def live(c):
    """The curve in src/three/Studio.tsx, then sRGB."""
    c = np.clip(c, 0, None) * EXPOSURE
    peak = c.max(axis=1, keepdims=True)
    top = 1 - 0.0576 / np.maximum(peak - 0.52, 1e-6)
    squeezed = c * top / np.maximum(peak, 1e-6)
    squeezed += (top - squeezed) * (1 - 1 / (0.15 * (peak - top) + 1))
    c = np.clip(np.where(peak < 0.76, c, squeezed), 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


config = ocio.Config.CreateFromFile(bpy.utils.resource_path("LOCAL") + "/datafiles/colormanagement/config.ocio")
view = ocio.LegacyViewingPipeline()
view.setDisplayViewTransform(ocio.DisplayViewTransform(src="scene_linear", display="sRGB", view="AgX"))
view.setLooksOverrideEnabled(True)
view.setLooksOverride("AgX - Medium High Contrast")  # as in studio.py
undo = config.getProcessor(view.getProcessor(config).createGroupTransform(), ocio.TRANSFORM_DIR_INVERSE).getDefaultCPUProcessor()

axis = np.linspace(0, 1, N, dtype=np.float32)
b, g, r = np.meshgrid(axis, axis, axis, indexing="ij")  # in a .cube file red runs fastest
picture = np.stack((r, g, b), -1).reshape(-1, 3)
light = picture.copy()
undo.applyRGB(light)
table = picture * (1 - STRENGTH) + live(light.astype(np.float64)) * STRENGTH
np.savetxt(sys.argv[-1], table, fmt="%.5f", header=f"LUT_3D_SIZE {N}", comments="")
print("GRADE", sys.argv[-1])
