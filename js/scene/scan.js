// Extend the existing Three.js materials in a single pass. The grid follows
// the local geometry while the cutting plane travels through camera space.
const vertex = `
  vSurface = position;
  vec3 eye = (modelViewMatrix * vec4(position, 1.0)).xyz;
  vSection = vec2(eye.x - 0.22 * eye.y, abs((normalMatrix * normal).z));
`;

const fragment = `
  if (uScan.w < 1.0) {
    float dist = vSection.x - mix(-3.1, 3.1, uScan.w);
    vec3 grid = vSurface * 6.0;
    vec3 stepSize = fwidth(grid);
    vec3 offset = abs(fract(grid - 0.5) - 0.5);
    vec3 lines = 1.0 - smoothstep(vec3(0.0), max(stepSize, vec3(0.0001)), offset);
    // A plane parallel to a grid line must not illuminate the whole face.
    lines *= step(vec3(0.0001), stepSize);
    float wire = max(max(lines.x, lines.y), lines.z);
    float rim = pow(1.0 - min(vSection.y, 1.0), 3.0);
    float light = dot(gl_FragColor.rgb, vec3(0.21, 0.72, 0.07));
    vec3 ink = uScan.rgb * (0.025 + 0.26 * light + 0.41 * wire + 0.8 * rim);
    vec3 glow = uScan.rgb * 0.6 * exp(-abs(dist) * 6.0);
    vec3 edge = vec3(0.98, 1.0, 1.0) * (1.0 - smoothstep(0.008, 0.034, abs(dist)));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, ink, smoothstep(-0.02, 0.02, dist)) + glow + edge;
  }
`;

export function installScan(object, uniform) {
  object.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.material.onBeforeCompile = shader => {
      const fields = 'varying vec3 vSurface; varying vec2 vSection;\n';
      shader.uniforms.uScan = uniform;
      shader.vertexShader = fields + shader.vertexShader.replace('void main() {', 'void main() {' + vertex);
      shader.fragmentShader = fields + 'uniform vec4 uScan;\n' + shader.fragmentShader.replace(
        '#include <colorspace_fragment>', fragment + '\n#include <colorspace_fragment>'
      );
    };
  });
}
