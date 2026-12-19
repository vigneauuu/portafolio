// Ultra-fast per-vertex sunset shading matching the original 4-light studio rig
// (1 hemisphere + 3 directional lights) with a 3-instruction fragment shader.
export function sunsetMaterial(T, { map = null, specular = 0x2b2438, shininess = 22 } = {}) {
  const specColor = new T.Color(specular);
  const uniforms = {
    uSpec: { value: specColor },
    uShine: { value: shininess }
  };
  if (map) uniforms.uMap = { value: map };

  const vertexShader = `
    attribute vec3 color;
    uniform vec3 uSpec;
    uniform float uShine;
    varying vec3 vDiff;
    varying vec3 vSpec;
    ${map ? 'varying vec2 vUv;' : ''}

    const float INV_PI = 0.318309886;
    const vec3 SKY = vec3(1.0, 0.84687, 1.0) * 1.35;
    const vec3 GND = vec3(0.38133, 0.18782, 0.41254) * 1.35;
    const vec3 L1 = normalize(vec3(-4.0, 5.0, 4.0));
    const vec3 C1 = vec3(1.0, 0.70838, 0.45641) * 2.12;
    const vec3 L2 = normalize(vec3(4.0, 3.0, 2.0));
    const vec3 C2 = vec3(0.49102, 0.34670, 1.0) * 1.2;
    const vec3 L3 = normalize(vec3(1.0, 3.0, -4.0));
    const vec3 C3 = vec3(1.0, 0.12744, 0.17789) * 2.2;

    void main() {
      ${map ? 'vUv = uv;' : ''}
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vec3 N = normalize(mat3(modelMatrix) * normal);
      vec3 V = normalize(cameraPosition - worldPos.xyz);

      vec3 hemi = mix(GND, SKY, 0.5 * N.y + 0.5);
      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float d3 = max(dot(N, L3), 0.0);
      vec3 diff = (hemi + C1 * d1 + C2 * d2 + C3 * d3) * INV_PI;
      vDiff = color * diff;

      float s1 = d1 > 0.0 ? pow(max(dot(N, normalize(L1 + V)), 0.0), uShine) : 0.0;
      float s2 = d2 > 0.0 ? pow(max(dot(N, normalize(L2 + V)), 0.0), uShine) : 0.0;
      float s3 = d3 > 0.0 ? pow(max(dot(N, normalize(L3 + V)), 0.0), uShine) : 0.0;
      vSpec = uSpec * (C1 * s1 + C2 * s2 + C3 * s3) * INV_PI;

      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = `
    precision mediump float;
    varying vec3 vDiff;
    varying vec3 vSpec;
    ${map ? 'uniform sampler2D uMap;\nvarying vec2 vUv;' : ''}

    void main() {
      vec3 col = ${map ? 'texture2D(uMap, vUv).rgb * vDiff + vSpec' : 'vDiff + vSpec'};
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `;

  return new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    lights: false,
    fog: false
  });
}
