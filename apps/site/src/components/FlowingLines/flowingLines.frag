precision highp float;
/** @resolution */
uniform vec2 resolution;
/** @time */
uniform float time;
/**
 * @label Line color
 * @color
 * @default #164FF4
 */
uniform vec3 blue;
/**
 * @label Flow speed
 * @default 0.12
 * @range 0, 0.35
 */
uniform float speed;
/**
 * @label Quiet width
 * @default 0.30
 * @range 0, 0.5
 */
uniform float quiet;

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  float t = time * speed;
  float x = uv.x;
  float y = uv.y;
  float side = pow(abs(x * 2.0 - 1.0), 2.0);
  vec3 c = vec3(1.0);

  float floorLine = y - 0.05 - 0.03 * cos(x * 7.2 + t);
  c = mix(c, vec3(0.80, 0.87, 1.0), 0.70 * exp(-5.0 * max(0.0, floorLine - side * 0.10)));

  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float a = k * 2.25 + t * 0.54;
    float crest = 0.075 + 0.04 * k + (0.36 + 0.11 * k) * side
      + (0.075 + side * 0.09) * sin(x * 6.1 + a + 0.63 * cos(x * 11.0 - a))
      + 0.04 * cos(x * 11.0 + a + t * 0.6);
    float thick = (0.046 + 0.032 * k + 0.17 * side) * (0.70 + 0.44 * cos(10.0 * x - 1.4 * a));
    float dist = (y - crest) / thick;
    float marks = 14.0 * dist + 1.6 * sin(3.4 * dist + 4.0 * x + a);
    float fine = smoothstep(0.038, 0.172, thick * resolution.y / 500.0);
    float strand = pow(max(0.0, cos(marks * 6.283)), 5.0) * fine + 0.18 * (1.0 - fine);
    float body = exp(-dist * dist * 1.65);
    float veil = exp(-dist * dist * 0.45);
    float rim = exp(-abs(dist - 0.53) * 19.0);
    vec3 tone = mix(blue, vec3(0.42, 0.68, 1.0), 0.45 + 0.45 * cos(a + x * 7.0 + dist * 0.87));
    c = mix(c, tone, min(0.95, 0.06 * veil + 0.24 * body + 0.60 * strand * veil + 0.16 * rim));
    c = mix(c, vec3(1.0), min(0.61, 0.29 * body * pow(max(0.0, -cos(marks * 6.283)), 3.0) * fine));
  }

  c = mix(vec3(1.0), c, (1.0 - smoothstep(0.66, 0.98, y)) * smoothstep(0.0, 0.09, y));
  float hush = smoothstep(0.30, 0.52, y) * (1.0 - smoothstep(quiet * 0.6, quiet + 0.14, abs(x - 0.5)));
  c = mix(c, vec3(1.0), 0.92 * hush);
  gl_FragColor = vec4(c, 1.0);
}
