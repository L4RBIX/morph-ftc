"""Render teaching models with MORPH's original Cycles rig, one unit = 100 mm.

    node --experimental-transform-types scripts/studio/mechanisms.mjs [id ...]
    Blender -b --factory-startup -P scripts/studio/mechanisms.py -- <draft|final> [id ...]
    cad/venv/bin/python -I scripts/studio/publish_mechanisms.py [id ...]
"""
import bpy, pathlib, sys, json, numpy as np
from mathutils import Vector
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import studio

work = pathlib.Path(__file__).resolve().parents[2]/"cad/work/teaching"
mode, *ids = sys.argv[sys.argv.index('--')+1:]
SIZE = {'draft': (480, 360, 16, .08), 'final': (1600, 1200, 96, .02)}[mode]
for name in ids or sorted(f.stem for f in work.glob('*.json')):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    studio.engine(*SIZE)
    scene=bpy.context.scene
    meta=json.loads((work/(name+'.json')).read_text())
    raw=(work/(name+'.bin')).read_bytes()
    mats={}
    points=[]
    for item in meta['meshes']:
        key=tuple(item['color'])+(item['rough'],item['metal'],item['alpha'])
        if key not in mats:
            mat=bpy.data.materials.new('finish')
            mat.use_nodes=True
            ins=mat.node_tree.nodes.get('Principled BSDF').inputs
            ins['Base Color'].default_value=(*item['color'],1)
            ins['Metallic'].default_value=item['metal']
            ins['Roughness'].default_value=item['rough']
            ins['Alpha'].default_value=item['alpha']
            mats[key]=mat
        off,n,f=item['offset'],item['count'],int(item['faces'])
        data=np.frombuffer(raw,np.float32,n*6,off).reshape(2,n,3)
        ix=np.frombuffer(raw,np.uint32,f*3,off+n*24).reshape(-1,3)
        for vals in item['matrices']:
            matrix=np.array(vals).reshape(4,4).T
            # Mirror x to match the live open-side camera and put z up.
            basis=np.array([[-1,0,0],[0,0,-1],[0,1,0]])
            linear=basis@matrix[:3,:3]
            v=(data[0]@linear.T+basis@matrix[:3,3])*.1
            normals=data[1]@np.linalg.inv(linear)
            normals/=np.maximum(1e-10,np.linalg.norm(normals,axis=1)[:,None])
            points.append(v)
            mesh=bpy.data.meshes.new('part')
            mesh.from_pydata(v.tolist(),[],(ix[:,::-1] if np.linalg.det(linear)<0 else ix).tolist())
            mesh.update()
            mesh.polygons.foreach_set("use_smooth",np.ones(f,dtype=bool))
            mesh.normals_split_custom_set_from_vertices(normals.tolist())
            mesh.materials.append(mats[key])
            scene.collection.objects.link(bpy.data.objects.new('part',mesh))
    cloud=np.vstack(points)
    mid=Vector((cloud.min(0)+cloud.max(0))*.5)
    view=meta['view']
    direction=Vector(basis@(np.array(view['camera'])-view['target'])).normalized()
    cam=studio.camera(mid+direction,mid,82)
    local=(cloud-np.array(mid))@np.array(cam.rotation_euler.to_matrix())
    distance=max((np.maximum(abs(local[:,0]),abs(local[:,1])*4/3)*2*82/(36*.89)+local[:,2]))
    cam.location=mid+direction*float(distance)
    studio.rig('light',tuple(mid))
    studio.floor(float(cloud[:,2].min()))
    studio.shoot(work/(name+('.png' if mode=='final' else '-draft.png')))
