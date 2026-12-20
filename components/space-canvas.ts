// A fullscreen triangle casts one viewing ray per pixel.
const vertex = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
}`;

export function spaceCanvas(
  canvas: HTMLCanvasElement,
  fragment: string,
  images: Record<string, string>,
  redraw: () => void,
  fallback: () => void,
) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const size = uniform("size");
  canvas.addEventListener("webglcontextlost", fallback);
  const textures = Object.entries(images).map(([name, src], i) => {
    const texture = gl.createTexture();
    gl.uniform1i(uniform(name), i);
    const image = new Image();
    image.onerror = fallback;
    image.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_WRAP_S,
        i ? gl.CLAMP_TO_EDGE : gl.REPEAT,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      redraw();
    };
    image.src = src;
    return () => {
      image.onload = image.onerror = null;
      gl.deleteTexture(texture);
    };
  });
  return {
    gl,
    uniform,
    resize() {
      const d = Math.min(devicePixelRatio, 2);
      const w = Math.round(canvas.clientWidth * d),
        h = Math.round(canvas.clientHeight * d);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(size, w, h);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", fallback);
      textures.forEach((cleanup) => cleanup());
      gl.deleteProgram(program);
    },
  };
}
