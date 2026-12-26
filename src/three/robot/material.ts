import * as THREE from "three";

/**
 * One shader for every robot in the library. Colour, roughness and metalness travel with the vertices
 * (see scripts/cad/pack.mjs), so a whole mechanism is one draw call whatever it is made of.
 *
 * Occlusion is baked twice: `uApart` fades from the assembled robot to each mechanism on its own, for all of them at once.
 * `uFree` does the same for one mechanism that has swung or risen out of the place where it was shaded.
 * `uClay` turns a mechanism into matte modelling clay: still solid and readable, no longer competing for attention.
 * `uCut` slices the robot along a plane parallel to its side, in robot metres to the left. Looking into a cut part you
 * see its far wall from behind, so painting back faces flat with a hatch reads as a solid cut face, as in a drawing.
 */
export type RobotMaterial = THREE.MeshStandardMaterial & { uniforms: { uClay: THREE.IUniform<number>; uFree: THREE.IUniform<number> } };
export type SharedUniforms = {
  uApart: THREE.IUniform<number>;
  uClayColor: THREE.IUniform<THREE.Color>;
  uCut: THREE.IUniform<number>;
  uCutColor: THREE.IUniform<THREE.Color>;
  uHatch: THREE.IUniform<number>;
  uBody: THREE.IUniform<THREE.Matrix4>;
  /** Extra light from all around, for a studio that turns pale while the robot stands in it. */
  uFill: THREE.IUniform<number>;
};

export const CLAY = { light: "#c3c0b7", dark: "#3b3a37" } as const;
export const CUT = { light: "#b98f45", dark: "#c8a45c" } as const;
/** Far outside any robot: nothing is cut. */
export const NO_CUT = 9;

/**
 * The softboxes stand about 1.35 m from the robot, not infinitely far away. A reflection therefore depends on where on the
 * robot it starts, and a flat plate shows a gradient instead of one flat tone.
 */
const NEARBY = `
vec3 nearby( vec3 dir ) {
  vec3 p = ( vAt - vec3( 0., 2., 0. ) ) / 13.5;
  p *= min( 1., .6 / max( length( p ), .001 ) );
  float b = dot( p, dir );
  return normalize( p + dir * ( sqrt( b * b - dot( p, p ) + 1. ) - b ) );
}
`;
const LOOKUP = "vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );";

export function robotMaterial(shared: SharedUniforms): RobotMaterial {
  const m = new THREE.MeshStandardMaterial() as RobotMaterial;
  m.uniforms = { uClay: { value: 0 }, uFree: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.uniforms, shared);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 _tint;\nattribute vec4 _form;\nvarying vec4 vTint;\nvarying vec4 vForm;\nvarying float vLeft;\nvarying vec3 vAt;\nuniform mat4 uBody;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTint = _tint;\nvForm = _form;\nvAt = ( modelMatrix * vec4( transformed, 1. ) ).xyz;\nvLeft = -( uBody * vec4( vAt, 1. ) ).z;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vTint;\nvarying vec4 vForm;\nvarying float vLeft;\nuniform float uClay, uFree, uApart, uCut, uHatch, uFill;\nuniform vec3 uClayColor, uCutColor;\nvarying vec3 vAt;")
      .replace("#include <envmap_physical_pars_fragment>", NEARBY + THREE.ShaderChunk.envmap_physical_pars_fragment.replace(LOOKUP, `reflectVec = nearby( reflectVec );\n${LOOKUP}`))
      .replace(
        "#include <color_fragment>",
        `if ( vLeft > uCut ) discard;
        diffuseColor.rgb = mix( sRGBTransferEOTF( vec4( vTint.rgb, 1. ) ).rgb, uClayColor, uClay );`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix( vTint.a, .95, uClay );")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vForm.x * ( 1. - uClay );")
      .replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\nradiance += vec3( uFill );")
      .replace(
        "#include <aomap_fragment>",
        `float ambientOcclusion = mix( vForm.y, vForm.z, max( uApart, uFree ) );
        reflectedLight.indirectDiffuse *= ambientOcclusion;
        reflectedLight.indirectSpecular *= computeSpecularOcclusion( saturate( dot( geometryNormal, geometryViewDir ) ), ambientOcclusion, material.roughness );
        reflectedLight.directDiffuse *= mix( 1., ambientOcclusion, .7 );
        reflectedLight.directSpecular *= mix( 1., ambientOcclusion, .7 );`,
      )
      .replace(
        "#include <opaque_fragment>",
        `#ifdef DOUBLE_SIDED
          if ( ! gl_FrontFacing ) {
            float line = abs( fract( ( gl_FragCoord.x + gl_FragCoord.y ) / uHatch ) - .5 );
            float soft = 1.1 / uHatch;
            outgoingLight = uCutColor * mix( .34, 1., smoothstep( .13 - soft, .13 + soft, line ) );
          }
        #endif
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => "morph-robot";
  return m;
}
