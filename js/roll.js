/* Rolling headline.
   A vertical strip of alternating solid / outline copies of one word, wrapped on a
   horizontal cylinder. The roll phase shifts from left to right, so the word breaks
   into a wave, and letters squash flat at the top and bottom of the band. */
(function () {
  const VERT = `#version 300 es
  in vec2 p; out vec2 uv; void main(){ uv = p; gl_Position = vec4(p,0.,1.); }`;
  const FRAG = `#version 300 es
  precision highp float;
  in vec2 uv; out vec4 o;
  uniform sampler2D tex; uniform vec2 px; uniform float phase, span, lod; uniform vec3 ink;
  const float SLOT = 1.815, FILL = .945, PERSP = .035, HALF = 1.5707963;
  float cover(vec2 p){
    float y = clamp(p.y,-1.,1.);
    float th = asin(y), z = cos(th);
    float x = .5 + .5 * p.x / (1. - PERSP * (1. - z));
    if (x < 0. || x > 1.) return 0.;
    float s = mix(x, smoothstep(0.,1.,x), .55);
    float a = (th - span * s + phase) / SLOT + .5;
    float k = floor(a);
    // Squash the whole word between its own edges, so letters flatten at the band and are never sliced.
    float lo = (k - .5) * SLOT + span * s - phase;
    float y0 = sin(clamp(lo, -HALF, HALF)), y1 = sin(clamp(lo + SLOT, -HALF, HALF));
    if (y1 - y0 < .004) return 0.;
    float f = ((y - y0) / (y1 - y0) - .5) / FILL + .5;
    if (f < 0. || f > 1.) return 0.;
    vec2 t = textureLod(tex, vec2(x, 1. - f), lod).rg;
    return mod(k, 2.) < .5 ? t.r : t.g;
  }
  void main(){
    float c = 0.;
    for (int i = 0; i < 8; i++) for (int j = 0; j < 2; j++)
      c += cover(uv + (vec2(float(j)*.5+.25, (float(i)+.5)/8.) - .5) * 2. / px);
    c /= 16.;
    o = vec4(ink * c, c);
  }`;

  class Roll {
    constructor(canvas, opt) {
      this.c = canvas;
      this.o = Object.assign({ span: 3.0, phase: 0, font: '800 200px "Archivo Roll"', line: 1.5, ink: [0.067, 0.067, 0.067] }, opt);
      this.phase = this.o.phase;
      const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
      if (!gl) throw new Error('no webgl2');
      const prog = gl.createProgram();
      [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([t, src]) => {
        const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(prog, s);
      });
      gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      this.u = {}; ['px', 'phase', 'span', 'lod', 'ink'].forEach(n => this.u[n] = gl.getUniformLocation(prog, n));
      this.tex = gl.createTexture();
      this.resize();
      new ResizeObserver(() => this.resize()).observe(canvas);
    }
    resize() {
      const r = this.c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(this.c.clientWidth * d), h = Math.round(this.c.clientHeight * d);
      if (!w || !h || (w === this.w && h === this.h && this.word === this.o.word)) return;
      this.w = this.c.width = w; this.h = this.c.height = h; this.d = d;
      this.paint(); this.draw();
    }
    paint() {
      // Red channel: solid word. Green channel: outlined word.
      const gl = this.gl, W = 2400, H = Math.round(Math.min(1024, W * (this.h / this.w) * 1.7));
      this.word = this.o.word;
      const make = outline => {
        const k = document.createElement('canvas'); k.width = W; k.height = H;
        const x = k.getContext('2d', { willReadFrequently: true });
        x.font = this.o.font;
        const m = x.measureText(this.word);
        const iw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, ih = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const css = this.w / this.d, line = this.o.line * Math.max(1, css / 700) * W / css, pad = line / 2 + 2;
        const sx = (W - pad * 2) / iw, sy = (H - pad * 2) / ih;
        x.setTransform(sx, 0, 0, sy, pad + m.actualBoundingBoxLeft * sx, pad + m.actualBoundingBoxAscent * sy);
        x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = 'miter'; x.miterLimit = 3;
        if (outline) { x.lineWidth = line / Math.sqrt(sx * sy); x.strokeText(this.word, 0, 0); }
        else x.fillText(this.word, 0, 0);
        return x.getImageData(0, 0, W, H).data;
      };
      const a = make(false), b = make(true), buf = new Uint8Array(W * H * 2);
      for (let i = 0, n = W * H; i < n; i++) { buf[i * 2] = a[i * 4 + 3]; buf[i * 2 + 1] = b[i * 4 + 3]; }
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, W, H, 0, gl.RG, gl.UNSIGNED_BYTE, buf);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.lod = Math.max(0, Math.log2(W / this.w) - .3);
    }
    draw() {
      const gl = this.gl, u = this.u;
      gl.viewport(0, 0, this.w, this.h);
      gl.uniform2f(u.px, this.w, this.h); gl.uniform1f(u.phase, this.phase); gl.uniform1f(u.span, this.o.span);
      gl.uniform1f(u.lod, this.lod); gl.uniform3fv(u.ink, this.o.ink);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  Roll.CYCLE = 1.815 * 2; // phase distance after which the picture repeats
  window.Roll = Roll;
})();
