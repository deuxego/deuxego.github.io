import vertex from './grain.vert?raw';

const fragment = `precision mediump float; uniform vec3 uInk; varying float vAlpha;
void main(){ vec2 c=gl_PointCoord-.5; if(dot(c,c)>.25) discard; gl_FragColor=vec4(uInk,vAlpha); }`;

type Values = Record<string, number | readonly number[]>;

/** Draws one cloud of points. It holds many shapes and moves between two of them at a time. */
export function cloud(canvas: HTMLCanvasElement, count: number) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL is not available');
  const shapes = new Map<string, Float32Array>();
  let buffers = new Map<string, WebGLBuffer>();
  let program: WebGLProgram;
  let places: Map<string, { at: WebGLUniformLocation; size: number }>;

  const upload = (name: string, data: Float32Array) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    buffers.set(name, buffer);
  };
  /** Points an attribute at a stored shape. */
  const bind = (attribute: string, name: string) => {
    const at = gl.getAttribLocation(program, attribute);
    const buffer = buffers.get(name);
    if (at < 0 || !buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, shapes.get(name)!.length / count, gl.FLOAT, false, 0, 0);
  };
  const build = () => {
    program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    // Slot 0 must always hold data, or some drivers slow down.
    gl.bindAttribLocation(program, 0, 'position');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Shader failed');
    gl.useProgram(program);
    places = new Map();
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const { name, type } = gl.getActiveUniform(program, i)!;
      const size = { [gl.FLOAT]: 1, [gl.FLOAT_VEC2]: 2, [gl.FLOAT_VEC3]: 3, [gl.FLOAT_MAT3]: 9 }[type]!;
      places.set(name, { at: gl.getUniformLocation(program, name)!, size });
    }
    gl.enable(gl.BLEND);
    buffers = new Map();
    for (const [name, data] of shapes) upload(name, data);
  };
  build();
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextrestored', build);

  return {
    has: (name: string) => shapes.has(name),
    add(name: string, data: Float32Array) {
      shapes.set(name, data);
      if (!gl.isContextLost()) upload(name, data);
    },
    /** Ink covers what is under it. Light adds to it. A shape that isn't stored must be one the shader makes itself. */
    draw(from: string, to: string, values: Values, light: boolean) {
      if (gl.isContextLost()) return;
      bind('position', 'position');
      bind('aSeed', 'aSeed');
      bind('aFrom', buffers.has(from) ? from : 'aSeed');
      bind('aTo', buffers.has(to) ? to : 'aSeed');
      const under = light ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA;
      gl.blendFuncSeparate(gl.SRC_ALPHA, under, gl.ONE, under);
      for (const name in values) {
        const place = places.get(name);
        if (!place) continue;
        const value = values[name];
        if (typeof value === 'number') gl.uniform1f(place.at, value);
        else if (place.size === 9) gl.uniformMatrix3fv(place.at, false, value);
        else if (place.size === 3) gl.uniform3fv(place.at, value);
        else gl.uniform2fv(place.at, value);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}
