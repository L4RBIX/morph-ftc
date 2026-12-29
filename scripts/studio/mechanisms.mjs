// Freeze the live teaching mechanisms for Blender, with original normals and matrices.
// node --experimental-transform-types scripts/studio/mechanisms.mjs [id ...]
import "../content.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { Matrix4 } from "three";
const {loadMechanism}=await import("@/three/mechanisms");
const folder="cad/work/teaching";
mkdirSync(folder,{recursive:true});
const poses = {
  "adjustable-hood": [.728,{}], "endless-turret":[.728,{turns:0,heading:10}],
  "soft-wheels":[.42,{ball:1}], "fixed-hood":[.47,{}], "floating-wheel":[.51,{ball:1}],
  "adjustable-gap":[.53,{}], "twin-wheels":[.55,{}], catapult:[.35,{}],
};
for(const id of process.argv.length>2?process.argv.slice(2):Object.keys(poses)){
  const model=await loadMechanism[id]();
  model.update(poses[id][0],0,1,poses[id][1]);
  model.inspect("",true);
  model.root.updateMatrixWorld(true);
  const chunks=[], meshes=[];
  let offset=0;
  const add=arr=>{chunks.push(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength));offset+=arr.byteLength};
  for(const p of model.parts) if(p.id==="target")p.node.visible=false;
  model.root.traverseVisible(o=>{
    if(!o.isMesh || !o.material.isMeshStandardMaterial || o.material.opacity<0.4)return;
    const g=o.geometry,m=o.material;
    const v=g.attributes.position, n=g.attributes.normal;
    const indices=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:v.count},(_,i)=>i);
    const matrices=[];
    const matrix=new Matrix4();
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      if(o.isInstancedMesh)o.getMatrixAt(i,matrix);
      matrices.push(o.matrixWorld.clone().multiply(matrix).toArray());
    }
    meshes.push({offset,count:v.count,faces:indices.length/3,matrices,color:m.color.toArray(),metal:m.metalness,rough:m.roughness});
    for(const a of [v,n]) {
      const data=new Float32Array(a.count*3);
      for(let i=0;i<a.count;i++)data.set([a.getX(i),a.getY(i),a.getZ(i)],i*3);
      add(data);
    }
    add(indices);
  });
  writeFileSync(folder+"/"+id+".bin",Buffer.concat(chunks));
  writeFileSync(folder+"/"+id+".json",JSON.stringify({meshes,view:model.view}));
  console.log(id,offset,meshes.length);
  model.dispose();
}
