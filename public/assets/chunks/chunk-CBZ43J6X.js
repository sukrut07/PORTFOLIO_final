import{a as yo,b as Zt}from"./chunk-M5B5QRPP.js";import{b as mt,c as Qt}from"./chunk-NBXT3XRR.js";Qt();var Qe=mt(yo());var uo=mt(Zt()),bo=2400,io=5,Jt=2.6,Ct=7.5,Ro=.56,co=24,Uo={focus:0,part:1,none:2},No={dots:0,dashes:.45,lines:1},Oo={depth:0,along:1,across:2},Bo=[0,.75,.35],wo=[[0,0,0,0],[1.9,-4.6,-.08,2.4],[-1.05,2,.12,4.1]],Xo=[1,.5,.55],$o=Math.PI/180,Go=1/(2*Math.tan(Ro/2)),Ze=`#version 300 es
precision highp float;
`,zo=`
uniform float uTime;
uniform float uTwist;
uniform float uRoll;
uniform float uWaves;
uniform float uWidth;
uniform float uRibbon;
uniform mat3 uOrient;
uniform float uScale;
uniform vec4 uPlace;
uniform float uVolume;

float hash11(float n) {
  return fract(sin(n * 91.3458) * 47453.5453);
}

vec3 centerLocal(float s) {
  float t = uTime;
  float ph = uPlace.w;
  float x = s * ${co.toFixed(1)};
  float y = uWaves * (0.52 * sin(x * 0.43 + t * 0.31 + ph) + 0.26 * sin(x * 0.79 - t * 0.23 + 1.3 + ph * 0.7)) + uPlace.x + x * uPlace.z;
  float z = uWaves * 0.65 * sin(x * 0.33 + t * 0.19 + 0.7 + ph * 1.3) + uPlace.y;
  return vec3(x, y, z);
}

float twistAt(float s, float layer) {
  float x = s * ${co.toFixed(1)};
  return uTwist * 0.483 * x + uRoll + uPlace.w * 0.6 + layer * uVolume * 0.42 + 0.5 * sin(x * 0.26 + uTime * 0.27 + uPlace.w);
}

vec3 ribbonPoint(float s, float v, float n, float layer, out vec3 normal) {
  vec3 c0 = centerLocal(s);
  vec3 c1 = centerLocal(s + 0.004);
  vec3 tangent = normalize(c1 - c0);
  vec3 up = vec3(0.0, 1.0, 0.0);
  vec3 n0 = normalize(up - tangent * dot(up, tangent));
  vec3 b0 = cross(tangent, n0);
  float th = twistAt(s, layer);
  vec3 across = cos(th) * n0 + sin(th) * b0;
  vec3 sheet = -sin(th) * n0 + cos(th) * b0;
  float halfWidth = uWidth * (0.78 + 0.22 * cos(s * 3.14159));
  vec3 local = c0 + across * v * halfWidth + sheet * (n + layer * uVolume * 0.16) * halfWidth;
  normal = uOrient * sheet;
  return uOrient * (local * uScale);
}
`,Ho=`${Ze}
${zo}
uniform mat4 uViewProj;
uniform vec3 uEye;
uniform vec2 uViewport;
uniform float uDpr;
uniform float uFibers;
uniform float uDots;
uniform float uFlow;
uniform float uSize;
uniform float uFocus;
uniform float uDof;
uniform float uMaxCoc;
uniform float uFocal;
uniform float uIntro;
uniform vec4 uPulse;
uniform vec4 uHover;
uniform float uPart;
uniform float uDotLength;
uniform float uSparkle;
uniform float uDepthSpread;
uniform float uGain;
uniform float uTips;
uniform float uTint;
uniform float uGradient;
uniform float uFold;

out vec2 vLocal;
out float vRadius;
out float vSegment;
out vec3 vLight;
out float vTint;

vec3 project(vec3 world, out float depth) {
  vec4 clip = uViewProj * vec4(world, 1.0);
  depth = clip.w;
  vec2 ndc = clip.xy / clip.w;
  return vec3((ndc * 0.5 + 0.5) * uViewport, clip.w);
}

vec2 part(vec2 px) {
  if (uPart <= 0.0 || uHover.w <= 0.0) return px;
  vec2 away = px - uHover.xy;
  float dist = length(away);
  float radius = uHover.z;
  float push = uPart * uHover.w * radius * 0.55 * exp(-dist * dist / (radius * radius));
  return px + away / max(dist, 1e-3) * push * smoothstep(0.0, radius * 0.25, dist);
}

void main() {
  int perFiber = int(uDots);
  int fiber = gl_InstanceID / perFiber;
  int bead = gl_InstanceID - fiber * perFiber;
  float fi = float(fiber);
  float fk = float(bead);

  float seed = hash11(fi * 1.731 + uRibbon * 17.0);
  float s = fract((fk + uFlow + seed * uDots) / uDots) - 0.5;
  float sNext = s + 1.0 / uDots;
  float layer = mod(fi, 3.0) - 1.0;
  float slot = floor(fi / 3.0);
  float perLayer = max(floor(uFibers / 3.0), 1.0);
  float v = ((slot + 0.5) / perLayer) * 2.0 - 1.0 + (hash11(fi * 3.113 + 4.0) - 0.5) * (1.6 / perLayer) + layer * 0.12 / perLayer;
  float depthOffset = (hash11(fi * 7.919 + 2.0) - 0.5) * uDepthSpread * (0.35 + 6.0 * s * s);

  vec3 normal;
  vec3 world = ribbonPoint(s, v, depthOffset, layer, normal);
  vec3 nextNormal;
  vec3 nextWorld = ribbonPoint(sNext, v, depthOffset, layer, nextNormal);

  float depth;
  vec3 p0 = project(world, depth);
  float nextDepth;
  vec3 p1 = project(nextWorld, nextDepth);
  vec2 px = part(p0.xy);
  vec2 pxNext = part(p1.xy);

  float baseRadius = max(0.5 * uSize * uDpr * uFocal / max(depth, 0.1), 0.45);
  float coc = min(uDof * abs(1.0 - uFocus / max(depth, 0.1)) * uViewport.y * 0.035, uMaxCoc * uDpr);
  float radius = baseRadius + coc;
  float spill = max(10.0 * uDpr, baseRadius);
  float energy = pow(baseRadius / min(radius, spill), 1.25) * pow(min(1.0, spill / radius), 2.0);

  vec3 toEye = normalize(uEye - world);
  float facing = abs(dot(normalize(normal), toEye));
  float focalPx = uViewport.y * ${Go.toFixed(5)} / max(depth, 0.1);
  float widthPx = 2.0 * uWidth * uScale * focalPx;
  float stack = (widthPx * facing + 2.0 * baseRadius) / (widthPx + 2.0 * baseRadius);
  float spacingFace = length(nextWorld - world) * focalPx;
  float trail = (length(p1.xy - p0.xy) + 2.0 * baseRadius) / (spacingFace + 2.0 * baseRadius);
  float crowd = sqrt(clamp(stack * trail, 0.002, 1.0));
  float fold = pow(1.0 - facing, 6.0) * uFold;
  float endFade = smoothstep(0.5, 0.4, abs(s)) * smoothstep(1.6, 4.2, depth);
  float tipEnd = mix(0.6, 0.06 + 0.26 * hash11(fi * 9.137 + uPlace.w * 3.0), uTips);
  float tip = exp(-pow((s - tipEnd) / 0.0065, 2.0)) * uTips;
  endFade *= smoothstep(tipEnd + 0.003, tipEnd - 0.001, s);
  float appear = smoothstep(0.0, 0.12, uIntro * 1.3 - (s + 0.5) - seed * 0.12);
  float twinklePhase = hash11(fi * 13.7 + fk * 0.917 + uRibbon * 3.0);
  float twinkle = pow(max(sin(uTime * (1.2 + 2.6 * twinklePhase) * 3.0 + twinklePhase * 61.0), 0.0), 36.0) * uSparkle * (1.0 - 0.85 * uDotLength);
  float pulseGap = abs(s - uPulse.x) - uPulse.y * 0.42;
  float pulse = uPulse.z * exp(-pulseGap * pulseGap / 0.0018) * (abs(uPulse.w - uRibbon) < 0.5 ? 1.0 : 0.35);
  float strength = mix(0.45, 1.0, hash11(fi * 5.37 + 1.0)) * mix(1.0, 0.72, abs(layer) * uVolume);
  float intensity = energy * crowd * strength * endFade * appear * 0.8 * uGain * (1.0 + fold * 7.0 + twinkle * 5.0 + pulse * 4.0 + tip * 7.0);
  float highlight = clamp(fold * 0.55 + twinkle + pulse + tip, 0.0, 1.0);

  vec2 segment = (pxNext - px) * uDotLength;
  float segmentLength = length(segment);
  intensity *= mix(1.0, (2.0 * radius) / (segmentLength + 2.0 * radius) * 1.6, uDotLength);
  vec2 axis = segmentLength > 1e-3 ? segment / segmentLength : vec2(1.0, 0.0);
  vec2 perp = vec2(-axis.y, axis.x);
  vec2 corner = vec2(gl_VertexID == 1 || gl_VertexID == 3 ? 1.0 : 0.0, gl_VertexID >= 2 ? 1.0 : 0.0);
  float along = mix(-radius, segmentLength + radius, corner.x);
  float across = mix(-radius, radius, corner.y);
  vec2 position = px + axis * along + perp * across;

  vLocal = vec2(along, across);
  vRadius = radius;
  vSegment = segmentLength;
  vLight = vec3(intensity, highlight, coc / max(radius, 1e-3));
  float depthTint = clamp(uTint + smoothstep(uFocus, uFocus + 5.0, depth) * 0.5, 0.0, 1.0);
  vTint = uGradient < 0.5 ? depthTint : uGradient < 1.5 ? smoothstep(-0.42, 0.42, s) : clamp(v * 0.5 + 0.5, 0.0, 1.0);
  if (intensity < 0.0005) position = vec2(-1e4);
  gl_Position = vec4(position / uViewport * 2.0 - 1.0, 0.0, 1.0);
}`,Vo=`${Ze}
uniform mat4 uViewProj;
uniform vec2 uViewport;
uniform float uDpr;
uniform float uTime;
uniform float uSize;
uniform float uFocus;
uniform float uDof;
uniform float uMaxCoc;
uniform float uFocal;
uniform float uIntro;
uniform float uSparkle;
uniform float uScale;
uniform float uGradient;
uniform float uGain;

out vec2 vLocal;
out float vRadius;
out float vSegment;
out vec3 vLight;
out float vTint;

float hash11(float n) {
  return fract(sin(n * 91.3458) * 47453.5453);
}

void main() {
  float id = float(gl_InstanceID);
  vec3 seed = vec3(hash11(id * 1.37 + 0.3), hash11(id * 2.91 + 1.7), hash11(id * 4.17 + 2.9));
  vec3 box = vec3(9.0, 5.4, 6.0);
  vec3 p = (seed - 0.5) * box;
  p.z -= 0.6;
  p += 0.18 * vec3(sin(uTime * 0.21 + seed.x * 40.0), sin(uTime * 0.17 + seed.y * 40.0), sin(uTime * 0.13 + seed.z * 40.0));
  p *= mix(1.0, uScale, 0.5);
  vec4 clip = uViewProj * vec4(p, 1.0);
  float depth = clip.w;
  vec2 px = (clip.xy / clip.w * 0.5 + 0.5) * uViewport;
  float size = uSize * mix(0.5, 1.4, hash11(id * 7.7));
  float baseRadius = max(0.5 * size * uDpr * uFocal / max(depth, 0.1), 0.45);
  float coc = min(uDof * abs(1.0 - uFocus / max(depth, 0.1)) * uViewport.y * 0.035, uMaxCoc * uDpr * 1.6);
  float radius = baseRadius + coc;
  float spill = max(10.0 * uDpr, baseRadius);
  float energy = pow(baseRadius / min(radius, spill), 0.9) * pow(min(1.0, spill / radius), 2.0);
  float twinkle = pow(max(sin(uTime * (0.8 + 1.6 * seed.y) * 2.0 + seed.z * 50.0), 0.0), 8.0);
  float intensity = energy * (0.35 + 0.65 * twinkle) * mix(0.4, 1.0, seed.x) * smoothstep(0.3, 1.0, uIntro) * (depth > 0.2 ? 1.0 : 0.0);
  vec2 corner = vec2(gl_VertexID == 1 || gl_VertexID == 3 ? 1.0 : 0.0, gl_VertexID >= 2 ? 1.0 : 0.0) * 2.0 - 1.0;
  vec2 position = px + corner * radius;
  vLocal = corner * radius;
  vRadius = radius;
  vSegment = 0.0;
  vLight = vec3(intensity * 0.8 * uGain, 0.3 + 0.6 * twinkle * uSparkle, coc / max(radius, 1e-3));
  vTint = uGradient < 0.5 ? 0.45 + 0.55 * seed.y : seed.y;
  gl_Position = vec4(position / uViewport * 2.0 - 1.0, 0.0, 1.0);
}`,Eo=`${Ze}
uniform vec3 uGlowColor;
uniform vec3 uLineColor;
uniform vec3 uSecondaryColor;
in vec2 vLocal;
in float vRadius;
in float vSegment;
in vec3 vLight;
in float vTint;
out vec4 outColor;
void main() {
  float along = clamp(vLocal.x, 0.0, vSegment);
  float d = length(vec2(vLocal.x - along, vLocal.y));
  float rho = d / max(vRadius, 1e-3);
  if (rho > 1.0) discard;
  float soft = clamp(2.6 / max(vRadius, 1e-3), 0.14, 1.0);
  float disk = 1.0 - smoothstep(1.0 - soft, 1.0, rho);
  float bokeh = disk * (0.94 + 0.08 * smoothstep(0.55, 0.95, rho));
  float core = exp(-rho * rho * 3.2);
  float shape = mix(core, bokeh, smoothstep(0.25, 0.7, vLight.z));
  vec3 color = mix(mix(uGlowColor, uSecondaryColor, vTint), uLineColor, vLight.y);
  outColor = vec4(color * shape * vLight.x, shape * vLight.x);
}`,eo=`${Ze}
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`,Wo=`${Ze}
uniform sampler2D uSource;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
vec3 pick(vec2 uv) {
  vec3 c = texture(uSource, uv).rgb;
  float peak = max(max(c.r, c.g), c.b);
  return c * smoothstep(0.35, 1.2, peak);
}
void main() {
  vec2 o = uTexel;
  vec3 c = pick(vUv + vec2(-o.x, -o.y)) + pick(vUv + vec2(o.x, -o.y)) + pick(vUv + vec2(-o.x, o.y)) + pick(vUv + vec2(o.x, o.y));
  outColor = vec4(c * 0.25, 1.0);
}`,Yo=`${Ze}
uniform sampler2D uSource;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 o = uTexel;
  vec3 c = texture(uSource, vUv).rgb * 4.0;
  c += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb;
  c += texture(uSource, vUv + vec2(o.x, -o.y)).rgb;
  c += texture(uSource, vUv + vec2(-o.x, o.y)).rgb;
  c += texture(uSource, vUv + vec2(o.x, o.y)).rgb;
  outColor = vec4(c / 8.0, 1.0);
}`,qo=`${Ze}
uniform sampler2D uSource;
uniform vec2 uTexel;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 o = uTexel;
  vec3 c = texture(uSource, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
  c += texture(uSource, vUv + vec2(-o.x, o.y)).rgb * 2.0;
  c += texture(uSource, vUv + vec2(0.0, o.y * 2.0)).rgb;
  c += texture(uSource, vUv + vec2(o.x, o.y)).rgb * 2.0;
  c += texture(uSource, vUv + vec2(o.x * 2.0, 0.0)).rgb;
  c += texture(uSource, vUv + vec2(o.x, -o.y)).rgb * 2.0;
  c += texture(uSource, vUv + vec2(0.0, -o.y * 2.0)).rgb;
  c += texture(uSource, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
  outColor = vec4(c / 12.0, 1.0);
}`,jo=`${Ze}
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform float uGlow;
uniform float uBrightness;
uniform float uLightMode;
uniform float uGrain;
uniform float uVignette;
uniform float uFrame;
uniform vec2 uView;
uniform float uDpr;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

void main() {
  vec4 scene = texture(uScene, vUv);
  vec3 bloom = texture(uBloom, vUv).rgb;
  vec3 light = (scene.rgb + bloom * uGlow) * uBrightness;
  float reach = max(uVignette * 0.3, 1e-4);
  float mask = uVignette > 0.0 ? smoother(vUv.x / reach) * smoother((1.0 - vUv.x) / reach) * smoother(vUv.y / reach) * smoother((1.0 - vUv.y) / reach) : 1.0;
  vec2 cell = floor(vUv * uView / max(uDpr, 1.0));
  float grain = hash(cell + uFrame * 17.31) + hash(cell * 1.31 + uFrame * 3.7 + 9.1) - 1.0;
  if (uLightMode > 0.5) {
    float amount = scene.a * uBrightness;
    float ink = (1.0 - exp(-amount * 1.5)) * mask;
    ink = clamp(ink * (1.0 + grain * uGrain * 2.0), 0.0, 1.0);
    vec3 hue = clamp(scene.rgb / max(scene.a, 1e-4), 0.0, 1.0);
    vec3 tone = hue * mix(1.0, 0.72, clamp(amount * 0.35, 0.0, 1.0));
    outColor = vec4(tone * ink, ink);
    return;
  }
  vec3 color = (1.0 - exp(-light * 1.25)) * mask;
  float peak = max(color.r, max(color.g, color.b));
  color = max(color + grain * uGrain * (0.25 + 0.75 * sqrt(peak)), 0.0);
  outColor = vec4(color, max(color.r, max(color.g, color.b)));
}`,Ko=["uTime","uTwist","uRoll","uWaves","uWidth","uRibbon","uOrient","uScale","uPlace","uVolume"],Qo=[...Ko,"uViewProj","uEye","uViewport","uDpr","uFibers","uDots","uFlow","uSize","uFocus","uDof","uMaxCoc","uFocal","uIntro","uPulse","uHover","uPart","uDotLength","uSparkle","uDepthSpread","uGain","uTips","uTint","uGradient","uFold","uGlowColor","uLineColor","uSecondaryColor"],Zo=["uViewProj","uViewport","uDpr","uTime","uSize","uFocus","uDof","uMaxCoc","uFocal","uIntro","uSparkle","uScale","uGradient","uGain","uGlowColor","uLineColor","uSecondaryColor"],so=["uSource","uTexel"],Jo=["uScene","uBloom","uGlow","uBrightness","uLightMode","uGrain","uVignette","uFrame","uView","uDpr"],ce=(t,e,l)=>Math.min(l,Math.max(e,t)),To=(t,e,l)=>{let s=t.createShader(e);return s?(t.shaderSource(s,l),t.compileShader(s),t.getShaderParameter(s,t.COMPILE_STATUS)?s:(t.deleteShader(s),null)):null},vt=(t,e,l,s)=>{let i=To(t,t.VERTEX_SHADER,e),m=To(t,t.FRAGMENT_SHADER,l),v=t.createProgram();if(!i||!m||!v)return null;if(t.attachShader(v,i),t.attachShader(v,m),t.linkProgram(v),t.deleteShader(i),t.deleteShader(m),!t.getProgramParameter(v,t.LINK_STATUS))return t.deleteProgram(v),null;let T={};for(let D of s)T[D]=t.getUniformLocation(v,D);return{program:v,uniforms:T}},er=(t,e,l,s)=>{let i=1/Math.tan(t/2),m=1/(l-s);return[i/e,0,0,0,0,i,0,0,0,0,(s+l)*m,-1,0,0,2*s*l*m,0]},tr=(t,e)=>{let l=new Array(16);for(let s=0;s<4;s+=1)for(let i=0;i<4;i+=1)l[s*4+i]=t[i]*e[s*4]+t[4+i]*e[s*4+1]+t[8+i]*e[s*4+2]+t[12+i]*e[s*4+3];return l},or=(t,e,l)=>{let s=Math.cos(t),i=Math.sin(t),m=Math.cos(e),v=Math.sin(e),T=Math.cos(l),D=Math.sin(l),S=[s,0,-i,0,1,0,i,0,s],B=[1,0,0,0,m,v,0,-v,m],P=[T,D,0,-D,T,0,0,0,1],C=(A,y)=>{let b=new Array(9);for(let F=0;F<3;F+=1)for(let J=0;J<3;J+=1)b[F*3+J]=A[J]*y[F*3]+A[3+J]*y[F*3+1]+A[6+J]*y[F*3+2];return b};return C(P,C(B,S))},rr=(t,e)=>[t[0]*e[0]+t[3]*e[1]+t[6]*e[2],t[1]*e[0]+t[4]*e[1]+t[7]*e[2],t[2]*e[0]+t[5]*e[1]+t[8]*e[2]],nr=({glowColor:t="#8b5cf6",lineColor:e,secondaryColor:l,gradient:s="depth",speed:i=.5,scale:m=1,rotation:v=18,rollSpeed:T=.15,layers:D=3,waves:S=1,twist:B=1.2,threads:P=72,volume:C=.7,spread:A=1,density:y=1,thickness:b=1,flow:F=.4,fiberStyle:J="dots",tips:ue=0,foldGlow:ve=1,perspective:W=.65,depthOfField:Se=.85,focusDepth:it=0,particles:K=.5,sparkle:Ie=.5,glow:et=.8,brightness:Ut=1,vignette:oo=.3,grain:Nt=.06,mouseInteraction:Ot=!0,hoverEffect:tt="focus",mouseStrength:Bt=1,pulseOnClick:st=!0,intro:ct=!0,lightMode:ot=!1,paused:bt=!1,dpr:ut,...Xt})=>{let Le=(0,Qe.useRef)(null),We=(0,Qe.useRef)(null),wt=(0,Qe.useRef)(null),$t={glowColor:String(t),lineColor:e?String(e):"",secondaryColor:l?String(l):"",gradient:Oo[s]??0,speed:Math.max(0,i),scale:ce(m,.3,3),rotation:v*$o,rollSpeed:T,layers:ce(Math.round(D),1,3),waves:Math.max(0,S),twist:Math.max(0,B),threads:ce(Math.round(P),6,180),volume:ce(C,0,2),spread:ce(A,.2,3),density:ce(y,.2,3),thickness:ce(b,.2,4),flow:F,dotLength:No[J]??0,tips:ce(ue,0,1),foldGlow:ce(ve,0,3),perspective:ce(W,0,1),depthOfField:ce(Se,0,2),focusDepth:ce(it,-1,1),particles:ce(K,0,2),sparkle:ce(Ie,0,2),glow:Math.max(0,et),brightness:Math.max(0,Ut),vignette:ce(oo,0,1),grain:Math.max(0,Nt),mouseInteraction:Ot,hover:Uo[tt]??0,mouseStrength:Math.max(0,Bt),pulseOnClick:st,intro:ct,lightMode:ot,paused:bt,dpr:ut},Ce=(0,Qe.useRef)($t);Ce.current=$t,(0,Qe.useEffect)(()=>{let Ue=Le.current,te=We.current,o=te?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!Ue||!te||!o)return;let Et=!!o.getExtension("EXT_color_buffer_float"),he=vt(o,Ho,Eo,Qo),pe=vt(o,Vo,Eo,Zo),Ne=vt(o,eo,Wo,so),rt=vt(o,eo,Yo,so),Tt=vt(o,eo,qo,so),Fe=vt(o,eo,jo,Jo);if(!he||!pe||!Ne||!rt||!Tt||!Fe)return;let V=Et?o.RGBA16F:o.RGBA8,Oe=()=>({texture:null,framebuffer:o.createFramebuffer(),width:0,height:0}),Ye=(u,p,x)=>{if(u.texture&&u.width===p&&u.height===x)return;u.texture&&o.deleteTexture(u.texture);let w=o.createTexture();o.bindTexture(o.TEXTURE_2D,w),o.texStorage2D(o.TEXTURE_2D,1,V,p,x),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.bindFramebuffer(o.FRAMEBUFFER,u.framebuffer),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,w,0),u.texture=w,u.width=p,u.height=x},xe=Oe(),se=Array.from({length:io},Oe),ge=o.createVertexArray(),qe=document.createElement("canvas");qe.width=1,qe.height=1;let ke=qe.getContext("2d",{willReadFrequently:!0}),je=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,f={time:0,roll:0,flow:0,frame:0,intro:Ce.current.intro&&!je?0:Jt,width:1,height:1,fit:1,colorKey:"",glow:[.55,.36,.96],line:[1,.85,.98],secondary:[.44,.29,.77],pointer:{x:0,y:0,inside:!1},hover:{x:0,y:0,presence:0,placed:!1},look:{x:0,y:0,vx:0,vy:0},focus:Ct+Ce.current.focusDepth*3,pulse:{s:0,age:9,strength:0,ribbon:0},camera:null},oe=0,Be=0,lt=!0,Rt=!0,ft=(u,p)=>{if(!ke||!u)return p;let x=/^[0-9a-f]{3,8}$/i.test(u)?`#${u}`:u;ke.clearRect(0,0,1,1),ke.fillStyle="#000000",ke.fillStyle=x,ke.fillRect(0,0,1,1);let[w,k,I]=ke.getImageData(0,0,1,1).data;return[w/255,k/255,I/255]},g=u=>{let p=`${u.glowColor}|${u.lineColor}|${u.secondaryColor}|${u.lightMode}`;p!==f.colorKey&&(f.colorKey=p,f.glow=ft(u.glowColor,[.55,.36,.96]),f.secondary=u.secondaryColor?ft(u.secondaryColor,f.glow):f.glow.map(x=>x*.8),u.lineColor?f.line=ft(u.lineColor,f.glow):f.line=u.lightMode?f.glow:f.glow.map(x=>x+(1-x)*.72))},H=(u,p,x,w)=>{let k=wo[x],I=k[3],U=u*co,ee=w*(.52*Math.sin(U*.43+p*.31+I)+.26*Math.sin(U*.79-p*.23+1.3+I*.7))+k[0]+U*k[2],fe=w*.65*Math.sin(U*.33+p*.19+.7+I*1.3)+k[1];return[U,ee,fe]},G=u=>{let p=f.width/Math.max(f.height,1),x=[0,0,Ct],w=er(Ro,p,.1,60),k=[1,0,0,0,0,1,0,0,0,0,1,0,-x[0],-x[1],-x[2],1],I=or(u.perspective*.85+f.look.x*.22,.12-f.look.y*.14,u.rotation);return{eye:x,viewProj:tr(w,k),orient:I}},r=(u,p)=>{let x=u.viewProj,w=x[0]*p[0]+x[4]*p[1]+x[8]*p[2]+x[12],k=x[1]*p[0]+x[5]*p[1]+x[9]*p[2]+x[13],I=x[3]*p[0]+x[7]*p[1]+x[11]*p[2]+x[15];return{x:(w/I*.5+.5)*f.width,y:(.5-k/I*.5)*f.height,depth:I}},zt=(u,p,x)=>{let w=f.camera;if(!w)return null;let k=null;for(let I=0;I<u.layers;I+=1)for(let U=0;U<=96;U+=1){let ee=U/96-.5,fe=H(ee,f.time,I,u.waves).map(ie=>ie*u.scale*f.fit),M=rr(w.orient,fe),ye=r(w,M),be=Math.hypot(ye.x-p,ye.y-x);(!k||be<k.gap)&&(k={gap:be,s:ee,ribbon:I,depth:ye.depth})}return k},dt=()=>{let u=Ce.current,p=Math.max(1,Ue.clientWidth),x=Math.max(1,Ue.clientHeight),w=Math.min(u.dpr||window.devicePixelRatio||1,2),k=Math.max(p,x)*w,I=k>bo?w*bo/k:w,U=Math.max(1,Math.round(p*I)),ee=Math.max(1,Math.round(x*I));(te.width!==U||te.height!==ee)&&(te.width=U,te.height=ee),f.width=p,f.height=x,f.fit=ce(p/x/1.5,.6,1),le()},ne=(u,p,x,w)=>{o.bindFramebuffer(o.FRAMEBUFFER,p.framebuffer),o.viewport(0,0,p.width,p.height),o.useProgram(u.program),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,x.texture),o.uniform1i(u.uniforms.uSource,0),o.uniform2f(u.uniforms.uTexel,w[0],w[1]),o.drawArrays(o.TRIANGLES,0,3)},le=()=>{let u=Ce.current;g(u);let p=G(u);f.camera=p;let x=te.height/Math.max(f.height,1),w=u.paused||je?1:ce(f.intro/Jt,0,1),k=1-(1-w)*(1-w)*(1-w);Ye(xe,te.width,te.height),o.bindVertexArray(ge),o.bindFramebuffer(o.FRAMEBUFFER,xe.framebuffer),o.viewport(0,0,te.width,te.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE);let I=Math.round(260*u.density),U=22*ce(Math.sqrt(56e3/(u.threads*I*u.layers)),.45,1),ee=Math.max(.8*u.thickness,.45)**2/.64,fe=Math.pow(u.threads/72*u.density*ee,-.75);o.useProgram(he.program);let M=he.uniforms;o.uniform1f(M.uTime,f.time),o.uniform1f(M.uTwist,u.twist),o.uniform1f(M.uRoll,f.roll),o.uniform1f(M.uWaves,u.waves),o.uniform1f(M.uWidth,.62*u.spread),o.uniformMatrix3fv(M.uOrient,!1,p.orient),o.uniform1f(M.uScale,u.scale*f.fit),o.uniformMatrix4fv(M.uViewProj,!1,p.viewProj),o.uniform3f(M.uEye,p.eye[0],p.eye[1],p.eye[2]),o.uniform2f(M.uViewport,te.width,te.height),o.uniform1f(M.uDpr,x),o.uniform1f(M.uFibers,u.threads),o.uniform1f(M.uDots,I),o.uniform1f(M.uFlow,f.flow),o.uniform1f(M.uSize,1.6*u.thickness),o.uniform1f(M.uFocus,f.focus),o.uniform1f(M.uDof,u.depthOfField),o.uniform1f(M.uMaxCoc,U),o.uniform1f(M.uFocal,Ct),o.uniform1f(M.uIntro,k),o.uniform4f(M.uPulse,f.pulse.s,f.pulse.age,f.pulse.strength,f.pulse.ribbon),o.uniform4f(M.uHover,f.hover.x*x,(f.height-f.hover.y)*x,140*x,f.hover.presence*u.mouseStrength),o.uniform1f(M.uPart,u.hover===1?1:0),o.uniform1f(M.uDotLength,u.dotLength),o.uniform1f(M.uSparkle,u.sparkle),o.uniform1f(M.uDepthSpread,.12),o.uniform1f(M.uVolume,u.volume),o.uniform3f(M.uGlowColor,f.glow[0],f.glow[1],f.glow[2]),o.uniform3f(M.uLineColor,f.line[0],f.line[1],f.line[2]),o.uniform3f(M.uSecondaryColor,f.secondary[0],f.secondary[1],f.secondary[2]),o.uniform1f(M.uTips,u.tips),o.uniform1f(M.uGradient,u.gradient),o.uniform1f(M.uFold,u.foldGlow);for(let E=0;E<u.layers;E+=1){let we=wo[E];o.uniform1f(M.uRibbon,E),o.uniform4f(M.uPlace,we[0],we[1],we[2],we[3]),o.uniform1f(M.uGain,Xo[E]*fe),o.uniform1f(M.uTint,Bo[E]),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,u.threads*I)}let ye=Math.round(420*u.particles);if(ye>0){o.useProgram(pe.program);let E=pe.uniforms;o.uniformMatrix4fv(E.uViewProj,!1,p.viewProj),o.uniform2f(E.uViewport,te.width,te.height),o.uniform1f(E.uDpr,x),o.uniform1f(E.uTime,f.time),o.uniform1f(E.uSize,2.2*u.thickness),o.uniform1f(E.uFocus,f.focus),o.uniform1f(E.uDof,u.depthOfField),o.uniform1f(E.uMaxCoc,22),o.uniform1f(E.uFocal,Ct),o.uniform1f(E.uIntro,k),o.uniform1f(E.uSparkle,u.sparkle),o.uniform1f(E.uScale,u.scale*f.fit),o.uniform1f(E.uGradient,u.gradient),o.uniform1f(E.uGain,1/u.thickness),o.uniform3f(E.uGlowColor,f.glow[0],f.glow[1],f.glow[2]),o.uniform3f(E.uLineColor,f.line[0],f.line[1],f.line[2]),o.uniform3f(E.uSecondaryColor,f.secondary[0],f.secondary[1],f.secondary[2]),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,ye)}o.disable(o.BLEND);let be=u.glow>.001&&!u.lightMode;if(o.bindVertexArray(ge),be){se.forEach((E,we)=>{Ye(E,Math.max(1,Math.round(te.width/2**(we+1))),Math.max(1,Math.round(te.height/2**(we+1))))}),ne(Ne,se[0],xe,[.5/xe.width,.5/xe.height]);for(let E=1;E<io;E+=1)ne(rt,se[E],se[E-1],[1/se[E-1].width,1/se[E-1].height]);o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE);for(let E=io-1;E>0;E-=1)ne(Tt,se[E-1],se[E],[.5/se[E].width,.5/se[E].height]);o.disable(o.BLEND)}o.bindFramebuffer(o.FRAMEBUFFER,null),o.viewport(0,0,te.width,te.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.useProgram(Fe.program);let ie=Fe.uniforms;o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,xe.texture),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,be?se[0].texture:xe.texture),o.uniform1i(ie.uScene,0),o.uniform1i(ie.uBloom,1),o.uniform1f(ie.uGlow,be?u.glow:0),o.uniform1f(ie.uBrightness,u.brightness),o.uniform1f(ie.uLightMode,u.lightMode?1:0),o.uniform1f(ie.uGrain,u.grain),o.uniform1f(ie.uVignette,u.vignette),o.uniform1f(ie.uFrame,f.frame%977),o.uniform2f(ie.uView,te.width,te.height),o.uniform1f(ie.uDpr,x),o.drawArrays(o.TRIANGLES,0,3),o.activeTexture(o.TEXTURE1),o.bindTexture(o.TEXTURE_2D,null),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,null),o.bindVertexArray(null)},Mt=u=>{if(oe=0,!Rt||!lt||document.hidden)return;let p=Ce.current,x=Be?(u-Be)/1e3:1/60,w=Math.min(.05,x);Be=u;let k=!p.paused&&!je;k?(f.frame+=1,f.time+=w*p.speed,f.roll+=w*p.speed*p.rollSpeed,f.flow+=w*p.flow*12,f.intro+=Math.min(x,1)):f.intro<Jt&&(f.intro=Jt),f.pulse.age+=w,f.pulse.strength=Math.max(0,1-f.pulse.age/1.8)**2;let{pointer:I,hover:U,look:ee}=f,fe=p.mouseInteraction&&I.inside&&!je;fe&&!U.placed&&(U.x=I.x,U.y=I.y,U.placed=!0),U.x+=(I.x-U.x)*(1-Math.exp(-w/.08)),U.y+=(I.y-U.y)*(1-Math.exp(-w/.08));let M=fe?1:0;U.presence+=(M-U.presence)*(1-Math.exp(-w/(M>U.presence?.3:.6))),!fe&&U.presence<.001&&(U.placed=!1);let ye=fe?(I.x/f.width-.5)*.5:0,be=fe?(.5-I.y/f.height)*.5:0;ee.vx+=(30*(ye-ee.x)-11*ee.vx)*w,ee.vy+=(30*(be-ee.y)-11*ee.vy)*w,ee.x+=ee.vx*w,ee.y+=ee.vy*w;let ie=Ct+p.focusDepth*3,E=ie;if(fe&&p.hover===0){let Dt=zt(p,U.x,U.y);Dt&&(E=ie+(Dt.depth-ie)*U.presence*Math.min(1,p.mouseStrength))}f.focus+=(E-f.focus)*(1-Math.exp(-w/.35)),le();let we=Math.abs(M-U.presence)>.002||Math.abs(ye-ee.x)>2e-4||Math.abs(be-ee.y)>2e-4||Math.abs(E-f.focus)>.001||f.pulse.strength>.001;k||we?oe=requestAnimationFrame(Mt):Be=0},De=()=>{!oe&&Rt&&lt&&!document.hidden&&(oe=requestAnimationFrame(Mt))},St=u=>{let p=Ue.getBoundingClientRect(),x=u.clientX-p.left,w=u.clientY-p.top;f.pointer.x=x,f.pointer.y=w,f.pointer.inside=x>=0&&w>=0&&x<=p.width&&w<=p.height,De()},Lt=u=>{let p=Ce.current;if(!p.mouseInteraction||!p.pulseOnClick||u.button!==0||je||u.target instanceof Element&&u.target.closest('a, button, input, textarea, select, label, [role="button"]'))return;let x=Ue.getBoundingClientRect(),w=u.clientX-x.left,k=u.clientY-x.top;if(w<0||k<0||w>x.width||k>x.height)return;let I=zt(p,w,k);I&&(f.pulse={s:I.s,age:0,strength:1,ribbon:I.ribbon}),De()},Ft=()=>{f.pointer.inside=!1,De()},kt=()=>{Be=0,De()},Ht=new ResizeObserver(dt);Ht.observe(Ue);let nt=new IntersectionObserver(u=>{lt=u.some(p=>p.isIntersecting),lt&&(Be=0,De())});return nt.observe(Ue),window.addEventListener("pointermove",St,{passive:!0}),window.addEventListener("pointerdown",Lt),document.documentElement.addEventListener("pointerleave",Ft),document.addEventListener("visibilitychange",kt),dt(),De(),wt.current=()=>{oe||le(),De()},()=>{Rt=!1,cancelAnimationFrame(oe),wt.current=null,Ht.disconnect(),nt.disconnect(),window.removeEventListener("pointermove",St),window.removeEventListener("pointerdown",Lt),document.documentElement.removeEventListener("pointerleave",Ft),document.removeEventListener("visibilitychange",kt),o.deleteVertexArray(ge),[xe,...se].forEach(u=>{u.texture&&o.deleteTexture(u.texture),o.deleteFramebuffer(u.framebuffer)}),[he,pe,Ne,rt,Tt,Fe].forEach(u=>o.deleteProgram(u.program))}},[]),(0,Qe.useEffect)(()=>{wt.current?.()});let{className:Gt="",...ro}=Xt;return(0,uo.jsx)("div",{ref:Le,className:`ghost-fibers-container${Gt?` ${Gt}`:""}`,...ro,children:(0,uo.jsx)("canvas",{ref:We,className:"ghost-fibers-canvas","aria-hidden":"true"})})},_r=nr;Qt();var N=mt(yo());var O=mt(Zt()),xt=Math.PI*2,ar=1/240,ir=6,sr=[{title:"Brand guidelines"},{title:"Launch plan"},{title:"Moodboard"}],cr=[.5,-1.1,1.5,-.7,1.2,-1.6],ur=[{x:.14,y:-.004,r:1.4},{x:.115,y:.008,r:-1.1},{x:.09,y:0,r:.6}],lr=[{x:.27,y:-.016,r:4.5},{x:.2,y:.014,r:1.2},{x:.14,y:0,r:-1.2}],lo=[{x:.16,rise:0,r:3},{x:-.17,rise:.05,r:-3.5},{x:0,rise:.1,r:.5},{x:.25,rise:.08,r:5},{x:-.25,rise:.09,r:-5.5},{x:.08,rise:.12,r:1.5}],_o=[4,-5,3,-6,5,-3],Ao=[.03,-.04,.05,-.02,.04,-.05],fr=[-6,4,-3,7,-5,3],dr={open:-180,receive:-24,peek:-13,rest:0},hr={open:-64,receive:-30,peek:-15,rest:0},fo={out:50,drag:80,focus:90},pr=typeof window>"u"?N.useEffect:N.useLayoutEffect,q=(t,e,l)=>Math.min(l,Math.max(e,t)),Mo=(()=>{let t=null,e=new Map;return l=>{let s=String(l);if(e.has(s))return e.get(s);let i=[61,139,255];return typeof document<"u"&&(t??=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),t&&(t.clearRect(0,0,1,1),t.fillStyle="#3d8bff",t.fillStyle=s,t.fillRect(0,0,1,1),i=Array.from(t.getImageData(0,0,1,1).data.slice(0,3)))),e.set(s,i),i}})(),Je=(t,e,l)=>t.map((s,i)=>Math.round(s+(e[i]-s)*l)),Ve=t=>`rgb(${t[0]}, ${t[1]}, ${t[2]})`,mr=t=>(.2126*t[0]+.7152*t[1]+.0722*t[2])/255,vo=(t,e)=>{let l=new Array(16);for(let s=0;s<4;s++)for(let i=0;i<4;i++)l[s*4+i]=t[i]*e[s*4]+t[4+i]*e[s*4+1]+t[8+i]*e[s*4+2]+t[12+i]*e[s*4+3];return l},gt=(...t)=>t.reduce(vo),Me=(t,e,l=0)=>[1,0,0,0,0,1,0,0,0,0,1,0,t,e,l,1],to=(t,e)=>[t,0,0,0,0,e,0,0,0,0,1,0,0,0,0,1],So=t=>{let e=t*Math.PI/180,l=Math.cos(e),s=Math.sin(e);return[1,0,0,0,0,l,s,0,0,-s,l,0,0,0,0,1]},ho=t=>{let e=t*Math.PI/180,l=Math.cos(e),s=Math.sin(e);return[l,0,-s,0,0,1,0,0,s,0,l,0,0,0,0,1]},vr=t=>{let e=t*Math.PI/180,l=Math.cos(e),s=Math.sin(e);return[l,s,0,0,-s,l,0,0,0,0,1,0,0,0,0,1]},yt=t=>`matrix3d(${t.map(e=>Math.abs(e)<1e-7?0:Number(e.toFixed(6))).join(", ")})`,xr=(t,e,l,s,i)=>{let m=(t?180:224)*e,v=(t?232:176)*e,T=20*e,D=12*e,S=T*.75,B=t?T:T+v*.3,P=t?[0,D,D,0]:[D,D,D,D],C=m-P[0]-P[1]-S*2-10*e,A=q(s?l+14*e+S:m*.34,Math.min(m*.3,C),C),y=i==="left"?P[0]+5*e+S:i==="center"?(m-A)/2:m-P[1]-5*e-S-A,b=t?m*.8:m*.54;return{book:t,scale:e,w:m,h:v,tabH:T,r:D,shoulder:S,corners:P,tabW:A,tabX:y,frontTop:B,frontH:T+v-B,docW:b,docH:b*(t?1.28:1.22)}},Io=t=>{let{w:e,h:l,tabX:s,tabW:i,tabH:m,shoulder:v}=t,[T,D,S,B]=t.corners,P=m,C=m+l;return[`M 0 ${P+T}`,`Q 0 ${P} ${T} ${P}`,`L ${s-v} ${P}`,`C ${s} ${P} ${s} 0 ${s+v} 0`,`L ${s+i-v} 0`,`C ${s+i} 0 ${s+i} ${P} ${s+i+v} ${P}`,`L ${e-D} ${P}`,`Q ${e} ${P} ${e} ${P+D}`,`L ${e} ${C-S}`,`Q ${e} ${C} ${e-S} ${C}`,`L ${B} ${C}`,`Q 0 ${C} 0 ${C-B}`,"Z"].join(" ")},Lo=`#version 300 es
layout(location = 0) in vec2 aCorner;
uniform mat4 uModel;
uniform vec2 uSize;
uniform float uDepth;
uniform vec2 uOrigin;
uniform vec4 uView;
uniform float uBleed;
out vec2 vLocal;
out vec2 vUv;
void main() {
  vLocal = aCorner * (uSize + vec2(uBleed, 0.0)) - vec2(uBleed, 0.0);
  vUv = aCorner;
  vec4 q = uModel * vec4(vLocal, 0.0, 1.0);
  float w = 1.0 - q.z / uDepth;
  vec2 p = q.xy - uOrigin + (uOrigin - uView.xy) * w;
  vec2 clip = p / uView.zw * 2.0 - w;
  gl_Position = vec4(clip.x, -clip.y, 0.0, w);
}`,gr=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uImage;
uniform float uAlpha;
out vec4 outColor;
void main() {
  outColor = texture(uImage, vUv) * uAlpha;
}`,yr=`#version 300 es
layout(location = 0) in vec2 aCorner;
out vec2 vUv;
void main() {
  vUv = aCorner;
  gl_Position = vec4(aCorner * 2.0 - 1.0, 0.0, 1.0);
}`,br=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uStep;
uniform float uSigma;
out vec4 outColor;
void main() {
  float spacing = max(1.0, uSigma * 2.5 / 24.0);
  int reach = int(min(ceil(uSigma * 2.5 / spacing), 24.0));
  vec4 sum = texture(uImage, vUv);
  float total = 1.0;
  for (int i = 1; i <= 24; i++) {
    if (i > reach) break;
    float x = float(i) * spacing;
    float weight = exp(-0.5 * x * x / (uSigma * uSigma));
    sum += (texture(uImage, vUv + uStep * x) + texture(uImage, vUv - uStep * x)) * weight;
    total += 2.0 * weight;
  }
  outColor = sum / total;
}`,wr=`#version 300 es
precision highp float;
in vec2 vLocal;
uniform mat4 uModel;
uniform vec2 uSize;
uniform float uDepth;
uniform vec2 uOrigin;
uniform vec4 uView;
uniform sampler2D uBehind;
uniform vec4 uRadii;
uniform float uSpine;
uniform float uLens;
uniform float uMorph;
uniform vec3 uInsideTop;
uniform vec3 uInsideBottom;
uniform float uTabRatio;
uniform vec2 uGutter;
uniform float uBevel;
uniform float uStrength;
uniform float uSplit;
uniform vec4 uTint;
uniform float uHaze;
uniform float uDim;
uniform float uGlint;
uniform float uShine;
uniform vec2 uLight;
out vec4 outColor;

float box(vec2 p, vec2 b, vec4 r) {
  float k = p.x > 0.0 ? (p.y > 0.0 ? r.z : r.y) : (p.y > 0.0 ? r.w : r.x);
  vec2 q = abs(p) - b + k;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - k;
}

float shape(vec2 p) {
  vec2 halfSize = vec2(uSize.x + uSpine, uSize.y) * 0.5;
  return box(p - vec2(uSize.x - halfSize.x, halfSize.y), halfSize, uRadii);
}

vec2 locate(vec2 p) {
  vec4 q = uModel * vec4(p, 0.0, 1.0);
  float w = 1.0 - q.z / uDepth;
  vec2 s = uOrigin + (q.xy - uOrigin) / w;
  vec2 uv = (s - uView.xy) / uView.zw;
  return vec2(uv.x, 1.0 - uv.y);
}

void main() {
  float d = shape(vLocal);
  float aa = max(fwidth(d), 1e-3);
  float cover = clamp(0.5 - d / aa, 0.0, 1.0);
  if (cover <= 0.0) discard;
  float e = 0.5;
  vec2 n = vec2(
    shape(vLocal + vec2(e, 0.0)) - shape(vLocal - vec2(e, 0.0)),
    shape(vLocal + vec2(0.0, e)) - shape(vLocal - vec2(0.0, e))
  );
  n /= max(length(n), 1e-5);
  float inside = max(0.0, -d);
  float t = 1.0 - clamp(inside / uBevel, 0.0, 1.0);
  vec2 bend = -n * pow(t, 2.0) * uStrength + (uSize * 0.5 - vLocal) * uLens;
  vec2 p = vLocal + bend;
  vec2 uv = locate(p);
  mat2 jac = mat2(locate(p + vec2(1.0, 0.0)) - uv, locate(p + vec2(0.0, 1.0)) - uv);
  vec4 seen = texture(uBehind, uv);
  if (uSplit > 0.0) {
    vec2 split = jac * (bend * uSplit);
    seen.r = texture(uBehind, uv + split).r;
    seen.b = texture(uBehind, uv - split).b;
  }
  vec4 color = vec4(uTint.rgb, 1.0) * uTint.a + seen * (1.0 - uTint.a);
  color.rgb = mix(color.rgb, vec3(color.a), uHaze + uGlint);
  color.rgb *= 1.0 - uDim;
  float band = 0.0;
  if (uMorph > 0.0) {
    band = (1.0 - smoothstep(0.0, uSize.x * 0.75, vLocal.x)) * uMorph;
    vec3 solid = mix(uInsideTop, uInsideBottom, uTabRatio + vLocal.y / uSize.y * (1.0 - uTabRatio));
    color = mix(color, vec4(solid, 1.0), band);
  }
  if (uGutter.y > 0.0) color.rgb *= 1.0 - uGutter.y * (1.0 - smoothstep(0.0, uGutter.x, vLocal.x));
  float facing = dot(n, uLight);
  float edge = clamp(inside / aa, 0.0, 1.0);
  vec2 span = vLocal / uSize;
  float across = uLight.x > 0.0 ? 1.0 - span.x : span.x;
  float sheen = smoothstep(0.85, 0.0, across * 0.55 + span.y) * 0.07 * uShine * (1.0 - band);
  float light = (max(facing, 0.0) * 0.85 + max(-facing, 0.0) * 0.28) * t * t * t * uShine + sheen;
  light += exp(-inside / 0.9) * (0.16 + 0.3 * max(facing, 0.0)) * uShine;
  float shade = max(-facing, 0.0) * t * t * 0.22 * (1.0 - band);
  color = color * (1.0 - shade) + vec4(0.0, 0.0, 0.0, shade);
  light = clamp(light * edge * (1.0 - band), 0.0, 1.0);
  color = color * (1.0 - light) + vec4(light);
  outColor = color * cover;
}`,Fo=(t,e,l)=>{let s=t.createShader(e);return s?(t.shaderSource(s,l),t.compileShader(s),t.getShaderParameter(s,t.COMPILE_STATUS)?s:(t.deleteShader(s),null)):null},po=(t,e,l,s)=>{let i=Fo(t,t.VERTEX_SHADER,e),m=Fo(t,t.FRAGMENT_SHADER,l),v=t.createProgram();if(!i||!m||!v)return null;if(t.attachShader(v,i),t.attachShader(v,m),t.linkProgram(v),t.deleteShader(i),t.deleteShader(m),!t.getProgramParameter(v,t.LINK_STATUS))return t.deleteProgram(v),null;let T={};return s.forEach(D=>{T[D]=t.getUniformLocation(v,D)}),{program:v,uniforms:T}},ko=["uModel","uSize","uDepth","uOrigin","uView","uBleed"],Er=t=>{let e=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!0});if(!e)return null;let l=po(e,Lo,gr,[...ko,"uImage","uAlpha"]),s=po(e,yr,br,["uImage","uStep","uSigma"]),i=po(e,Lo,wr,[...ko,"uBehind","uRadii","uSpine","uLens","uMorph","uInsideTop","uInsideBottom","uTabRatio","uGutter","uBevel","uStrength","uSplit","uTint","uHaze","uDim","uGlint","uShine","uLight"]);if(!l||!s||!i)return null;let m=e.createVertexArray(),v=e.createBuffer();e.bindVertexArray(m),e.bindBuffer(e.ARRAY_BUFFER,v),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let T=()=>({texture:e.createTexture(),frame:e.createFramebuffer()}),D=[T(),T(),T()],S={width:0,height:0},B=new Map,P=(y,b)=>{e.uniform1f(y.uniforms.uDepth,b.depth),e.uniform2f(y.uniforms.uOrigin,b.origin[0],b.origin[1]),e.uniform4f(y.uniforms.uView,b.view.x,b.view.y,b.view.width,b.view.height)},C=(y,b)=>{t.width!==y&&(t.width=y),t.height!==b&&(t.height=b),!(S.width===y&&S.height===b)&&(S.width=y,S.height=b,D.forEach(F=>{e.bindTexture(e.TEXTURE_2D,F.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,y,b,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,F.frame),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,F.texture,0)}))},A=(y,b,F,J,ue)=>{e.bindFramebuffer(e.FRAMEBUFFER,b.frame),e.clear(e.COLOR_BUFFER_BIT),e.bindTexture(e.TEXTURE_2D,y.texture),e.uniform2f(s.uniforms.uStep,F,J),e.uniform1f(s.uniforms.uSigma,ue),e.drawArrays(e.TRIANGLE_STRIP,0,4)};return{upload(y,b){let F=B.get(y);F||(F=e.createTexture(),B.set(y,F)),e.bindTexture(e.TEXTURE_2D,F),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,b),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)},prune(y){B.forEach((b,F)=>{y.has(F)||(e.deleteTexture(b),B.delete(F))})},render(y){if(e.isContextLost())return;let b=Math.max(1,Math.round(y.view.width*y.dpr)),F=Math.max(1,Math.round(y.view.height*y.dpr));C(b,F);let[J,ue,ve]=D;e.bindVertexArray(m),e.activeTexture(e.TEXTURE0),e.viewport(0,0,b,F),e.clearColor(0,0,0,0),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.bindFramebuffer(e.FRAMEBUFFER,J.frame),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(l.program),P(l,y),e.uniform1i(l.uniforms.uImage,0),e.uniform1f(l.uniforms.uBleed,0),y.layers.forEach(Ie=>{let et=B.get(Ie.key);et&&(e.bindTexture(e.TEXTURE_2D,et),e.uniformMatrix4fv(l.uniforms.uModel,!1,Ie.matrix),e.uniform2f(l.uniforms.uSize,Ie.width,Ie.height),e.uniform1f(l.uniforms.uAlpha,Ie.alpha),e.drawArrays(e.TRIANGLE_STRIP,0,4))});let W=y.glass,Se=W.frost*y.dpr,it=J;Se>.35&&(e.disable(e.BLEND),e.useProgram(s.program),e.uniform1i(s.uniforms.uImage,0),A(J,ue,1/b,0,Se),A(ue,ve,0,1/F,Se),e.enable(e.BLEND),it=ve),e.bindFramebuffer(e.FRAMEBUFFER,null),e.clear(e.COLOR_BUFFER_BIT);let K=i.uniforms;e.useProgram(i.program),P(i,y),e.bindTexture(e.TEXTURE_2D,it.texture),e.uniform1i(K.uBehind,0),e.uniformMatrix4fv(K.uModel,!1,W.matrix),e.uniform2f(K.uSize,W.width,W.height),e.uniform1f(K.uBleed,W.bleed),e.uniform4fv(K.uRadii,W.radii),e.uniform1f(K.uSpine,W.spine),e.uniform1f(K.uLens,W.lens),e.uniform1f(K.uMorph,W.morph),e.uniform3fv(K.uInsideTop,W.insideTop),e.uniform3fv(K.uInsideBottom,W.insideBottom),e.uniform1f(K.uTabRatio,W.tabRatio),e.uniform2fv(K.uGutter,W.gutter),e.uniform1f(K.uBevel,W.bevel),e.uniform1f(K.uStrength,W.strength),e.uniform1f(K.uSplit,W.split),e.uniform4fv(K.uTint,W.tint),e.uniform1f(K.uHaze,W.haze),e.uniform1f(K.uDim,W.dim),e.uniform1f(K.uGlint,W.glint),e.uniform1f(K.uShine,W.shine),e.uniform2fv(K.uLight,W.light),e.drawArrays(e.TRIANGLE_STRIP,0,4)},dispose(){B.forEach(y=>e.deleteTexture(y)),B.clear(),D.forEach(y=>{e.deleteTexture(y.texture),e.deleteFramebuffer(y.frame)}),e.deleteBuffer(v),e.deleteVertexArray(m),e.deleteProgram(l.program),e.deleteProgram(s.program),e.deleteProgram(i.program)}}},Do=(t,e,l,s,i,m)=>{let v=Math.max(0,Math.min(m,s/2,i/2));t.beginPath(),t.moveTo(e+v,l),t.arcTo(e+s,l,e+s,l+i,v),t.arcTo(e+s,l+i,e,l+i,v),t.arcTo(e,l+i,e,l,v),t.arcTo(e,l,e+s,l,v),t.closePath()},Tr=(t,e)=>{let l=0,s=0,i=t;for(;i&&i!==e;)l+=i.offsetLeft,s+=i.offsetTop,i=i.offsetParent;return i===e?[l,s]:null},Rr=t=>!t||t==="transparent"||/rgba?\([^)]*[,/]\s*0\s*\)$/.test(t),Mr=(t,e,l,s,i,m)=>{let v=Array.from(e.childNodes).filter(b=>b.nodeType===3).map(b=>b.textContent).join("").trim();if(!v)return;let T=parseFloat(m.fontSize)||12,D=parseFloat(m.lineHeight)||T*1.2,S=l+(parseFloat(m.paddingLeft)||0),B=s+(parseFloat(m.paddingTop)||0),P=i-(parseFloat(m.paddingLeft)||0)-(parseFloat(m.paddingRight)||0);t.font=`${m.fontStyle} ${m.fontWeight} ${m.fontSize} ${m.fontFamily}`,t.fillStyle=m.color,t.textBaseline="middle";let C=b=>{if(t.measureText(b).width<=P)return b;let F=b;for(;F.length>1&&t.measureText(`${F}\u2026`).width>P;)F=F.slice(0,-1);return`${F.trimEnd()}\u2026`};if(m.whiteSpace==="nowrap"){t.fillText(C(v),S,B+D/2);return}let A="",y=0;v.split(/\s+/).forEach(b=>{let F=A?`${A} ${b}`:b;A&&t.measureText(F).width>P?(t.fillText(A,S,B+D*(y+.5)),y+=1,A=b):A=F}),A&&t.fillText(A,S,B+D*(y+.5))},Po=(t,e,l)=>{let s=Math.max(1,t.offsetWidth),i=Math.max(1,t.offsetHeight),m=document.createElement("canvas");m.width=Math.max(1,Math.round(s*e)),m.height=Math.max(1,Math.round(i*e));let v=[],T=m.getContext("2d");if(!T)return{canvas:m,pending:v};T.scale(e,e);let D=(S,B,P)=>{let C=getComputedStyle(S);if(C.display==="none"||C.visibility==="hidden")return;let A=S.offsetWidth,y=S.offsetHeight,b=parseFloat(C.borderTopLeftRadius)||0,F=S!==t&&Number.isFinite(parseFloat(C.opacity))?parseFloat(C.opacity):1;if(T.save(),T.globalAlpha*=F,Rr(C.backgroundColor)||(T.fillStyle=C.backgroundColor,Do(T,B,P,A,y,b),T.fill()),C.overflow!=="visible"&&(Do(T,B,P,A,y,b),T.clip()),S instanceof HTMLImageElement){if(!S.complete||!S.naturalWidth)v.push(S);else if(!l){let J=Math.max(A/S.naturalWidth,y/S.naturalHeight),ue=A/J,ve=y/J;T.drawImage(S,(S.naturalWidth-ue)/2,(S.naturalHeight-ve)/2,ue,ve,B,P,A,y)}}else Mr(T,S,B,P,A,C),Array.from(S.children).forEach(J=>{let ue=Tr(J,t);ue&&D(J,ue[0],ue[1])});T.restore()};return D(t,0,0),{canvas:m,pending:v}},Sr=(t,e,l,s)=>{let i=document.createElement("canvas");i.width=Math.max(1,Math.round(t.w*s)),i.height=Math.max(1,Math.round((t.tabH+t.h)*s));let m=i.getContext("2d");if(!m)return i;m.scale(s,s);let v=m.createLinearGradient(0,0,0,t.tabH+t.h);return v.addColorStop(0,e),v.addColorStop(1,l),m.fillStyle=v,m.fill(new Path2D(Io(t))),i},mo=({title:t,description:e})=>(0,O.jsxs)("div",{className:"folder-doc",children:[t?(0,O.jsx)("span",{className:"folder-doc-title",children:t}):(0,O.jsx)("span",{className:"folder-doc-heading"}),e&&(0,O.jsx)("span",{className:"folder-doc-text",children:e}),(0,O.jsx)("span",{className:"folder-doc-line",style:{width:"92%"}}),(0,O.jsx)("span",{className:"folder-doc-line",style:{width:"84%"}}),(0,O.jsx)("span",{className:"folder-doc-line",style:{width:"88%"}}),(0,O.jsx)("span",{className:"folder-doc-block"}),(0,O.jsx)("span",{className:"folder-doc-line",style:{width:"80%"}}),(0,O.jsx)("span",{className:"folder-doc-line",style:{width:"62%"}})]}),Lr=t=>(0,N.isValidElement)(t)?t:typeof t=="string"||typeof t=="number"?(0,O.jsx)(mo,{title:String(t)}):t&&typeof t=="object"?t.image?(0,O.jsx)("div",{className:"folder-photo",children:(0,O.jsx)("img",{src:t.image,alt:t.alt??t.title??"",draggable:!1})}):t.content?t.content:(0,O.jsx)(mo,{title:t.title,description:t.description}):(0,O.jsx)(mo,{}),Fr=(t,e,l,s,i)=>{let m=i.w/2,v=i.frontTop+i.frontH/2;if(l==="open"){if(s==="row"){let C=10*i.scale,A=Math.min(.8,(i.w*1.86-C*(e-1))/(e*i.docW)),y=i.docW*A+C;return{x:i.w/2+(t-(e-1)/2)*y,y:v,z:0,r:0,ry:0,s:A}}if(s==="stack"){let A=Math.min(26*i.scale,i.h*.36/Math.max(1,e-1)),y=i.frontTop+14*i.scale+(e-1)*A;return{x:i.w,y:y+i.docH*.74/2-t*A,z:0,r:0,ry:0,s:.74}}let S=e>4?.58:e>3?.64:.72,B=e===2?i.w:Math.min(i.w*1.3,i.w*.6*(e-1)),P=e>1?B/2-t*B/(e-1):i.w*.5;return{x:i.w/2+P,y:v+Ao[t]*i.h,z:0,r:_o[t],ry:0,s:S}}let D=(l==="rest"?ur:lr)[t]??{x:.06,y:0,r:cr[t]??0};return{x:m+D.x*i.w,y:v+D.y*i.h+t*.8*i.scale,z:0,r:D.r,ry:0,s:1}},kr=(t,e,l,s,i,m,v=.94)=>{let T=lo[t]??lo[lo.length-1],D=i.tabH+i.h-5*i.scale-i.docH/2,S=(e-1)/2;if(l==="open"){let y=i.tabH-i.h*.02+Math.max(0,v-.94)*i.docH/2;if(s==="stack"){let W=Math.min(30*i.scale,i.h*.62/Math.max(1,e-1)),Se=1.04-t*.05;return{x:i.w/2,y:i.tabH+i.h*.1-t*W-i.docH*(1.04-Se)/2,z:-t*18*i.scale,r:0,ry:0,s:Se}}let b=12*i.scale,F=s==="compact"?1.36:2.3,J=Math.min(v,(i.w*F-b*(e-1))/(e*i.docW)),ue=i.docW*J+b,ve=s==="row"||s==="compact";return{x:i.w/2+(t-S)*ue,y:y+(ve?0:Ao[t]*i.h*.7),z:0,r:ve?0:_o[t]*.55,ry:0,s:J}}let B=l==="receive"?1.7:l==="peek"?1.3:1,P=i.w/2+T.x*i.w*B;if(l==="rest")return{x:P,y:D-T.rise*i.h,z:0,r:T.r,ry:0,s:1};let C=l==="peek"&&m!=null?Math.max(0,1-Math.abs(m-P)/(i.w*.32)):0,A=T.rise+(l==="receive"?.03:.1);return{x:P,y:D-A*i.h-C*C*i.h*.09,z:0,r:T.r*1.6,ry:0,s:1}},Dr=({items:t,label:e,mode:l="flap",variant:s="solid",color:i="#3d8bff",paperColor:m="#ffffff",tabPosition:v="right",layout:T="spread",openCardScale:D=.94,size:S=1,openOn:B="click",open:P,defaultOpen:C=!1,onOpenChange:A,onItemClick:y,onItemDrop:b,draggable:F=!0,zoomOnClick:J=!0,peek:ue=!0,intro:ve=!0,tilt:W=.5,bounce:Se=.4,speed:it=1,frost:K=.25,closeOnOutsideClick:Ie=!0,theme:et="dark",className:Ut="",style:oo,children:Nt})=>{let Ot=(0,N.useRef)(null),tt=(0,N.useRef)(null),Bt=(0,N.useRef)(null),st=(0,N.useRef)(null),ct=(0,N.useRef)(null),ot=(0,N.useRef)(null),bt=(0,N.useRef)(null),ut=(0,N.useRef)([]),Xt=(0,N.useRef)(null),Le=(0,N.useRef)(null),We=(0,N.useRef)(null),[wt,$t]=(0,N.useState)(C),[Ce,Gt]=(0,N.useState)(0),[ro,Ue]=(0,N.useState)([]),[te,o]=(0,N.useState)(!1),Et=P!==void 0,he=Et?!!P:wt,pe=l==="book",Ne=s==="glass",rt=(0,N.useMemo)(()=>{let g=N.Children.toArray(Nt).filter(N.isValidElement);return(g.length?g:t?.length?t:sr).slice(0,ir)},[Nt,t]),Tt=rt.length,Fe=Math.max(.3,Number(S)||1),V=xr(pe,Fe,Ce,!!e,v),Oe=V.tabH+V.h,Ye=pe?{x:-.75*V.w,y:-.25*Oe,width:2.5*V.w,height:1.5*Oe}:{x:-.25*V.w,y:-.1*Oe,width:1.5*V.w,height:1.3*Oe};pr(()=>{let g=Xt.current;if(!g)return;let H=!0,G=()=>{H&&Gt(g.offsetWidth)};return G(),document.fonts?.ready.then(G),()=>{H=!1}},[e,Fe]);let xe=(0,N.useCallback)(g=>{let H=typeof g=="function"?g(he):g;Et||$t(H),H!==he&&A?.(H)},[Et,he,A]),se=(0,N.useRef)(xe);se.current=xe;let ge=Mo(i),qe=Mo(m),ke=Je(ge,[0,0,0],.16),je=Ve(Je(ge,[0,0,0],.08)),f=Ve(ke),oe=(0,N.useRef)(null);oe.current={open:he,layout:T,openCardScale:D,openOn:B,peek:ue,intro:ve,draggable:F,zoomOnClick:J,closeOnOutsideClick:Ie,onItemClick:y,onItemDrop:b,tilt:q(W,0,1.5),bounce:q(Se,0,1),speed:q(it,.2,3),frost:q(K,0,1),count:Tt,entries:rt,glass:Ne,light:et==="light",tint:ge,insideTop:je,insideBottom:f,insideTone:[Je(ge,[0,0,0],.08).map(g=>g/255),ke.map(g=>g/255)],content:`${l}|${Fe}|${m}|${i}|${V.tabX}|${V.tabW}`,depth:Math.round(Math.max(V.w,V.h)*5),view:Ye,g:V},(0,N.useEffect)(()=>{let g=Ot.current;if(!g)return;let H=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,G=n=>({value:n,velocity:0}),r={raf:0,last:0,ready:!1,hovered:!1,pressed:!1,pointerX:0,pointerY:0,deskX:0,deskY:0,hoveredItem:-1,phase:"rest",previous:"rest",changedAt:0,front:G(0),rx:G(0),ry:G(0),lift:G(0),squash:G(1),items:[],focus:-1,drag:null,receiving:!1,receiveUntil:0,suppressClick:!1,dropCount:0,intro:{phase:"done",start:0,opening:!1},anchor:G(0),appear:1,content:{key:"",entries:null,renderer:null}},zt=n=>{for(;r.items.length<n;)r.items.push({x:G(0),y:G(0),z:G(0),r:G(0),ry:G(0),s:G(1),hover:G(0),mx:G(0),my:G(0),alpha:G(1),place:"inside",rank:0,layer:"inside",elevated:!1,insertUntil:0,insertFrom:null,outX:0,outY:0,outR:0,outS:1,outOrder:0,localX:0,localY:0,fresh:!0});r.items.length>n&&(r.items.length=n,r.focus>=n&&(r.focus=-1),dt())},dt=()=>{let n=[];r.items.forEach((a,c)=>{a.place==="out"&&n.push(c)}),Ue(a=>a.length===n.length&&a.every((c,d)=>c===n[d])?a:n)},ne=(n,a,c,d,R)=>{let j=c*c,re=2*d*c,z=Math.max(1,Math.ceil(R/ar)),Q=R/z;for(let X=0;X<z;X++)n.velocity+=(j*(a-n.value)-re*n.velocity)*Q,n.value+=n.velocity*Q;return Math.abs(a-n.value)>.01||Math.abs(n.velocity)>.01},le=(n,a)=>{n.value=a,n.velocity=0},Mt=()=>{let{g:n}=oe.current;return n.book?n.w/2*q(-r.front.value/180,0,1):0},De=(n,a)=>{let c=g.getBoundingClientRect(),d=g.offsetWidth/(c.width||1),R=g.offsetHeight/(c.height||1);return[(n-c.left)*d,(a-c.top)*R]},St=()=>{let n=g.getBoundingClientRect(),a=0,c=0,d=window.innerWidth,R=window.innerHeight;for(let z=g.parentElement;z&&z!==document.body;z=z.parentElement){let Q=getComputedStyle(z);if(/(hidden|clip|auto|scroll)/.test(`${Q.overflowX} ${Q.overflowY}`)){let X=z.getBoundingClientRect();a=Math.max(a,X.left),c=Math.max(c,X.top),d=Math.min(d,X.right),R=Math.min(R,X.bottom);break}}let j=g.offsetWidth/(n.width||1),re=g.offsetHeight/(n.height||1);return{left:(a-n.left)*j,top:(c-n.top)*re,right:(d-n.left)*j,bottom:(R-n.top)*re}},Lt=(n,a)=>{let{g:c}=oe.current,d=Mt();if(c.book){let R=r.front.value<-90?d-c.w:d;return n>=R&&n<=d+c.w&&a>=c.tabH*.5&&a<=c.tabH+c.h}return n>=0&&n<=c.w&&a>=0&&a<=c.tabH+c.h},Ft=n=>{let{g:a}=oe.current,c=a.docW*n.s.value/2,d=a.docH*n.s.value/2;if(a.book){if(r.front.value<-60)return!1;let R=Mt();return n.x.value-c<R+a.w&&n.x.value+c>R&&n.y.value+d>a.tabH&&n.y.value-d<a.tabH+a.h}return r.front.value<-45?!1:n.y.value+d>a.frontTop+4*a.scale&&n.x.value+c>0&&n.x.value-c<a.w},kt=n=>{if(n.length<2)return[0,0];let a=n[0],c=n[n.length-1],d=Math.max(.016,(c[0]-a[0])/1e3);return[(c[1]-a[1])/d,(c[2]-a[2])/d]},Ht=(n,a)=>n.open?"open":r.receiving||a<r.receiveUntil?"receive":n.peek&&r.hovered&&!r.drag?.active?"peek":"rest",nt=(n,a,c,d)=>{if(d.g.book)return Fr(n,a,c,d.layout,d.g);let R=r.hovered?(r.pointerX+1)/2*d.g.w:null;return kr(n,a,c,d.layout,d.g,R,d.openCardScale)},u=(n,a,c)=>{let{g:d}=c;return n.insertFrom==="side"?{...a,x:Math.max(a.x,d.w+d.docW*.54*a.s)}:{...a,y:Math.min(a.y,d.frontTop-d.docH*.5*a.s-8*d.scale)}},p=n=>{r.raf=0;let a=oe.current,{g:c}=a;zt(a.count);let d=n/1e3,R=r.last?Math.min(.05,(n-r.last)/1e3):1/60;r.last=n;let j=H?1:1-.72*a.bounce,re=xt*(c.book?1.55:2)*a.speed,z=xt*2.1*a.speed,Q=xt*1.6*a.speed,X=Ht(a,d);X!==r.phase&&(r.previous=r.phase,r.phase=X,r.changedAt=n);let Pe=(n-r.changedAt)/1e3,L=d<r.receiveUntil,me=[];r.items.forEach((h,$)=>{h.place==="inside"&&me.push($)});let ae=me.length;me.forEach((h,$)=>{r.items[h].rank=$}),r.focus>=0&&X!=="open"&&r.items[r.focus]?.place==="inside"&&(r.focus=-1);let Z=r.intro;r.ready||(Z.opening=a.open),Z.phase==="run"&&!Z.opening&&(a.open||r.drag?.active)&&(Z.phase="done");let Ke=Z.phase==="run"?d-Z.start:0,_e=Z.phase!=="done"&&!Z.opening,Pt=(.16+ae*.085+.3)/a.speed,Xe=_e&&Ke<Pt,$e=h=>(.16+(ae-1-h)*.085)/a.speed,_t=(h,$)=>c.book?{...$,r:$.r+(h.rank%2?7:-6),s:$.s*1.12}:{...$,y:$.y-(c.h*.8+c.docH*.5),r:$.r+(h.rank%2?9:-7)};Z.phase==="run"&&(L=!0,Ke>(Z.opening?1.4:Pt+1)/a.speed&&(Z.phase="done"));let Wt=Z.phase==="wait"?0:Z.phase==="run"?q(Ke/(.34/a.speed),0,1):1;r.appear=1-(1-Wt)**3;let At=r.previous==="open"&&X!=="open"&&!H?((c.book?.1:.06)+.035*ae)/a.speed:0,Yt=Pe<At?r.previous:X,It=Xe?c.book?-150:-42:(c.book?dr:hr)[Yt];if(!r.ready){r.ready=!0;let h=Z.phase!=="done"&&Z.opening;h&&(r.phase="rest",r.previous="rest"),le(r.front,h?0:It),le(r.anchor,_e?1:0),r.items.forEach($=>{let Y=nt($.rank,ae,h?"rest":X,a),de=_e?_t($,Y):Y;le($.x,de.x),le($.y,de.y),le($.z,de.z),le($.r,de.r),le($.ry,de.ry),le($.s,de.s),le($.alpha,_e?0:1),le($.hover,_e&&c.book?3:0),$.fresh=!1})}if(Z.phase==="wait"){w(),r.last=0;return}L=ne(r.front,It,re,j,R)||L;let Ge=.2+.35*a.bounce;c.book&&r.front.value<-180?(r.front.value=-360-r.front.value,r.front.velocity=-r.front.velocity*Ge):r.front.value>0&&(r.front.value=-r.front.value,r.front.velocity=-r.front.velocity*Ge),Pe<At&&(L=!0),L=ne(r.anchor,_e?1:0,re,1,R)||L;let Ae=r.hovered&&!H;L=ne(r.rx,Ae?-r.pointerY*8*a.tilt:0,Q,1,R)||L,L=ne(r.ry,Ae?r.pointerX*10*a.tilt:0,Q,1,R)||L,L=ne(r.lift,r.hovered&&X!=="open"?1:0,Q,1,R)||L,L=ne(r.squash,r.pressed?.975:1,xt*3.2,.6,R)||L;let qt=X==="open"&&r.previous!=="open",Ee=r.drag?.active?r.drag:null,ze=r.hoveredItem,at=!Ee&&ze>=0&&r.items[ze]?r.items[ze]:null,ht=at&&at.place==="inside"&&X==="open"?nt(at.rank,ae,"open",a):null,ao=q((c.tabH+c.h)*1.18/c.docH,1.2,2.2),_=c.book?c.tabH+c.h/2:c.tabH+c.h*.36;r.items.forEach((h,$)=>{if(h.fresh){let Re=nt(h.rank,ae,"rest",a);le(h.x,Re.x),le(h.y,Re.y),le(h.r,Re.r),h.fresh=!1}let Y,de=z,Te=j,He=0,xo=1,jt=!1;if(r.focus===$)Y={x:c.w/2,y:_,z:0,r:0,ry:0,s:ao},He=2.4,h.layer="focus";else if(Ee&&Ee.index===$){let[Re]=kt(Ee.samples);Y={x:r.deskX+Ee.grabX,y:r.deskY+Ee.grabY,z:0,r:q(Re*.012,-14,14),ry:0,s:Ee.scale*1.05},de=xt*5,Te=.78,He=1.4,!h.elevated&&!Ft(h)&&(h.elevated=!0),h.layer=h.elevated?"drag":"inside"}else if(h.place==="out")Y={x:h.outX,y:h.outY,z:0,r:h.outR,ry:0,s:h.outS},He=ze===$?1:.15,jt=ze===$,h.layer="out";else{let Re=qt&&c.book?ae-1-h.rank:h.rank,Kt=H?0:qt?((c.book?.16:.05)+Re*(c.book?.055:.045))/a.speed:Re*.03/a.speed,pt=Pe>=Kt?X:r.previous;if(Y=nt(h.rank,ae,pt,a),Pe<Kt&&(L=!0),_e&&Ke<$e(h.rank))Y=_t(h,Y),xo=0,He=c.book?3:0,h.layer="inside";else if(h.insertUntil>d)L=!0,Y=u(h,Y,a),h.layer="drag",He=.6;else if(h.insertUntil=0,h.elevated=!1,h.layer="inside",ht&&pt==="open")if(ze===$)Y={...Y,y:Y.y-6*c.scale,r:Y.r*.2,ry:0,s:Y.s*1.05},He=1,jt=!0;else{let go=Y.x-ht.x;Y={...Y,x:Y.x+Math.sign(go)*12*c.scale*Math.max(0,1-Math.abs(go)/(c.w*1.1))},He=.2}else pt==="open"&&(He=.2)}if(L=ne(h.x,Y.x,de,Te,R)||L,L=ne(h.y,Y.y,de,Te,R)||L,!c.book&&h.layer==="inside"){let Re=h.r.value*Math.PI/180,Kt=(c.docW*Math.abs(Math.sin(Re))+c.docH*Math.abs(Math.cos(Re)))*h.s.value/2,pt=c.tabH+c.h-2*c.scale-Kt;h.y.value>pt&&(h.y.value=pt,h.y.velocity>0&&(h.y.velocity*=-.25))}L=ne(h.z,Y.z,z,j,R)||L,L=ne(h.r,Y.r,de,Te,R)||L,L=ne(h.ry,Y.ry,z,j,R)||L,L=ne(h.s,Y.s,z,j,R)||L,L=ne(h.hover,He,z,j,R)||L,L=ne(h.alpha,xo,xt*3*a.speed,1,R)||L,L=ne(h.mx,jt?h.localX*7*c.scale:0,Q,.85,R)||L,L=ne(h.my,jt?h.localY*7*c.scale:0,Q,.85,R)||L}),w(),L||Ee?r.raf=requestAnimationFrame(p):r.last=0},x=(n,a)=>{if(r.content.key===a.content&&r.content.entries===a.entries&&r.content.renderer===n)return;r.content={key:a.content,entries:a.entries,renderer:n};let c=Math.min(window.devicePixelRatio||1,2),d=new Set(["back"]);n.upload("back",Sr(a.g,a.insideTop,a.insideBottom,c)),ut.current.slice(0,a.count).forEach((R,j)=>{if(!R)return;let re=`item-${j}`;d.add(re);let z=Po(R,c,!1);try{n.upload(re,z.canvas)}catch{z=Po(R,c,!0),n.upload(re,z.canvas)}z.pending.forEach(Q=>Q.addEventListener("load",U,{once:!0}))}),n.prune(d)},w=()=>{let n=oe.current,{w:a,h:c,tabH:d,frontTop:R,frontH:j,docW:re,docH:z,scale:Q,book:X}=n.g,Pe=a/2,L=d+c/2,me=r.front.value,ae=me*Math.PI/180,Z=X?q(-me/180,0,1):0,Ke=a/2*Z*(1-r.anchor.value),_e=(1+r.lift.value*.012)*r.squash.value*(.94+.06*r.appear);g.style.opacity=r.appear<.999?r.appear.toFixed(3):"";let Pt=gt(Me(Pe,L),So(r.rx.value),ho(r.ry.value),to(_e,_e),Me(-Pe,-L)),Xe=vo(Pt,Me(Ke,0)),$e=X&&me<-90,_t=$e?"3":"40";tt.current&&(tt.current.style.transform=yt(Xe),tt.current.style.setProperty("--folder-gutter",Z.toFixed(3)),tt.current.style.setProperty("--folder-label",(X?1:1-q((-me-18)/26,0,1)).toFixed(3)));let Wt=X?gt(Xe,Me(0,R,2*Q*(1-Z)),ho(me)):gt(Xe,Me(0,d+c,2*Q),So(me),Me(0,-j)),no=X?Math.sin(ae)*-.42+Math.cos(ae)*.9:Math.sin(ae)*.5+Math.cos(ae)*.86,At=($e?-no:no)/(X?.9:.86),Yt=q((At-1)*.9,0,.18),It=q((1-At)*(X?.5:.22),0,.5),Ge=Bt.current;Ge&&(Ge.style.transform=yt(Wt),Ge.style.zIndex=_t,Ge.dataset.face=$e?"inner":"outer",Ge.style.setProperty("--folder-glint",Yt.toFixed(3)),Ge.style.setProperty("--folder-dim",It.toFixed(3)));let Ae=X?Math.max(0,Math.sin(-ae)):0;if(st.current&&(st.current.style.transform=yt(vo(Xe,Me(0,X?d:d+c))),st.current.style.opacity=(.75+r.lift.value*.25).toFixed(3)),ct.current&&(ct.current.style.transform=yt(gt(Xe,Me(a*Ae*.12,R+c*Ae*.04),to(Math.cos(ae),1))),ct.current.style.opacity=($e?1-Ae*.7:0).toFixed(3)),ot.current){let _=a*Math.cos(ae)+a*Ae*.36;ot.current.style.transform=yt(gt(Xe,Me(0,R+c*Ae*.03),to(_/a,1))),ot.current.style.zIndex=_>0?"39":"2",ot.current.style.opacity=(q(Ae*4,0,1)*(1-Ae*.45)).toFixed(3)}let qt=r.items.map((_,h)=>[_,h]).filter(([_])=>_.layer==="out").sort((_,h)=>_[0].outOrder-h[0].outOrder).map(([,_])=>_),Ee=[];r.items.forEach((_,h)=>{let $=ut.current[h],Y=3*Q+_.z.value+_.hover.value*26*Q,de=gt(Pt,Me(_.x.value+_.mx.value,_.y.value+_.my.value,Y),ho(_.ry.value),vr(_.r.value),to(_.s.value,_.s.value),Me(-re/2,-z/2)),Te=10+n.count-_.rank;_.layer==="inside"&&r.phase==="open"&&r.hoveredItem===h&&(Te=30),_.layer==="out"&&(Te=fo.out+qt.indexOf(h)),_.layer==="drag"&&(Te=fo.drag),_.layer==="focus"&&(Te=fo.focus),Ee.push({index:h,matrix:de,layer:Te,alpha:q(_.alpha.value,0,1),inside:_.layer==="inside"}),$&&($.style.transform=yt(de),$.style.zIndex=String(Te),$.style.setProperty("--folder-lift",q(_.hover.value,0,2.4).toFixed(3)),$.style.opacity=_.alpha.value<.995?Math.max(0,_.alpha.value).toFixed(3):"")});let ze=bt.current,at=We.current;if(!ze||!at||!n.glass)return;ze.style.zIndex=_t,x(at,n);let ht=[];$e||(ht.push({key:"back",matrix:Xe,width:a,height:d+c,alpha:1}),Ee.filter(_=>_.inside).sort((_,h)=>_.layer-h.layer).forEach(_=>ht.push({key:`item-${_.index}`,matrix:_.matrix,width:re,height:z,alpha:_.alpha})));let ao=Math.min(window.devicePixelRatio||1,2);at.render({dpr:ao,depth:n.depth,origin:[Pe,L],view:n.view,layers:ht,glass:{matrix:Wt,width:a,height:j,radii:X?[0,n.g.r,n.g.r,0]:[n.g.r,n.g.r,n.g.r,n.g.r],spine:X?a*2:0,bleed:$e?2:0,morph:X?q((Z-.55)/.45,0,1)**2:0,insideTop:n.insideTone[0],insideBottom:n.insideTone[1],tabRatio:d/(d+c),gutter:[12*Q,X?.12*Z:0],bevel:12*Q,strength:14*Q,split:.26,lens:.02,frost:n.frost*6*Q,tint:[n.tint[0]/255,n.tint[1]/255,n.tint[2]/255,n.light?.1:.14],haze:.04+n.frost*.1,dim:It*.8,glint:Yt,shine:n.light?.72:.85,light:$e?[.55,-.83]:[-.55,-.83]}})},k=()=>{r.raf||(r.raf=requestAnimationFrame(p))},I=()=>{r.intro.phase==="wait"&&(r.intro.phase="run",r.intro.start=performance.now()/1e3,k())},U=()=>{r.content.key="",k()},ee=()=>{let n=r.drag,a=n?r.items[n.index]:null;r.receiving=!!(n?.active&&a&&(a.place==="out"||a.elevated)&&Lt(r.deskX,r.deskY))},fe=n=>{let a=r.items[n.index];a&&(n.active=!0,n.grabX=a.x.value-n.downX,n.grabY=a.y.value-n.downY,n.scale=a.place==="out"?a.outS:a.s.value,n.clip=St(),r.suppressClick=!0,r.focus===n.index&&(r.focus=-1),a.elevated=a.place==="out"||!Ft(a),g.dataset.dragging="")},M=(n,a)=>{let c=oe.current,d=r.items[n.index];if(r.receiving=!1,delete g.dataset.dragging,!d)return;let R=performance.now()/1e3,[j,re]=a?[0,0]:kt(n.samples);if(Lt(r.deskX,r.deskY)){let Ke=d.place==="out"||d.elevated;d.place="inside",Ke&&!H&&(d.insertUntil=R+.24/c.speed,d.insertFrom=c.g.book?r.front.value<-90?null:"side":"top",d.insertFrom||(d.insertUntil=0),r.receiveUntil=d.insertUntil?d.insertUntil+.14/c.speed:0),d.elevated=!1,dt(),c.onItemDrop?.(c.entries[n.index],n.index,!0);return}let z=n.clip??St(),Q=c.g.docW*n.scale/2,X=c.g.docH*n.scale/2,Pe=r.deskX+n.grabX+q(j,-2400,2400)*.09,L=r.deskY+n.grabY+q(re,-2400,2400)*.09;d.place="out",d.elevated=!0;let me=8*c.g.scale,ae=Q*1.08+me,Z=X*1.08+me;d.outX=q(Pe,z.left+ae,Math.max(z.left+ae,z.right-ae)),d.outY=q(L,z.top+Z,Math.max(z.top+Z,z.bottom-Z)),d.outR=q(d.r.value*.5+q(j,-2400,2400)*.003+fr[n.index%6]*.6,-12,12),d.outS=n.scale,r.dropCount+=1,d.outOrder=r.dropCount,dt(),c.onItemDrop?.(c.entries[n.index],n.index,!1)},ye=n=>{let a=r.drag;if(a&&n.pointerId===a.id){let[j,re]=De(n.clientX,n.clientY);r.deskX=j,r.deskY=re;let z=performance.now();for(a.samples.push([z,j,re]);a.samples.length>2&&z-a.samples[0][0]>100;)a.samples.shift();if(!a.active){let Q=n.pointerType==="touch"?8:4;Math.hypot(n.clientX-a.clientX,n.clientY-a.clientY)>Q&&fe(a)}a.active&&ee(),k()}if(n.pointerType==="touch")return;let c=g.getBoundingClientRect();r.pointerX=q((n.clientX-c.left)/c.width*2-1,-1.5,1.5),r.pointerY=q((n.clientY-c.top)/c.height*2-1,-1.5,1.5);let d=n.target.closest?.("[data-folder-item]"),R=d&&g.contains(d)?Number(d.getAttribute("data-folder-item")):-1;if(r.hoveredItem=R,d&&R>=0&&!r.drag?.active){let j=d.getBoundingClientRect(),re=r.items[R];re&&(re.localX=q((n.clientX-j.left)/j.width*2-1,-1,1),re.localY=q((n.clientY-j.top)/j.height*2-1,-1,1))}r.hovered||(r.hovered=!0,oe.current.openOn==="hover"&&se.current(!0)),k()},be=n=>{n.pointerType==="touch"||r.drag?.active||(r.hovered=!1,r.pressed=!1,r.hoveredItem=-1,oe.current.openOn==="hover"&&se.current(!1),k())},ie=n=>{if(n.button>0)return;r.suppressClick=!1;let a=n.target.closest?.("[data-folder-item]");if(a&&g.contains(a)&&oe.current.draggable){let[c,d]=De(n.clientX,n.clientY);r.deskX=c,r.deskY=d,r.drag={index:Number(a.getAttribute("data-folder-item")),id:n.pointerId,clientX:n.clientX,clientY:n.clientY,downX:c,downY:d,grabX:0,grabY:0,scale:1,clip:null,active:!1,samples:[[performance.now(),c,d]]};try{a.setPointerCapture(n.pointerId)}catch{r.drag.id=n.pointerId}}else r.pressed=!0;k()},E=n=>{r.pressed=!1;let a=r.drag;a&&n.pointerId===a.id&&(r.drag=null,a.active&&M(a,n.type==="pointercancel")),k()},we=n=>{if(g.contains(n.target))return;let a=oe.current;r.focus>=0&&(r.focus=-1,k()),a.open&&a.closeOnOutsideClick&&se.current(!1)},Dt=n=>{if(n.key!=="Escape")return;if(r.focus>=0){r.focus=-1,k();return}let a=oe.current;a.open&&a.closeOnOutsideClick&&se.current(!1)};g.addEventListener("pointermove",ye),g.addEventListener("pointerleave",be),g.addEventListener("pointerdown",ie),window.addEventListener("pointerup",E),window.addEventListener("pointercancel",E),document.addEventListener("pointerdown",we),document.addEventListener("keydown",Dt),document.fonts?.ready.then(U);let Vt=null;return oe.current.intro&&!H&&(r.intro.phase="wait",g.style.opacity="0",typeof IntersectionObserver>"u"?I():(Vt=new IntersectionObserver(n=>{n.some(a=>a.isIntersecting)&&(Vt?.disconnect(),I())},{threshold:.2}),Vt.observe(g))),Le.current={wake:k,invalidate:U,consumeClick:()=>r.suppressClick?(r.suppressClick=!1,!0):!1,interactive:n=>oe.current.open||r.items[n]?.place==="out"||r.focus===n,select:n=>{let a=oe.current;a.zoomOnClick&&(r.focus=r.focus===n?-1:n),a.onItemClick?.(a.entries[n],n,ut.current[n]),k()},blur:()=>r.focus<0?!1:(r.focus=-1,k(),!0)},k(),()=>{cancelAnimationFrame(r.raf),g.removeEventListener("pointermove",ye),g.removeEventListener("pointerleave",be),g.removeEventListener("pointerdown",ie),window.removeEventListener("pointerup",E),window.removeEventListener("pointercancel",E),document.removeEventListener("pointerdown",we),document.removeEventListener("keydown",Dt),Vt?.disconnect(),Le.current=null}},[]),(0,N.useEffect)(()=>{if(!Ne)return;let g=bt.current;if(!g)return;let H=Er(g);if(!H)return;We.current=H,o(!0);let G=r=>{r.preventDefault(),We.current=null,o(!1)};return g.addEventListener("webglcontextlost",G),Le.current?.invalidate(),()=>{g.removeEventListener("webglcontextlost",G),H.dispose(),We.current===H&&(We.current=null),o(!1)}},[Ne]),(0,N.useEffect)(()=>{Le.current?.wake()});let Be=()=>{Le.current?.blur()||B!=="hover"&&xe(!he)},lt=(g,H)=>{let G=Le.current;if(G){if(G.consumeClick()){g.stopPropagation();return}G.interactive(H)&&(g.stopPropagation(),G.select(H))}},Rt={"--folder-rgb":ge.join(", "),"--folder-base":Ve(ge),"--folder-front-top":Ve(Je(ge,[255,255,255],.12)),"--folder-front-bottom":Ve(Je(ge,[0,0,0],.06)),"--folder-inside-top":je,"--folder-inside-bottom":f,"--folder-tab-ink":mr(ke)>.6?"rgba(0, 0, 0, 0.72)":"rgba(255, 255, 255, 0.92)","--folder-paper":Ve(qe),"--folder-paper-ink":Ve(Je(qe,[0,0,0],.11)),"--folder-paper-ink-strong":Ve(Je(qe,[0,0,0],.28)),"--folder-paper-text":Ve(Je(qe,[0,0,0],.72)),"--folder-w":`${V.w}px`,"--folder-h":`${V.h}px`,"--folder-tab-h":`${V.tabH}px`,"--folder-front-y":`${V.frontTop}px`,"--folder-front-h":`${V.frontH}px`,"--folder-r":`${V.r}px`,"--folder-front-radius":pe?`0 ${V.r}px ${V.r}px 0`:`${V.r}px`,"--folder-doc-w":`${V.docW}px`,"--folder-doc-h":`${V.docH}px`,"--folder-frost":`${(1.5+q(K,0,1)*10)*Fe}px`,"--folder-depth":`${oe.current.depth}px`,"--folder-scale":Fe,...oo},ft=Io(V);return(0,O.jsxs)("div",{ref:Ot,className:`folder-root${Ut?` ${Ut}`:""}`,"data-mode":pe?"book":"flap","data-variant":s,"data-theme":et==="light"?"light":"dark","data-open":he?"":void 0,"data-gl":Ne&&te?"":void 0,"data-draggable":F?"":void 0,style:Rt,children:[(0,O.jsxs)("div",{className:"folder-stage",role:"button",tabIndex:0,"aria-expanded":he,"aria-label":e?`${e} folder`:"Folder",onClick:Be,onKeyDown:g=>{g.target===g.currentTarget&&(g.key==="Enter"||g.key===" ")&&(g.preventDefault(),Be())},children:[(0,O.jsx)("span",{ref:st,className:"folder-layer folder-ground","aria-hidden":"true"}),pe&&(0,O.jsx)("span",{ref:ct,className:"folder-layer folder-cast","aria-hidden":"true"}),(0,O.jsxs)("div",{ref:tt,className:"folder-layer folder-back","aria-hidden":"true",children:[(0,O.jsx)("div",{className:"folder-back-fill",style:{clipPath:`path('${ft}')`},children:pe&&(0,O.jsx)("span",{className:"folder-gutter"})}),(0,O.jsx)("svg",{className:"folder-back-rim",width:V.w,height:Oe,viewBox:`0 0 ${V.w} ${Oe}`,children:(0,O.jsx)("path",{className:"folder-focus",d:ft})}),e&&(0,O.jsx)("span",{className:"folder-tab-text",style:{left:V.tabX,width:V.tabW},children:e})]}),rt.map((g,H)=>{let G=he||ro.includes(H);return(0,O.jsx)("div",{ref:r=>{ut.current[H]=r},className:"folder-layer folder-item","data-folder-item":H,role:G?"button":void 0,tabIndex:G?0:-1,onClick:r=>lt(r,H),onKeyDown:r=>{!G||r.key!=="Enter"&&r.key!==" "||(r.preventDefault(),r.stopPropagation(),Le.current?.select(H))},children:Lr(g)},(0,N.isValidElement)(g)&&g.key!=null?g.key:H)}),pe&&(0,O.jsx)("span",{ref:ot,className:"folder-layer folder-shade","aria-hidden":"true"}),(0,O.jsxs)("div",{ref:Bt,className:"folder-layer folder-front","data-face":"outer","aria-hidden":"true",children:[(0,O.jsx)("div",{className:"folder-face folder-face-outer"}),pe&&(0,O.jsx)("div",{className:"folder-face folder-face-inner",children:(0,O.jsx)("span",{className:"folder-inner-gutter"})})]}),Ne&&(0,O.jsx)("canvas",{ref:bt,className:"folder-glass","aria-hidden":"true",style:{left:Ye.x,top:Ye.y,width:Ye.width,height:Ye.height}})]}),e&&(0,O.jsx)("span",{ref:Xt,className:"folder-tab-text folder-measure","aria-hidden":"true",children:e})]})},Ur=Dr;export{_r as a,Ur as b};
