'use client';

import { useEffect, useRef } from 'react';
import { THEMES } from '@/lib/theme';

const VERTEX_SRC = `attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const FRAGMENT_SRC = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_bg_color;
uniform vec3 u_accent_color;
uniform vec3 u_accent2_color;

// Each fold has a narrow satin edge, a dark underside and a long soft highlight.
float fold(float d, float width) {
  float z = d / width;
  float shine = exp(-z*z * 24.0);
  float drape = exp(-abs(z) * (z > 0.0 ? 0.92 : 7.0));
  return 0.76 * drape + 0.24 * shine;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float t = u_time * 0.16;
  float x = uv.x;
  float y = uv.y;
  float aspect = clamp(u_resolution.x / u_resolution.y, 0.55, 1.0);
  float bend = aspect * (sin(4.3*x + t) * 0.14 + 0.06 * sin(7.1*x - t*0.8));
  float sweep = 0.14 + 0.68*x + bend + 0.08*cos(1.2*t);
  float twist = sin(5.0*x + 1.4*t + 0.9);
  float edge = y - sweep;
  float width = 0.18 + 0.075*twist;
  float first = fold(edge, width);
  float second = fold(-edge + 0.17*twist*aspect, width*0.75);
  float third = fold(edge + 0.21 + 0.13*cos(5.4*x - t), 0.17);
  float gleam = 0.5 + 0.5*sin(7.0*x - 1.6*t);
  // A narrow reflected edge follows the broader satin folds.
  float rim = exp(-pow(abs(edge - width * 0.12) / (width * 0.12), 2.0));
  float rimLight = rim * (0.25 + 0.75 * pow(0.5 + 0.5*sin(6.0*x - t), 2.0));
  float silkShade = exp(-abs(edge + width * 0.35) / (width * 0.22));
  vec3 warp = pow(u_accent_color, vec3(2.1));
  vec3 weft = pow(u_accent2_color, vec3(2.0));
  vec3 color = warp * (first * (0.34 + 0.26*gleam) + third * 0.23);
  color += weft * second * (0.38 - 0.14*gleam);
  color += u_accent_color * 0.06 * exp(-abs(edge)*3.0);
  color *= 1.0 - 0.20 * silkShade;
  color += mix(warp, vec3(0.72, 0.78, 1.0), 0.28) * rimLight * 0.16;
  float shade = 0.58 + 0.42*smoothstep(0.08, 0.85, x);
  // Subtle dithering keeps the dark gradients smooth on 8-bit displays.
  float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  gl_FragColor = vec4(u_bg_color + shade * color + dither / 255.0, 1.0);
}`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  try {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  } catch {
    return null;
  }
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function shouldSkipWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  if (window.matchMedia?.('(prefers-reduced-data: reduce)').matches) return true;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return true;
  if (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2) {
    return true;
  }
  return false;
}

export default function ShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (shouldSkipWebGL()) return;

    let cancelled = false;
    let cleanupGl: (() => void) | undefined;
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    let rafInitId: number | undefined;

    const initWebGL = () => {
      if (cancelled) return;
      try {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext('webgl', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
          powerPreference: 'low-power',
        }) || (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

        if (!gl || !(gl instanceof WebGLRenderingContext)) return;

        const onContextLost = () => {
          canvas.style.opacity = '0';
        };
        canvas.addEventListener('webglcontextlost', onContextLost, false);

        // Resizing clears WebGL's buffer. Resize only when we can repaint it
        // in the same frame, even while the animation is throttled.
        let sizeDirty = true;
        const syncSize = () => {
          try {
            const clientW = canvas.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280);
            const clientH = canvas.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 720);
            const scale = Math.min(0.72, 920 / Math.max(clientW, clientH, 1));
            const w = Math.max(320, Math.floor(clientW * scale));
            const h = Math.max(180, Math.floor(clientH * scale));
            if (canvas.width !== w || canvas.height !== h) {
              if (canvas.width !== w) canvas.width = w;
              if (canvas.height !== h) canvas.height = h;
              gl.viewport(0, 0, w, h);
            }
          } catch {
            // ignore
          }
        };

        let ro: ResizeObserver | undefined;
        if (typeof ResizeObserver !== 'undefined') {
          try {
            ro = new ResizeObserver(() => { sizeDirty = true; });
            ro.observe(canvas);
          } catch {
            // ignore
          }
        }

        const vertShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
        const fragShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
        if (!vertShader || !fragShader) return;

        const program = gl.createProgram();
        if (!program) return;

        gl.attachShader(program, vertShader);
        gl.attachShader(program, fragShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.deleteProgram(program);
          return;
        }
        gl.useProgram(program);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const posLoc = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const uTime = gl.getUniformLocation(program, 'u_time');
        const uRes = gl.getUniformLocation(program, 'u_resolution');
        const uBg = gl.getUniformLocation(program, 'u_bg_color');
        const uAccent = gl.getUniformLocation(program, 'u_accent_color');
        const uAccent2 = gl.getUniformLocation(program, 'u_accent2_color');

        // Theme color management with smooth interpolation
        const getThemeColors = (themeId: string) => {
          const found = THEMES.find(t => t.id === themeId) || THEMES[0];
          return {
            bg: [...found.bgRgb] as [number, number, number],
            accent: [...found.accentRgb] as [number, number, number],
            accent2: [...found.accent2Rgb] as [number, number, number],
          };
        };

        const initialTheme = typeof document !== 'undefined' ? (document.documentElement.getAttribute('data-theme') || 'cosmic') : 'cosmic';
        const current = getThemeColors(initialTheme);
        let target = getThemeColors(initialTheme);

        // Watch for data-theme changes on documentElement
        const observer = new MutationObserver(() => {
          const nextTheme = document.documentElement.getAttribute('data-theme') || 'cosmic';
          target = getThemeColors(nextTheme);
        });
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme'],
        });

        let raf = 0;
        let isVisible = !document.hidden;
        let lastFrameTime = performance.now();
        let elapsed = 0;

        const onVisibilityChange = () => {
          isVisible = !document.hidden;
          if (isVisible && !raf && !cancelled) {
            lastFrameTime = performance.now();
            raf = requestAnimationFrame(render);
          }
        };
        document.addEventListener('visibilitychange', onVisibilityChange);

        const render = () => {
          try {
            if (cancelled || !isVisible || gl.isContextLost()) {
              raf = 0;
              return;
            }

            const now = performance.now();
            // Throttle ambient silk shader to ~24fps to free GPU headroom for 60/120fps scrolling & hovers
            if (now - lastFrameTime < 41) {
              raf = requestAnimationFrame(render);
              return;
            }
            const dt = Math.min((now - lastFrameTime) * 0.001, 0.1);
            lastFrameTime = now;

            // Smooth exponential color morph towards target theme
            const colorFactor = 1.0 - Math.exp(-6.0 * dt);
            for (let i = 0; i < 3; i++) {
              current.bg[i] = lerp(current.bg[i], target.bg[i], colorFactor);
              current.accent[i] = lerp(current.accent[i], target.accent[i], colorFactor);
              current.accent2[i] = lerp(current.accent2[i], target.accent2[i], colorFactor);
            }

            elapsed = (elapsed + dt) % (10 * Math.PI / 0.16);
            if (sizeDirty) {
              syncSize();
              sizeDirty = false;
            }
            gl.uniform1f(uTime, elapsed);
            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform3fv(uBg, current.bg);
            gl.uniform3fv(uAccent, current.accent);
            gl.uniform3fv(uAccent2, current.accent2);

            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            if (!canvas.style.opacity) canvas.style.opacity = '1';

            raf = requestAnimationFrame(render);
          } catch {
            raf = 0;
          }
        };

        if (isVisible) {
          raf = requestAnimationFrame(render);
        }

        cleanupGl = () => {
          try {
            if (raf) cancelAnimationFrame(raf);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            canvas.removeEventListener('webglcontextlost', onContextLost);
            observer.disconnect();
            ro?.disconnect();
          } catch {
            // ignore
          }
        };
      } catch {
        // If WebGL is completely disabled or unsupported, fail silently to CSS background
      }
    };

    // Defer WebGL init after first paint / idle on desktop so it doesn't compete with LCP
    const scheduleAfterPaint = () => {
      if (cancelled) return;
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(initWebGL, { timeout: 1000 });
      } else {
        timerId = setTimeout(initWebGL, 100);
      }
    };

    rafInitId = requestAnimationFrame(() => {
      rafInitId = requestAnimationFrame(scheduleAfterPaint);
    });

    return () => {
      cancelled = true;
      if (rafInitId !== undefined) cancelAnimationFrame(rafInitId);
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) clearTimeout(timerId);
      cleanupGl?.();
    };
  }, []);

  return (
    <div className="shader-bg" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
