import fragment from "./flowingLines.frag?raw"

const vertex = "attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}"
const frameLength = 32

function attach(gl: WebGLRenderingContext, program: WebGLProgram, type: number, source: string) {
  const shader = gl.createShader(type)

  if (!shader) {
    return
  }

  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  gl.attachShader(program, shader)
  gl.deleteShader(shader)
}

/** Animates the lines while the canvas is on screen. Returns a cleanup, or nothing when WebGL isn't available. */
export function renderFlowingLines(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" })
  const program = gl?.createProgram()

  if (!gl || !program) {
    return
  }

  attach(gl, program, gl.VERTEX_SHADER, vertex)
  attach(gl, program, gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)

    return
  }

  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "a")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const resolution = uniform("resolution")
  const time = uniform("time")
  const quiet = uniform("quiet")
  gl.uniform3f(uniform("blue"), 22 / 255, 79 / 255, 244 / 255)
  gl.uniform1f(uniform("speed"), 0.12)

  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    const ratio = Math.min(window.devicePixelRatio, 1.5)
    canvas.width = Math.max(1, Math.round(width * ratio))
    canvas.height = Math.max(1, Math.round(height * ratio))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(resolution, canvas.width, canvas.height)
    // The share of the width kept clear behind the heading
    gl.uniform1f(quiet, width > 640 ? 0.3 : 0.5)
    // Resizing clears the canvas, so fill it before the browser paints.
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })

  resize.observe(canvas)
  let frame = 0
  let last = -Infinity
  let elapsed = 0

  function draw(now: number) {
    if (now - last >= frameLength) {
      elapsed += Math.min(now - last, 2 * frameLength)
      last = now
      gl?.uniform1f(time, elapsed / 1000)
      gl?.drawArrays(gl.TRIANGLES, 0, 3)
      canvas.dataset.ready = "true"
    }

    frame = requestAnimationFrame(draw)
  }

  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)

    if (entry.isIntersecting) {
      frame = requestAnimationFrame(draw)
    }
  })

  visible.observe(canvas)

  return () => {
    cancelAnimationFrame(frame)
    visible.disconnect()
    resize.disconnect()
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    delete canvas.dataset.ready
  }
}
