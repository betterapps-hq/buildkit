import assembly from "./assembly.frag?raw"
import contours from "./contours.frag?raw"
import worktrees from "./worktrees.frag?raw"

const sources = { assembly, contours, worktrees }
const vertex = "attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}"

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

// Each field has a still exported from Pen underneath it. Only draw visible, animated fields.
export function renderField(canvas: HTMLCanvasElement, kind: keyof typeof sources) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" })

  if (!gl) {
    return
  }

  const program = gl.createProgram()

  if (!program) {
    return
  }

  attach(gl, program, gl.VERTEX_SHADER, vertex)
  attach(gl, program, gl.FRAGMENT_SHADER, sources[kind])
  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)

    return
  }

  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const pos = gl.getAttribLocation(program, "a")
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
  const location = (name: string) => gl.getUniformLocation(program, name)

  const color = (name: string, r: number, g: number, b: number) =>
    gl.uniform3f(location(name), r / 255, g / 255, b / 255)

  const resolution = location("resolution")
  const time = location("time")

  if (kind === "assembly") {
    gl.uniform1f(location("scale"), 1)
    color("ink", 24, 86, 216)
  } else if (kind === "contours") {
    gl.uniform1f(location("speed"), 0.13)
    color("blue", 6, 77, 255)
  } else {
    gl.uniform1f(location("speed"), 0.24)
    color("strand", 32, 90, 251)
    color("ground", 9, 16, 32)
  }

  const resize = new ResizeObserver(([entry]) => {
    const ratio = Math.min(window.devicePixelRatio, 1.5)
    canvas.width = Math.max(1, Math.round(entry.contentRect.width * ratio))
    canvas.height = Math.max(1, Math.round(entry.contentRect.height * ratio))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(resolution, canvas.width, canvas.height)
  })

  resize.observe(canvas)
  let frame = 0
  let last = -Infinity

  const draw = (now: number) => {
    if (now - last >= 32) {
      gl.uniform1f(time, now / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      if (!canvas.dataset.ready) {
        canvas.dataset.ready = "true"
      }

      last = now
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
