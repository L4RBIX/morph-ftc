import * as THREE from "three";

/**
 * One shader for every robot in the library. Colour, roughness and metalness travel with the vertices
 * (see scripts/cad/pack.mjs), so a whole mechanism is one draw call whatever it is made of.
 *
 * Occlusion is baked twice: `uApart` fades from the assembled robot to each mechanism on its own.
 * `uClay` turns a mechanism into matte modelling clay: still solid and readable, no longer competing for attention.
 * `uGone` dissolves a cover plate without any transparency sorting.
 */
export type RobotMaterial = THREE.MeshStandardMaterial & { uniforms: { uClay: THREE.IUniform<number>; uGone: THREE.IUniform<number> } };
export type SharedUniforms = { uApart: THREE.IUniform<number>; uClayColor: THREE.IUniform<THREE.Color> };

export const CLAY = { light: "#c3c0b7", dark: "#3b3a37" } as const;

export function robotMaterial(shared: SharedUniforms): RobotMaterial {
  const m = new THREE.MeshStandardMaterial() as RobotMaterial;
  m.uniforms = { uClay: { value: 0 }, uGone: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.uniforms, shared);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 _tint;\nattribute vec4 _form;\nvarying vec4 vTint;\nvarying vec4 vForm;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTint = _tint;\nvForm = _form;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec4 vTint;\nvarying vec4 vForm;\nuniform float uClay, uGone, uApart;\nuniform vec3 uClayColor;")
      .replace(
        "#include <color_fragment>",
        `if ( uGone > 0. ) {
          float n = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
          if ( n < uGone ) discard;
        }
        diffuseColor.rgb = mix( sRGBTransferEOTF( vec4( vTint.rgb, 1. ) ).rgb, uClayColor, uClay );`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix( vTint.a, .95, uClay );")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vForm.x * ( 1. - uClay );")
      .replace(
        "#include <aomap_fragment>",
        `float ambientOcclusion = mix( vForm.y, vForm.z, uApart );
        reflectedLight.indirectDiffuse *= ambientOcclusion;
        reflectedLight.indirectSpecular *= computeSpecularOcclusion( saturate( dot( geometryNormal, geometryViewDir ) ), ambientOcclusion, material.roughness );
        reflectedLight.directDiffuse *= mix( 1., ambientOcclusion, .7 );
        reflectedLight.directSpecular *= mix( 1., ambientOcclusion, .7 );`,
      );
  };
  m.customProgramCacheKey = () => "morph-robot";
  return m;
}
