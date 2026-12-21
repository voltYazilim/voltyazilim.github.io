// A closed tube swept along three different paths. The studio reflections and
// the grooves are calculated in the shader; no environment maps or libraries.
(() => {
  const canvas = document.querySelector('#sculpture');
  const stage = canvas.parentElement;
  const label = stage.querySelector('output');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const names = ['Relay knot', 'Double loop', 'Phase shift'];
  let shape = 0, yaw = 0, pitch = 0, spin = 0, frame, drag;
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) return;
  // Keep the poster and the rest of the page usable if the GPU is reclaimed.
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    stage.classList.remove('ready');
  });
  const program = gl.createProgram();
  function shader(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(gl.VERTEX_SHADER, `
    attribute vec3 position, normal, tangent;
    attribute float along;
    uniform vec3 angle;
    uniform vec2 scale;
    varying vec3 n,t,p;
    varying float u;
    vec3 rotate(vec3 v) {
      vec3 c=cos(angle), s=sin(angle);
      v.xz=mat2(c.x,s.x,-s.x,c.x)*v.xz;
      v.yz=mat2(c.y,s.y,-s.y,c.y)*v.yz;
      v.xy=mat2(c.z,s.z,-s.z,c.z)*v.xy;
      return v;
    }
    void main(){
      n=rotate(normal); t=rotate(tangent); p=rotate(position); u=along;
      gl_Position=vec4(p.xy*scale,-p.z*.2,1.);
    }`);
  shader(gl.FRAGMENT_SHADER, `
    precision highp float;
    varying vec3 n,t,p;
    varying float u;
    float panel(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
    void main(){
      float f=fract(u*126.);
      float side=smoothstep(.31,.49,abs(f-.5));
      float seam=smoothstep(.44,.495,abs(f-.5));
      vec3 N=normalize(n+normalize(t)*(side*.45+.025)*sign(f-.5));
      vec3 R=reflect(normalize(vec3(p.xy*.105,-1.)),N);
      float h=R.y-.24*R.x+.12*R.z;
      float v=.035+.29*smoothstep(-1.,-.23,h)+.7*smoothstep(.03,.72,h);
      v+=.68*panel(h,-.75,-.40,.14)+.67*panel(h,.15,.29,.055);
      v*=1.-.93*panel(h,-.27,.08,.035);
      v*=1.-.87*panel(R.x+.15*R.y,.32,.69,.075);
      v+=.93*panel(R.x,-.91,-.8,.042)+.6*panel(R.x,.85,.94,.04);
      v*=.75+.25*smoothstep(-1.,.95,p.z);
      vec3 color=vec3(v*.98,v,v*1.02);
      if(u>.142857 && u<.238095){
        float lamp=clamp(.59+.44*N.y+.23*N.z-.22*N.x,0.,1.);
        color=vec3(1.,.29,.018)*(.42+.75*lamp)+vec3(.44,.69,.7)*pow(max(v-.54,0.),3.);
      }
      color*=1.-.78*seam;
      color+=.038*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5);
      gl_FragColor=vec4(color,1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  ['position','normal','tangent','along'].forEach((key,i) => {
    const loc = gl.getAttribLocation(program,key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,i===3?1:3,gl.FLOAT,false,40,i*12);
  });
  const angles=gl.getUniformLocation(program,'angle'), scale=gl.getUniformLocation(program,'scale');
  const {sin,cos,PI}=Math;
  const path = a => {
    if (shape===1) return [2.48*cos(a),1.67*sin(2*a),1.06*sin(a)];
    if (shape===2) return [2.2*cos(a),2.2*sin(a),1.38*sin(4*a)];
    return [sin(a)+2*sin(2*a),cos(a)-2*cos(2*a),-1.04*sin(3*a)];
  };
  const unit = a => a.map(x=>x/Math.hypot(...a));
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
  const steps=126*6, sides=48;
  const vertices=new Float32Array((steps+1)*(sides+1)*10);
  const indices=new Uint16Array(steps*sides*6);
  let k=0;
  for(let i=0;i<steps;i++) for(let j=0;j<sides;j++) {
    const a=i*(sides+1)+j,b=a+sides+1;
    indices.set([a,b,a+1,b,b+1,a+1],k); k+=6;
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  function sculpt(){
    let offset=0;
    for(let i=0;i<=steps;i++) {
      const a=i/steps*2*PI, center=path(a), prev=path(a-.001);
      const t=unit(path(a+.001).map((x,j)=>x-prev[j]));
      const b=unit(cross(t,[0,0,1])), c=cross(t,b);
      const r=[.69,.78,.73][shape]-(i%6===0?.038:0);
      for(let j=0;j<=sides;j++) {
        const q=j/sides*2*PI;
        for(let d=0;d<3;d++) {
          const n=b[d]*cos(q)+c[d]*sin(q);
          vertices[offset+d]=center[d]+n*r;
          vertices[offset+3+d]=n;
          vertices[offset+6+d]=t[d];
        }
        vertices[offset+9]=i/steps; offset+=10;
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  }
  function draw(){
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(angles,yaw,pitch,spin+[-.35,.48,.1][shape]);
    const s=[.267,.298,.285][shape];
    gl.uniform2f(scale,s,s*canvas.width/canvas.height);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  }
  function resize(){
    canvas.width=Math.min(1500,canvas.clientWidth*2);
    canvas.height=Math.min(1500,canvas.clientHeight*2);
    gl.viewport(0,0,canvas.width,canvas.height);
    draw();
  }
  function change(step){
    cancelAnimationFrame(frame);
    shape=(shape+step+names.length)%names.length;
    yaw=pitch=spin=0;
    sculpt();
    label.textContent=`0${shape+1} / 03 — ${names[shape]}`;
    const start=performance.now();
    function turn(now){
      const left=reduced.matches?0:Math.max(0,1-(now-start)/560);
      spin=step*left**3; draw();
      if(left) frame=requestAnimationFrame(turn);
    }
    frame=requestAnimationFrame(turn);
  }
  stage.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>change(Number(b.dataset.step)));
  canvas.onpointerdown=e=>{
    cancelAnimationFrame(frame);
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onlostpointercapture=()=>{ drag=null; };
  canvas.onpointermove=e=>{
    if (!drag) return;
    yaw=drag.yaw+(e.clientX-drag.x)*.009;
    pitch=drag.pitch+(e.clientY-drag.y)*.009;
    cancelAnimationFrame(frame); frame=requestAnimationFrame(draw);
  };
  canvas.onkeydown=e=>{
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    yaw += e.key === 'ArrowRight' ? 0.2 : e.key === 'ArrowLeft' ? -0.2 : 0;
    pitch += e.key === 'ArrowDown' ? 0.2 : e.key === 'ArrowUp' ? -0.2 : 0;
    draw();
  };
  sculpt(); resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  stage.classList.add('ready');
})();
