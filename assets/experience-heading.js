import{a as dt}from"./chunks/chunk-B46RH5QZ.js";import{b as Mn}from"./chunks/chunk-MN5JJLLX.js";import{a as qt,b as St}from"./chunks/chunk-M5B5QRPP.js";import{b as je,c as Rt}from"./chunks/chunk-NBXT3XRR.js";Rt();Rt();var lt=je(qt());var Wt=je(St()),An=`#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec2 aCenter;
layout(location = 2) in vec4 aState;
uniform mat3 uView;
uniform vec2 uCanvas;
uniform vec2 uOffset;
uniform vec2 uLine;
uniform float uStretch;
uniform float uHead;
uniform float uPad;
uniform float uFar;
out vec2 vLocal;
out vec2 vHalf;
out float vEmphasis;
out float vFlash;
out float vAngle;
out float vShown;
void main() {
  float angle = aState.x;
  float emphasis = aState.y;
  float halfLength = uLine.x * (1.0 + uStretch * emphasis);
  float halfWidth = uLine.y;
  vec2 extent = vec2(halfLength + uPad, max(halfWidth, uHead * halfLength) + uPad);
  vec2 local = aCorner * extent;
  vec2 axis = vec2(cos(angle), sin(angle));
  vec2 point = aCenter + axis * local.x + vec2(-axis.y, axis.x) * local.y;
  vec3 screen = uView * vec3(point, 1.0);
  vec2 scale = vec2(2.0 / uCanvas.x, -2.0 / uCanvas.y);
  vec2 shift = vec2(-1.0 + 2.0 * uOffset.x / uCanvas.x, 1.0 - 2.0 * uOffset.y / uCanvas.y);
  gl_Position = vec4(screen.xy * scale + shift * screen.z, 0.0, screen.z);
  float depth = (uView * vec3(aCenter, 1.0)).z;
  vLocal = local;
  vHalf = vec2(halfLength, halfWidth);
  vEmphasis = emphasis;
  vFlash = aState.z;
  vAngle = angle;
  vShown = aState.w * (1.0 - smoothstep(uFar * 0.45, uFar, depth));
}`,Rn=`#version 300 es
precision highp float;
in vec2 vLocal;
in vec2 vHalf;
in float vEmphasis;
in float vFlash;
in float vAngle;
in float vShown;
out vec4 fragColor;
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAccentMix;
uniform float uOpacity;
uniform float uFade;
uniform int uShape;
uniform float uHead;
uniform float uRainbow;
uniform float uTone;
uniform float uPeriod;
uniform vec2 uCanvas;
uniform vec2 uOffset;
uniform vec2 uPixels;
uniform vec2 uEdge;

float ndot(vec2 a, vec2 b) {
  return a.x * b.x - a.y * b.y;
}

float rhombus(vec2 p, vec2 b) {
  p = abs(p);
  float h = clamp(ndot(b - 2.0 * p, b) / dot(b, b), -1.0, 1.0);
  float d = length(p - 0.5 * b * vec2(1.0 - h, 1.0 + h));
  return d * sign(p.x * b.y + p.y * b.x - b.x * b.y);
}

float triangle(vec2 p, vec2 q) {
  p.x = abs(p.x);
  vec2 a = p - q * clamp(dot(p, q) / dot(q, q), 0.0, 1.0);
  vec2 b = p - q * vec2(clamp(p.x / q.x, 0.0, 1.0), 1.0);
  float s = -sign(q.y);
  vec2 d = min(vec2(dot(a, a), s * (p.x * q.y - p.y * q.x)), vec2(dot(b, b), s * (p.y - q.y)));
  return -sqrt(d.x) * sign(d.y);
}

float capsule(vec2 p, float from, float to, float radius) {
  float x = clamp(p.x, from, to);
  return length(vec2(p.x - x, p.y)) - radius;
}

float feather(float distance, float zone) {
  if (zone <= 0.0) return 1.0;
  float t = clamp(distance / zone, 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 spectrum(float hue, float tone) {
  vec3 k = clamp(abs(fract(hue + vec3(0.0, 2.0, 1.0) / 3.0) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  float chroma = (1.0 - abs(2.0 * tone - 1.0)) * 0.92;
  return tone + chroma * (k - 0.5);
}

void main() {
  vec2 p = vLocal;
  float aa = max(length(fwidth(p)) * 0.7071, 0.0001);
  float halfWidth = max(vHalf.y, aa * 0.5);
  float thin = vHalf.y / halfWidth;
  float halfLength = max(vHalf.x, halfWidth);
  float d;
  if (uShape == 1) {
    float head = min(halfLength * 0.9, max(halfWidth * 4.5, halfLength * 0.55));
    float wing = max(uHead * halfLength, halfWidth * 2.2);
    float shaft = capsule(p, -halfLength + halfWidth, halfLength - head * 0.6, halfWidth);
    float tip = triangle(vec2(p.y, halfLength - p.x), vec2(wing, head));
    d = min(shaft, tip);
  } else if (uShape == 2) {
    d = rhombus(p, vec2(halfLength, max(uHead * halfLength, halfWidth)));
  } else {
    d = capsule(p, -halfLength + halfWidth, halfLength - halfWidth, halfWidth);
  }
  float coverage = clamp(0.5 - d / aa, 0.0, 1.0) * thin;
  if (coverage <= 0.0) discard;

  float emphasis = clamp(vEmphasis + vFlash, 0.0, 1.0);
  vec3 color = mix(uColor, uAccent, uAccentMix * emphasis);
  if (uShape == 2) {
    float north = smoothstep(-aa, aa, p.x);
    color = mix(uColor, uAccent, north);
  }
  if (uRainbow > 0.5) {
    float hue = fract(vAngle / uPeriod);
    vec3 tint = spectrum(hue, uTone);
    color = uShape == 2 ? mix(tint, uColor, 1.0 - smoothstep(-aa, aa, p.x)) : tint;
  }
  float alpha = uOpacity * mix(1.0 - uFade, 1.0, clamp(vEmphasis, 0.0, 1.0));
  alpha = clamp(alpha + vFlash * 0.6, 0.0, 1.0) * coverage * vShown;
  vec2 point = vec2(gl_FragCoord.x, uPixels.y - gl_FragCoord.y) * (uCanvas / uPixels) - uOffset;
  vec2 inside = min(point, uCanvas - 2.0 * uOffset - point);
  alpha *= feather(inside.x, uEdge.x) * feather(inside.y, uEdge.y);
  fragColor = vec4(color * alpha, alpha);
}`,Sn=["orbit","attract","spiral","dipole"],rn={line:0,arrow:1,needle:2},Jt=Math.PI*2,Ht=520,en=.34,sn=700,_n=1.1,En=.65,nn=4,Vt=3e4,ve=(e,o,n)=>Math.min(n,Math.max(o,e)),tn=e=>e*e*e*(e*(e*6-15)+10),_t=(e,o)=>{let n=o/2;return((e+n)%o+o)%o-n},Fn=(e,o)=>{let n=Math.imul(e+40503,2246822519)^Math.imul(o+9973,3266489917);return n=Math.imul(n^n>>>15,668265263),n=Math.imul(n^n>>>13,374761393),((n^n>>>16)>>>0)/4294967296*2-1},jt=e=>{let o=String(e||"").trim(),n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(o);if(n){let y=n[1].length===3?n[1].replace(/./g,A=>A+A):n[1];return[0,2,4].map(A=>parseInt(y.slice(A,A+2),16)/255)}let a=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(o);if(a)return[a[1],a[2],a[3]].map(y=>ve(parseFloat(y)/255,0,1));if(typeof document<"u"){let y=document.createElement("canvas").getContext("2d");if(y){y.fillStyle="#000000",y.fillStyle=o;let A=String(y.fillStyle);if(A!=="#000000"||/^(#0{3}|#0{6}|black)$/i.test(o))return jt(A)}}return[.94,.94,.94]},Cn=e=>(Math.max(...e)+Math.min(...e))/2,ln=(e,o,n)=>{let a=e.createShader(o);return a?(e.shaderSource(a,n),e.compileShader(a),a):null},kn=e=>{let o=ln(e,e.VERTEX_SHADER,An),n=ln(e,e.FRAGMENT_SHADER,Rn),a=o&&n?e.createProgram():null;return!o||!n||!a?(o&&e.deleteShader(o),n&&e.deleteShader(n),null):(e.attachShader(a,o),e.attachShader(a,n),e.linkProgram(a),{program:a,vertex:o,fragment:n})},cn=(e,{program:o,vertex:n,fragment:a})=>{let y=e.getProgramParameter(o,e.LINK_STATUS);if(!y){let u=!0;for(let B of[n,a])e.getShaderParameter(B,e.COMPILE_STATUS)||(console.error(e.getShaderInfoLog(B)),u=!1);u&&console.error(e.getProgramInfoLog(o))}if(e.deleteShader(n),e.deleteShader(a),!y)return e.deleteProgram(o),null;let A={},w=e.getProgramParameter(o,e.ACTIVE_UNIFORMS);for(let u=0;u<w;u++){let B=e.getActiveUniform(o,u);B&&(A[B.name]=e.getUniformLocation(o,B.name))}return{program:o,uniforms:A}},un=(e,o,n)=>{if(o&&e.getProgramParameter(n.program,o.COMPLETION_STATUS_KHR)===!1){requestAnimationFrame(()=>un(e,o,n));return}e.deleteShader(n.vertex),e.deleteShader(n.fragment),e.deleteProgram(n.program)},fn=(e,o)=>{let n=[];for(let a=0;a<3;a++)for(let y=0;y<3;y++)n.push(e[a*3]*o[y]+e[a*3+1]*o[y+3]+e[a*3+2]*o[y+6]);return n},dn=e=>{let[o,n,a,y,A,w,u,B,K]=e,Y=A*K-w*B,ye=w*u-y*K,Le=y*B-A*u,Ie=o*Y+n*ye+a*Le;return[Y,a*B-n*K,n*w-a*A,ye,o*K-a*u,a*y-o*w,Le,n*u-o*B,o*A-n*y].map(J=>J/Ie)},Zt=(e,o,n)=>{let a=e[6]*o+e[7]*n+e[8];return[(e[0]*o+e[1]*n+e[2])/a,(e[3]*o+e[4]*n+e[5])/a,a]},Ln=(e,o,n,a,y)=>{let A=e*Math.PI/180,w=o*Math.PI/180,u=Math.max(n,a)*1.25,B=[Math.cos(w),0,0,Math.sin(A)*Math.sin(w),Math.cos(A),0,Math.sin(w)*Math.cos(A)/u,-Math.sin(A)/u,1];if(y){let me=fn([1,0,n/2,0,1,a/2,0,0,1],B);return{forward:me,inverse:dn(me),minScale:1,maxScale:1}}let K=[[-n/2,-a/2],[n/2,-a/2],[n/2,a/2],[-n/2,a/2]].map(([me,ut])=>Zt(B,me,ut)),Y=K.map(me=>me[0]),ye=K.map(me=>me[1]),Le=Math.max(...Y)-Math.min(...Y),Ie=Math.max(...ye)-Math.min(...ye),J=Math.min(1,n/Math.max(1,Le),a/Math.max(1,Ie)),ze=(Math.max(...Y)+Math.min(...Y))/2,_e=(Math.max(...ye)+Math.min(...ye))/2,Ze=[J,0,n/2-ze*J,0,J,a/2-_e*J,0,0,1],se=fn(Ze,B),we=K.map(me=>J/Math.abs(me[2]));return{forward:se,inverse:dn(se),minScale:Math.min(...we),maxScale:Math.max(...we)}},Tn=(e,o,n,a,y)=>{let A=e.inverse,w=Math.max(a,y)*2,u=[[-w,-w],[o+w,-w],[o+w,n+w],[-w,n+w]],B=([J,ze])=>A[6]*J+A[7]*ze+A[8]-1/nn,K=[];if(u.forEach((J,ze)=>{let _e=u[(ze+1)%u.length],Ze=B(J),se=B(_e);if(Ze>=0&&K.push(J),Ze>=0!=se>=0){let we=Ze/(Ze-se);K.push([J[0]+(_e[0]-J[0])*we,J[1]+(_e[1]-J[1])*we])}}),K.length<3)return null;let Y=1/0,ye=1/0,Le=-1/0,Ie=-1/0;for(let[J,ze]of K){let _e=Zt(A,J,ze);Y=Math.min(Y,_e[0]),ye=Math.min(ye,_e[1]),Le=Math.max(Le,_e[0]),Ie=Math.max(Ie,_e[1])}return{fromColumn:Math.floor((Y+o/2)/a-.5)-1,toColumn:Math.ceil((Le+o/2)/a-.5)+1,fromRow:Math.floor((ye+n/2)/y-.5)-1,toRow:Math.ceil((Ie+n/2)/y-.5)+1}},Pn=e=>{let o=e.length,n=1/0,a=-1/0;for(let u=0;u<o;u++)n=Math.min(n,e[u]),a=Math.max(a,e[u]);let y=a>n?(o-1)/(a-n):0,A=new Uint32Array(o+1);for(let u=0;u<o;u++)A[Math.floor((e[u]-n)*y)+1]+=1;for(let u=0;u<o;u++)A[u+1]+=A[u];let w=new Uint32Array(o);for(let u=0;u<o;u++)w[A[Math.floor((e[u]-n)*y)]++]=u;for(let u=1;u<o;u++){let B=w[u],K=e[B],Y=u-1;for(;Y>=0&&e[w[Y]]>K;)w[Y+1]=w[Y],Y-=1;w[Y+1]=B}return w},In=({spacing:e=30,rows:o,columns:n,containerSize:a,lineColor:y="#efefef",accentColor:A,lineWidth:w=2,lineHeight:u=18,baseAngle:B=-10,mode:K="orbit",shape:Y="line",rainbow:ye=!1,radius:Le=200,fade:Ie=.65,edgeFade:J=0,stretch:ze=.4,reach:_e=0,scatter:Ze=0,inertia:se=.35,bounce:we=.3,ripple:me=.3,clickPulse:ut=!0,intro:Ot=!0,idle:Ut=!1,tiltX:Nt=0,tiltY:Ct=0,maxDevicePixelRatio:kt=2,className:Bt="",style:Lt})=>{let Tt=(0,lt.useRef)(null),Qe=(0,lt.useRef)(null),ht=(0,lt.useRef)(null),mt=(0,lt.useRef)(null),[yt,Oe]=(0,lt.useState)(0),De=typeof a=="number"?`${a}px`:a,be=!!De,r=jt(y),Ke=A?jt(A):null,W={square:be,spacing:Math.max(4,Number(e)||30),rows:o?ve(Math.round(o),1,400):0,columns:n?ve(Math.round(n),1,400):0,lineWidth:w,lineHeight:u,baseAngle:B*Math.PI/180,mode:Sn.includes(K)?K:"orbit",shape:rn[Y]!==void 0?Y:"line",color:r,accent:Ke??(Y==="needle"?jt("#f43f5e"):r),accentMix:Ke?1:0,rainbow:ye,tone:ve(Cn(r),.42,.66),radius:Math.max(1,Le),fade:ve(Ie,0,1),edgeFade:ve(J,0,1),stretch:ve(ze,0,2),reach:Math.max(0,_e),scatter:ve(Ze,0,1),inertia:ve(se,0,1),bounce:ve(we,0,1),ripple:ve(me,0,1),clickPulse:ut,intro:Ot,idle:Ut,tiltX:ve(Nt,-70,70),tiltY:ve(Ct,-70,70),maxRatio:ve(kt,.5,3)},at=(0,lt.useRef)(W);return at.current=W,(0,lt.useEffect)(()=>{mt.current?.()}),(0,lt.useEffect)(()=>{let Xe=Tt.current,C=Qe.current,O=ht.current;if(!Xe||!C||!O)return;let t=C.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"default"}),$=t?t.getExtension("KHR_parallel_shader_compile"):null,ce=t?kn(t):null,de=t&&ce&&!$?cn(t,ce):null;if(!t||!ce||!$&&!de)return;let G=window.matchMedia("(prefers-reduced-motion: reduce)").matches,pe=t.createVertexArray();t.bindVertexArray(pe);let Ue=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,Ue),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let fe=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,fe),t.enableVertexAttribArray(1),t.vertexAttribPointer(1,2,t.FLOAT,!1,0,0),t.vertexAttribDivisor(1,1);let le=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,le),t.enableVertexAttribArray(2),t.vertexAttribPointer(2,4,t.FLOAT,!1,0,0),t.vertexAttribDivisor(2,1),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);let M={width:1,height:1,pad:0,ratio:1,view:null,length:20,thickness:2,fill:!0,edgePad:1,minScale:1,maxScale:1,introSpeed:sn,bounds:[0,0,0,0],span:[0,0,0,0],key:""},i={x:0,y:0,vx:0,vy:0,time:0,seen:!1,inside:!1,away:0},c={x:0,y:0,heading:0},p=[],R=0,U=new Float32Array(0),g=new Int32Array(0),P=new Float32Array(0),I=new Float32Array(0),D=new Float32Array(0),T=new Float32Array(0),N=new Float32Array(0),_=new Float32Array(0),d=new Float32Array(0),k=new Uint8Array(0),te=new Float32Array(0),Ee=-1,ne=at.current.intro&&!G&&yt===0,Me=0,q=0,H=0,V=!0,Ae=document.visibilityState!=="hidden",xe=!1,Ye=!0,f=h=>typeof h=="number"?h:(O.style.width=String(h),O.getBoundingClientRect().width),l=(h,m,x,z,ue,Q)=>{let ee=h/z,Ce=m/ue,ge=Q?Tn(x,h,m,ee,Ce):{fromColumn:0,toColumn:z-1,fromRow:0,toRow:ue-1},he=x.forward,Be=Zt(he,0,0),$e=.49*Math.min(ee,Ce),Te=Se=>{let ke=0;if(!ge)return ke;for(let X=ge.fromRow;X<=ge.toRow;X++){let Pe=(X+.5)*Ce-m/2;for(let We=ge.fromColumn;We<=ge.toColumn;We++){let st=(We+.5)*ee-h/2,nt=he[6]*st+he[7]*Pe+he[8],gt=(he[0]*st+he[1]*Pe+he[2])/nt,S=(he[3]*st+he[4]*Pe+he[5])/nt;if(Q){if(nt<=0||nt>nn)continue;let re=$e/nt;if(gt<-re||gt>h+re||S<-re||S>m+re)continue}Se&&Se(ke,We,X,st,Pe,nt,gt,S),ke+=1}}return ke},wt=Te(null),oe=Math.min(wt,Vt),He=null;if(wt>Vt){let Se=new Float64Array(wt);Te((X,Pe,We,st,nt,gt)=>{Se[X]=gt});let ke=Pn(Se);He=new Int32Array(wt).fill(-1);for(let X=0;X<oe;X++)He[ke[X]]=X}let[Pt,bt,pt,xt]=M.span,ft=new Int32Array(pt*xt);for(let Se=0;Se<R;Se++)ft[(g[Se*2+1]-bt)*pt+g[Se*2]-Pt]=Se+1;let Ve={centers:new Float32Array(oe*2),cells:new Int32Array(oe*2),reveal:new Float32Array(oe),seeds:new Float32Array(oe),rests:new Float32Array(oe),angles:new Float32Array(oe),speeds:new Float32Array(oe),seenX:new Float32Array(oe),seenY:new Float32Array(oe),pending:new Uint8Array(oe)},s=0,Mt=1/0,It=0,tt=[1/0,1/0,-1/0,-1/0],Re=[1/0,1/0,-1/0,-1/0];Te((Se,ke,X,Pe,We,st,nt,gt)=>{let S=He?He[Se]:Se;if(S<0)return;let re=Math.hypot(nt-Be[0],gt-Be[1]);Ve.centers[S*2]=Pe,Ve.centers[S*2+1]=We,Ve.cells[S*2]=ke,Ve.cells[S*2+1]=X,Ve.reveal[S]=re,Ve.seeds[S]=Fn(ke,X),s=Math.max(s,re),Mt=Math.min(Mt,st),It=Math.max(It,st),tt[0]=Math.min(tt[0],Pe),tt[1]=Math.min(tt[1],We),tt[2]=Math.max(tt[2],Pe),tt[3]=Math.max(tt[3],We),Re[0]=Math.min(Re[0],ke),Re[1]=Math.min(Re[1],X),Re[2]=Math.max(Re[2],ke),Re[3]=Math.max(Re[3],X);let ot=ke-Pt,zt=X-bt,At=ot>=0&&ot<pt&&zt>=0&&zt<xt?ft[zt*pt+ot]-1:-1;if(At<0){Ve.pending[S]=1;return}Ve.angles[S]=T[At],Ve.speeds[S]=N[At],Ve.seenX[S]=_[At],Ve.seenY[S]=d[At]}),R=oe,{centers:U,cells:g,reveal:P,seeds:D,rests:I,angles:T,speeds:N,seenX:_,seenY:d,pending:k}=Ve,te=new Float32Array(oe*4),M.introSpeed=Math.max(sn,s/_n),M.bounds=oe?tt:[0,0,0,0],M.span=oe?[Re[0],Re[1],Re[2]-Re[0]+1,Re[3]-Re[1]+1]:[0,0,0,0],M.minScale=oe?1/It:1,M.maxScale=oe?1/Mt:1,t.bindBuffer(t.ARRAY_BUFFER,fe),t.bufferData(t.ARRAY_BUFFER,U,t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,le),t.bufferData(t.ARRAY_BUFFER,te.byteLength||16,t.DYNAMIC_DRAW)},v=()=>{let h=at.current,m=Xe.getBoundingClientRect(),x=Math.max(1,m.width),z=Math.max(1,m.height),ue=Math.max(1,f(h.lineHeight)),Q=Math.max(.25,f(h.lineWidth)),ee=!h.square,Ce=ee&&(h.tiltX!==0||h.tiltY!==0),ge=Ln(h.tiltX,h.tiltY,x,z,ee),he=Math.min(window.devicePixelRatio||1,h.maxRatio),Be=Math.max(1,Math.round(h.columns||(h.rows?h.rows*x/z:x/h.spacing))),$e=Math.max(1,Math.round(h.rows||(h.columns?h.columns*z/x:z/h.spacing)));if(Be*$e>Vt){let ft=Math.sqrt(Be*$e/Vt);Be=Math.max(1,Math.floor(Be/ft)),$e=Math.max(1,Math.floor($e/ft))}let Te=[ee,Be,$e,x.toFixed(1),z.toFixed(1),Ce?`${h.tiltX},${h.tiltY}`:""].join("|");Te!==M.key&&(M.key=Te,l(x,z,ge,Be,$e,Ce));let wt=ee?M.minScale:ge.minScale,oe=ee?M.maxScale:ge.maxScale,He=ee?0:Math.ceil((ue*(1+h.stretch)+Q*2)*Math.max(1,oe)+8),Pt=x+He*2,bt=z+He*2;C.style.left=`${-He}px`,C.style.top=`${-He}px`,C.style.width=`${Pt}px`,C.style.height=`${bt}px`;let pt=Math.max(1,Math.round(Pt*he)),xt=Math.max(1,Math.round(bt*he));(C.width!==pt||C.height!==xt)&&(C.width=pt,C.height=xt),Object.assign(M,{width:x,height:z,pad:He,ratio:he,view:ge,length:ue,thickness:Q,fill:ee,edgePad:2/(he*Math.max(.05,wt))})},E=(h,m,x,z)=>{let ue=x-U[m*2],Q=z-U[m*2+1];if(h.mode==="dipole"){let Ce=Math.hypot(ue,Q)||1,ge=-ue/Ce,he=-Q/Ce,Be=Math.cos(c.heading),$e=Math.sin(c.heading),Te=Be*ge+$e*he;return Math.atan2(3*Te*he-$e,3*Te*ge-Be)}let ee=Math.atan2(Q,ue);return h.mode==="attract"?ee:h.mode==="spiral"?ee+Math.PI/4:ee+Math.PI/2},F=h=>{if(Me=0,xe)return;if(!de){if(!$||t.isContextLost())return;if(!t.getProgramParameter(ce.program,$.COMPLETION_STATUS_KHR)){q=Math.max(q,h),V&&Ae&&(Me=requestAnimationFrame(F));return}if(de=cn(t,ce),!de){xe=!0;return}}let m=at.current,x=ve((h-q)/1e3||0,0,.05);q=Math.max(q,h),H+=x,Ye&&v(),Ye=!1;let z=m.shape==="line"?Math.PI:Jt,ue=m.scatter*Math.PI*.5;for(let s=0;s<R;s++)I[s]=m.baseAngle+Math.PI/2+D[s]*ue;let Q=m.idle&&!G&&(!i.seen||i.away>1.2);i.seen&&!i.inside&&(i.away+=x);let ee=i.seen?i.x:0,Ce=i.seen?i.y:0;if(Q){let s=Math.min(M.width,M.height)*.32;ee=Math.cos(H*.37)*s+Math.sin(H*.21)*s*.35,Ce=Math.sin(H*.53+1.3)*s*.8}let ge=1-Math.exp(-x/(i.seen&&!Q?.035:.6));if(c.x+=(ee-c.x)*ge,c.y+=(Ce-c.y)*ge,Math.hypot(i.vx,i.vy)>40){let s=_t(Math.atan2(i.vy,i.vx)-c.heading,Jt);c.heading+=s*(1-Math.exp(-x/.25))}i.vx*=Math.exp(-x/.12),i.vy*=Math.exp(-x/.12),ne&&Ee<0&&(Ee=H);let Be=ne?H-Ee:1/0,$e=!1,Te=m.inertia<=0||G?0:Math.pow(6+42*Math.pow(1-m.inertia,2),2),wt=Te?2*Math.sqrt(Te)*(1-.75*m.bounce):0,oe=Te?Math.max(1,Math.ceil(x/(1/240))):0,He=oe?x/oe:0,Pt=G?0:m.ripple/900,bt=m.radius,pt=m.reach*.55,xt=m.reach;for(let s=p.length-1;s>=0;s--)H-p[s].start>p[s].life&&p.splice(s,1);let ft=!1;for(let s=0;s<R;s++){let Mt=U[s*2],It=U[s*2+1],tt=k[s]===1;if(tt)_[s]=c.x,d[s]=c.y;else{let S=Math.hypot(c.x-Mt,c.y-It),re=Pt*S,ot=re>0?1-Math.exp(-x/re):1;_[s]+=(c.x-_[s])*ot,d[s]+=(c.y-d[s])*ot,Math.abs(c.x-_[s])+Math.abs(c.y-d[s])>.05&&(ft=!0)}let Re=_[s],Se=d[s],ke=Math.hypot(Re-Mt,Se-It),X=E(m,s,Re,Se),Pe=I[s];if(xt>0){let S=ve((xt-ke)/Math.max(1,xt-pt),0,1);X=Pe+_t(X-Pe,z)*tn(S)}let We=1;if(ne){let S=(Be-P[s]/M.introSpeed)/En,re=tn(ve(S,0,1));S<1&&($e=!0),X=Pe+_t(X-Pe,z)*re,We=ve(S*2.5,0,1)}if(tt)T[s]=ne?Pe:X,N[s]=0,k[s]=0;else if(!Te)T[s]=T[s]+_t(X-T[s],z),N[s]=0;else{let S=T[s],re=N[s];for(let ot=0;ot<oe;ot++)re+=(Te*_t(X-S,z)-wt*re)*He,S+=re*He;Math.abs(re)<.002&&Math.abs(_t(X-S,z))<5e-4?(S+=_t(X-S,z),re=0):ft=!0,(S>40||S<-40)&&(S=_t(S,Jt)),T[s]=S,N[s]=re}let st=0,nt=0;for(let S of p){let re=(H-S.start)*Ht,ot=Math.hypot(Mt-S.x,It-S.y),zt=(re-ot)/(Ht*en);zt>0&&zt<1&&(st+=tn(zt)*z);let At=(re-ot-Ht*en*.5)/60;nt+=Math.exp(-At*At)*Math.max(0,1-(H-S.start)/S.life)}let gt=Math.exp(-(ke*ke)/(bt*bt))*We;te[s*4]=T[s]+st,te[s*4+1]=gt,te[s*4+2]=Math.min(1,nt*.9)*We,te[s*4+3]=We}if(ne&&!$e&&H-Ee>.2&&(ne=!1),Math.abs(ee-c.x)+Math.abs(Ce-c.y)>.05&&(ft=!0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,C.width,C.height),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),R&&M.view){let s=de.uniforms;t.useProgram(de.program),t.uniformMatrix3fv(s.uView,!0,M.view.forward),t.uniform2f(s.uCanvas,M.width+M.pad*2,M.height+M.pad*2),t.uniform2f(s.uOffset,M.pad,M.pad),t.uniform2f(s.uLine,M.length/2,M.thickness/2),t.uniform1f(s.uStretch,m.stretch),t.uniform1f(s.uHead,m.shape==="needle"?.16:m.shape==="arrow"?.32:0),t.uniform1f(s.uPad,M.edgePad),t.uniform1f(s.uFar,M.fill?nn:1e6),t.uniform3fv(s.uColor,m.color),t.uniform3fv(s.uAccent,m.accent),t.uniform1f(s.uAccentMix,m.accentMix),t.uniform1f(s.uOpacity,1),t.uniform1f(s.uFade,m.fade),t.uniform1i(s.uShape,rn[m.shape]),t.uniform1f(s.uRainbow,m.rainbow?1:0),t.uniform1f(s.uTone,m.tone),t.uniform1f(s.uPeriod,z),t.uniform2f(s.uPixels,C.width,C.height),t.uniform2f(s.uEdge,m.edgeFade*.34*M.width,m.edgeFade*.44*M.height),t.bindVertexArray(pe),t.bindBuffer(t.ARRAY_BUFFER,le),t.bufferSubData(t.ARRAY_BUFFER,0,te),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,R)}(ft||ne||p.length>0||Q)&&V&&Ae&&(Me=requestAnimationFrame(F))},b=()=>{Me||xe||!V||!Ae||(q=performance.now(),Me=requestAnimationFrame(F))};mt.current=()=>{Ye=!0,b()};let j=(h,m)=>{if(!M.view)return null;let x=Xe.getBoundingClientRect(),[z,ue,Q]=Zt(M.view.inverse,h-x.left,m-x.top);if(Q<=0)return null;let ee=h>=x.left&&h<=x.right&&m>=x.top&&m<=x.bottom;return{x:z,y:ue,inside:ee}},Ge=h=>{if(!V||document.hidden)return;let m=j(h.clientX,h.clientY);if(!m)return;let x=performance.now(),z=Math.max(1,x-i.time)/1e3;i.seen&&z<.2&&(i.vx=i.vx*.6+(m.x-i.x)/z*.4,i.vy=i.vy*.6+(m.y-i.y)/z*.4),i.time=x,i.x=m.x,i.y=m.y,i.seen=!0,i.inside=m.inside,m.inside&&(i.away=0),b()},it=h=>{if(!V||document.hidden||(Ge(h),!at.current.clickPulse||G||!R))return;let x=j(h.clientX,h.clientY);if(!x||!(M.fill?x.inside:Math.abs(x.x)<=M.width/2&&Math.abs(x.y)<=M.height/2))return;let[ue,Q,ee,Ce]=M.bounds,ge=Math.max(Math.hypot(x.x-ue,x.y-Q),Math.hypot(x.x-ee,x.y-Q),Math.hypot(x.x-ue,x.y-Ce),Math.hypot(x.x-ee,x.y-Ce));p.push({x:x.x,y:x.y,start:H,life:Math.min(6,ge/Ht+en+.1)}),p.length>6&&p.shift(),b()},Z=()=>{i.inside=!1,b()};window.addEventListener("pointermove",Ge,{passive:!0}),window.addEventListener("pointerdown",it,{passive:!0}),document.documentElement.addEventListener("pointerleave",Z);let Fe=h=>{h.preventDefault(),xe=!0,cancelAnimationFrame(Me),Me=0},rt=()=>Oe(h=>h+1);C.addEventListener("webglcontextlost",Fe),C.addEventListener("webglcontextrestored",rt);let Ne=new ResizeObserver(()=>{Ye=!0,b()});Ne.observe(Xe);let Je=()=>{Ye=!0,b()};window.addEventListener("resize",Je);let qe=new IntersectionObserver(h=>{V=h.some(m=>m.isIntersecting),b()});qe.observe(Xe);let et=()=>{Ae=document.visibilityState!=="hidden",b()};return document.addEventListener("visibilitychange",et),b(),()=>{cancelAnimationFrame(Me),mt.current=null,Ne.disconnect(),qe.disconnect(),window.removeEventListener("pointermove",Ge),window.removeEventListener("pointerdown",it),window.removeEventListener("resize",Je),document.documentElement.removeEventListener("pointerleave",Z),document.removeEventListener("visibilitychange",et),C.removeEventListener("webglcontextlost",Fe),C.removeEventListener("webglcontextrestored",rt),t.isContextLost()||(t.deleteBuffer(Ue),t.deleteBuffer(fe),t.deleteBuffer(le),t.deleteVertexArray(pe),C.isConnected?xe||un(t,$,ce):t.getExtension("WEBGL_lose_context")?.loseContext())}},[yt]),(0,Wt.jsxs)("div",{ref:Tt,className:`magnet-lines${be?" magnet-lines--square":""}${Bt?` ${Bt}`:""}`,style:be?{width:De,...Lt}:Lt,children:[(0,Wt.jsx)("canvas",{ref:Qe,className:"magnet-lines__canvas","aria-hidden":"true"}),(0,Wt.jsx)("span",{ref:ht,className:"magnet-lines__probe","aria-hidden":"true"})]})},hn=In;var Yt=je(Mn()),vt=je(qt());Rt();var L=je(qt());var ae=je(St()),mn=typeof window<"u"?L.useLayoutEffect:L.useEffect,$t=(e,o,n)=>e<o?o:e>n?n:e,Qt=`radial-gradient(circle var(--mh-spot-r, 160px) at var(--mh-spot-x, 50%) var(--mh-spot-y, 50%), ${Array.from({length:9},(e,o)=>{let n=o/8,a=$t((n-.1)/.9,0,1);return`rgba(0, 0, 0, ${(a*a*a*(a*(a*6-15)+10)).toFixed(3)}) ${(n*100).toFixed(1)}%`}).join(", ")})`,zn=({text:e="Designed in the details",tag:o="h2",mediaType:n="image",src:a="",poster:y="",fillScale:A=1.25,parallax:w=26,drift:u=18,hoverZoom:B=0,brightness:K=1,saturation:Y=1,grayscale:ye=!1,tint:Le="",spotlight:Ie=!1,spotlightRadius:J=160,outline:ze=!1,outlineColor:_e="",outlineWidth:Ze=1,reveal:se="rise",duration:we=1.1,stagger:me=.09,trigger:ut="view",align:Ot="center",weight:Ut=700,tracking:Nt=-.03,lineHeight:Ct=1.06,textScale:kt=.115,className:Bt="",style:Lt,...Tt})=>{let Qe=(0,L.useRef)(null),ht=(0,L.useRef)({width:0,height:0}),mt=(0,L.useRef)(null),yt=(0,L.useRef)(null),Oe=(0,L.useRef)(null),De=(0,L.useRef)(null),be=(0,L.useRef)([]),r=(0,L.useRef)([]),Ke=(0,L.useRef)([]),W=(0,L.useRef)([]),at=(0,L.useRef)([]),Xe=(0,L.useRef)([]),C=(0,L.useRef)(null),O=(0,L.useRef)({x:0,y:0,tx:0,ty:0,zoom:0,px:0,py:0,sx:0,sy:0,lit:!1}),t=(0,L.useRef)({transform:"",filter:"",spot:""}),$=(0,L.useRef)(()=>{}),ce=`mh-${(0,L.useId)().replace(/[^a-zA-Z0-9_-]/g,"")}`,de=(0,L.useMemo)(()=>String(e).split(/\s+/).filter(Boolean),[e]),G=(0,L.useMemo)(()=>de.flatMap((i,c)=>Array.from(i).map(p=>({char:p,w:c}))),[de]),pe=(0,L.useRef)({});pe.current={fillScale:A,parallax:w,drift:u,hoverZoom:B,brightness:K,saturation:Y,grayscale:ye,textScale:kt,spotlight:Ie};let Ue=(0,L.useCallback)(()=>{let i=Qe.current,c=De.current;if(!i||!c)return;let p=pe.current,R=O.current,U=p.fillScale*(1+Math.max(0,R.zoom)),g=Math.max(0,(U-1)/2*ht.current.width),P=Math.max(0,(U-1)/2*ht.current.height),I=`translate3d(${$t(R.x,-g,g).toFixed(2)}px, ${$t(R.y,-P,P).toFixed(2)}px, 0) scale(${U.toFixed(4)})`,D=`brightness(${p.brightness}) saturate(${p.saturation})${p.grayscale?" grayscale(1)":""}`,T=t.current;T.transform!==I&&(T.transform=I,c.style.transform=I),T.filter!==D&&(T.filter=D,c.style.filter=D);let N=Oe.current;if(N&&p.spotlight){let _=`${R.sx.toFixed(1)}px ${R.sy.toFixed(1)}px`;T.spot!==_&&(T.spot=_,N.style.setProperty("--mh-spot-x",`${R.sx.toFixed(1)}px`),N.style.setProperty("--mh-spot-y",`${R.sy.toFixed(1)}px`))}},[]),fe=(0,L.useCallback)(()=>{let i=at.current,c=Xe.current;for(let p=0;p<Ke.current.length;p+=1){let R=Ke.current[p];if(!R)continue;let U=i[p],g=c[p];if(!U||!g||g.x===0&&g.y===0&&g.s===1){R.hasAttribute("transform")&&R.removeAttribute("transform");continue}let P=Math.max(g.s,1e-4),I=U.cx*(1-P)+g.x*(U.cx-U.lc),D=U.cy*(1-P)+g.y;R.setAttribute("transform",`translate(${I.toFixed(2)} ${D.toFixed(2)}) scale(${P.toFixed(4)})`)}},[]),le=(0,L.useCallback)(()=>{let i=Qe.current,c=mt.current;if(!i||!c)return;let p=pe.current;i.style.fontSize=`${$t(i.clientWidth*p.textScale,20,200).toFixed(1)}px`;let R=window.getComputedStyle(c),U=parseFloat(R.fontSize)||48,g=i.getBoundingClientRect();ht.current={width:i.clientWidth,height:i.clientHeight};let P=i.offsetWidth&&g.width/i.offsetWidth||1,I=document.createRange(),D=[],T=0;for(let d=0;d<be.current.length;d+=1){let k=be.current[d],te=r.current[d],Ee=k?.firstChild;if(!k||!te||!Ee||Ee.nodeType!==3){T+=Array.from(k?.textContent??"").length;continue}let ne=k.getBoundingClientRect(),Me=te.offsetTop,q=0;for(let H of Array.from(Ee.data)){I.setStart(Ee,q),I.setEnd(Ee,q+H.length),q+=H.length;let V=I.getBoundingClientRect(),Ae=k.offsetLeft+(V.left-ne.left)/P,xe=V.width/P;D[T]={x:Ae,y:Me,w:xe,cx:Ae+xe/2,cy:Me-U*.36,lc:0},T+=1}}let N=new Map;for(let d of D){if(!d)continue;let k=N.get(d.y)??{left:1/0,right:-1/0};k.left=Math.min(k.left,d.x),k.right=Math.max(k.right,d.x+d.w),N.set(d.y,k)}for(let d of D){if(!d)continue;let k=N.get(d.y);d.lc=(k.left+k.right)/2}at.current=D;let _=d=>{d&&(d.style.fontFamily=R.fontFamily,d.style.fontSize=R.fontSize,d.style.fontWeight=R.fontWeight,d.style.fontStyle=R.fontStyle,d.style.letterSpacing=R.letterSpacing)};for(let d=0;d<D.length;d+=1){let k=D[d];for(let te of[Ke.current[d],W.current[d]])!te||!k||(te.setAttribute("x",k.x.toFixed(2)),te.setAttribute("y",`${k.y}`),_(te))}fe(),Ue()},[Ue,fe]);return(0,L.useEffect)(()=>{let i=Qe.current;if(!i)return;let c=!0,p=!1,R=new ResizeObserver(()=>{p=!0,d()});R.observe(i),document.fonts?.ready&&document.fonts.ready.then(()=>c&&le()).catch(()=>{});let U=window.matchMedia?.("(prefers-reduced-motion: reduce)"),g=O.current,P=0,I=0,D=0,T=!0,N=!1,_=q=>{P=0,p&&(p=!1,le());let H=I?Math.min(.05,(q-I)/1e3):0;I=q;let V=pe.current,Ae=!!U?.matches;if(Ae)g.x=0,g.y=0,g.zoom=0;else{D+=H;let xe=Math.sin(D*.21)*V.drift,Ye=Math.cos(D*.17)*V.drift*.6,f=1-Math.exp(-H/.18);g.x+=(g.tx+xe-g.x)*f,g.y+=(g.ty+Ye-g.y)*f,g.zoom+=((N?V.hoverZoom:0)-g.zoom)*(1-Math.exp(-H/.35))}if(V.spotlight){let xe=i.clientWidth,Ye=i.clientHeight,f=xe/2,l=Ye/2;if(N?(f=g.px,l=g.py):Ae||(f=xe*(.5+.36*Math.sin(D*.37)),l=Ye*(.5+.22*Math.sin(D*.61+.9))),!g.lit||Ae)g.sx=f,g.sy=l,g.lit=!0;else{let v=1-Math.exp(-H/(N?.12:.6));g.sx+=(f-g.sx)*v,g.sy+=(l-g.sy)*v}}else g.lit=!1;Ue(),T&&!Ae&&c&&(P=requestAnimationFrame(_))},d=()=>{P||!c||!T||document.hidden||(I=0,P=requestAnimationFrame(_))};$.current=d;let k=q=>{let H=pe.current,V=i.getBoundingClientRect(),Ae=(q.clientX-V.left)/(V.width||1)*2-1,xe=(q.clientY-V.top)/(V.height||1)*2-1;g.tx=$t(Ae,-1,1)*-Math.max(0,H.parallax),g.ty=$t(xe,-1,1)*-Math.max(0,H.parallax),g.px=(q.clientX-V.left)/(V.width||1)*i.clientWidth,g.py=(q.clientY-V.top)/(V.height||1)*i.clientHeight,H.spotlight&&d()},te=q=>{N=q.pointerType!=="touch",k(q),d()},Ee=()=>{N=!1,g.tx=0,g.ty=0,d()},ne=()=>{T&&!document.hidden?d():(cancelAnimationFrame(P),P=0)};document.addEventListener("visibilitychange",ne),U?.addEventListener("change",d);let Me=new IntersectionObserver(([q])=>{T=q.isIntersecting,ne()});return Me.observe(i),i.addEventListener("pointermove",k),i.addEventListener("pointerenter",te),i.addEventListener("pointerleave",Ee),d(),()=>{c=!1,cancelAnimationFrame(P),P=0,document.removeEventListener("visibilitychange",ne),U?.removeEventListener("change",d),$.current=()=>{},R.disconnect(),Me.disconnect(),i.removeEventListener("pointermove",k),i.removeEventListener("pointerenter",te),i.removeEventListener("pointerleave",Ee)}},[Ue,le]),(0,L.useEffect)(()=>{$.current()}),(0,L.useEffect)(()=>{let i=De.current?.querySelector("video");i&&window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches&&i.pause()},[n,a]),mn(()=>{le()},[le,de,o,Ot,Ut,Nt,Ct,kt,ze]),mn(()=>{let i=Qe.current,c=yt.current;if(!i||!c)return;let p=G.map(()=>({x:0,y:0,s:1}));if(Xe.current=p,!p.length)return;let R=()=>parseFloat(window.getComputedStyle(i).fontSize)||48,U=_=>G[_].w*me,g=_=>_*me*.35,P=()=>{dt.set(c,{opacity:1,scale:1}),c.style.clipPath="",c.style.filter=""},I=()=>{p.forEach(_=>{_.x=0,_.y=0,_.s=1}),fe(),P()},D=()=>{let _=R();se==="rise"?p.forEach(d=>{d.y=_*1.15}):se==="scale"?p.forEach(d=>{d.y=_*.1,d.s=0}):se==="blur"?(p.forEach(d=>{d.x=.22}),dt.set(c,{opacity:0}),c.style.filter=`blur(${(_*.3).toFixed(2)}px)`):se==="wipe"?c.style.clipPath="inset(0% 100% 0% 0%)":se==="fade"&&dt.set(c,{opacity:0,scale:1.08}),fe()},T=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;if(se==="none"||T){I();return}let N=()=>{C.current?.kill();let _=R();if(se==="rise")P(),C.current=dt.fromTo(p,{x:0,y:_*1.15,s:1},{y:0,duration:we,stagger:U,ease:"power4.out",overwrite:"auto",onUpdate:fe}),fe();else if(se==="scale")P(),C.current=dt.fromTo(p,{x:0,y:_*.1,s:0},{y:0,s:1,duration:we,stagger:g,ease:"expo.out",overwrite:"auto",onUpdate:fe}),fe();else if(se==="blur"){let d={blur:_*.3,opacity:0};dt.set(c,{scale:1,opacity:0}),c.style.clipPath="",c.style.filter=`blur(${d.blur.toFixed(2)}px)`;let k=dt.timeline({onUpdate:fe});k.fromTo(p,{x:.22,y:0,s:1},{x:0,duration:we*1.2,ease:"expo.out"},0),k.to(d,{blur:0,opacity:1,duration:we*1.2,ease:"power2.out",onUpdate:()=>{c.style.filter=d.blur>.05?`blur(${d.blur.toFixed(2)}px)`:"",c.style.opacity=d.opacity.toFixed(3)}},0),C.current=k,fe()}else if(se==="wipe"){I(),c.style.clipPath="inset(0% 100% 0% 0%)";let d={p:100};C.current=dt.to(d,{p:0,duration:we,ease:"power3.inOut",overwrite:"auto",onUpdate:()=>{c.style.clipPath=`inset(0% ${d.p}% 0% 0%)`}})}else I(),C.current=dt.fromTo(c,{opacity:0,scale:1.08},{opacity:1,scale:1,duration:we,ease:"power3.out",overwrite:"auto"})};if(ut==="hover")return I(),i.addEventListener("pointerenter",N),()=>{i.removeEventListener("pointerenter",N),C.current?.kill()};if(ut==="view"){I(),D();let _=new IntersectionObserver(d=>{d.some(k=>k.isIntersecting)&&(N(),_.disconnect())},{threshold:.25});return _.observe(i),()=>{_.disconnect(),C.current?.kill()}}return N(),()=>C.current?.kill()},[se,ut,we,me,G,fe]),(0,ae.jsxs)(o,{ref:Qe,className:`masked-heading ${Bt}`.trim(),style:{textAlign:Ot,fontWeight:Ut,letterSpacing:`${Nt}em`,lineHeight:Ct,...Lt},...Tt,children:[(0,ae.jsx)("span",{ref:mt,className:"masked-heading__measure",children:de.map((i,c)=>(0,ae.jsxs)("span",{ref:p=>{be.current[c]=p},className:"masked-heading__word",children:[i,(0,ae.jsx)("i",{ref:p=>{r.current[c]=p},className:"masked-heading__baseline"})]},`${i}-${c}`))}),(0,ae.jsx)("svg",{className:"masked-heading__defs","aria-hidden":"true",focusable:"false",children:(0,ae.jsx)("defs",{children:(0,ae.jsx)("clipPath",{id:ce,clipPathUnits:"userSpaceOnUse",children:G.map((i,c)=>(0,ae.jsx)("text",{ref:p=>{Ke.current[c]=p},children:i.char},c))})})}),(0,ae.jsx)("span",{ref:yt,className:"masked-heading__reveal",children:(0,ae.jsxs)("span",{ref:Oe,className:"masked-heading__clip",style:{clipPath:`url(#${ce})`,"--mh-spot-r":`${Math.max(1,J)}px`},children:[(0,ae.jsx)("span",{ref:De,className:"masked-heading__media",children:n==="video"?(0,ae.jsx)("video",{className:"masked-heading__source",src:a||void 0,poster:y||void 0,autoPlay:!0,muted:!0,loop:!0,playsInline:!0}):(0,ae.jsx)("img",{className:"masked-heading__source",src:a||void 0,alt:"",draggable:!1})}),Le?(0,ae.jsx)("span",{className:"masked-heading__tint",style:{background:Le}}):null,Ie?(0,ae.jsxs)(ae.Fragment,{children:[(0,ae.jsx)("span",{className:"masked-heading__spot masked-heading__spot--tone",style:{maskImage:Qt,WebkitMaskImage:Qt}}),(0,ae.jsx)("span",{className:"masked-heading__spot masked-heading__spot--shade",style:{maskImage:Qt,WebkitMaskImage:Qt}})]}):null]})}),ze?(0,ae.jsx)("svg",{className:"masked-heading__outline","aria-hidden":"true",focusable:"false",style:{stroke:_e||"currentColor",strokeWidth:Math.max(0,Ze)},children:G.map((i,c)=>(0,ae.jsx)("text",{ref:p=>{W.current[c]=p},children:i.char},c))}):null]})},pn=zn;Rt();var Et=je(qt());var Dt=je(St()),On=1.4,Un={lines:0,dashed:1,dots:2,crosses:3},xn=["#FF3B30","#FF9500","#FFCC00","#22C55E","#3B82F6","#6366F1","#A855F7","#FFFFFF","#FFD700","#D8DEE9","#FF5C8A","#38BDF8","#E5E7EB"],gn={linear:e=>e,smooth:e=>e*e*(3-2*e),sharp:e=>e*e*e},Nn=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,Bn=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform vec2 uOffset;
uniform float uCellSize;
uniform sampler2D uState;
uniform ivec2 uCells;
uniform vec3 uColor;
uniform vec3 uGridColor;
uniform float uLineWidth;
uniform float uMaxOpacity;
uniform float uFillOpacity;
uniform float uGridOpacity;
uniform float uCellRadius;
uniform float uCellGap;
uniform int uGridStyle;
uniform vec2 uMouse;
uniform float uRadius;
uniform float uSpotlight;
uniform float uPresence;
uniform float uEdgeFade;
uniform float uReveal;
uniform int uUseCellColor;

out vec4 outColor;

vec4 sampleCell(vec2 cell) {
  if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= float(uCells.x) || cell.y >= float(uCells.y)) return vec4(0.0);
  vec4 st = texelFetch(uState, ivec2(cell), 0);
  float v = st.a;
  return vec4(st.rgb, v * v * (3.0 - 2.0 * v));
}

float line(float d, float width) {
  float w = max(width, 1.0);
  return clamp(w * 0.5 + 0.5 - d, 0.0, 1.0) * (width / w);
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 pos = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 g = (pos - uOffset) / uCellSize;
  vec2 cell = floor(g);
  vec2 f = g - cell;
  vec2 edge = min(f, 1.0 - f) * uCellSize;

  float vx = line(edge.x, uLineWidth);
  float vy = line(edge.y, uLineWidth);
  if (uGridStyle == 1) {
    float dash = uCellSize / 6.0;
    vx *= step(0.5, fract((pos.y - uOffset.y) / dash + 0.25));
    vy *= step(0.5, fract((pos.x - uOffset.x) / dash + 0.25));
  } else if (uGridStyle == 2) {
    float r = max(uLineWidth * 1.25, 1.2);
    float d = length(edge);
    vx = clamp(r + 0.5 - d, 0.0, 1.0);
    vy = 0.0;
  } else if (uGridStyle == 3) {
    float arm = uCellSize * 0.1 + uLineWidth;
    vx *= step(edge.y, arm);
    vy *= step(edge.x, arm);
  }
  float mark = max(vx, vy);

  vec2 toMouse = pos - uMouse;
  float spot = exp(-dot(toMouse, toMouse) / max(uRadius * uRadius, 1.0) * 1.6) * uSpotlight * uPresence;

  vec2 center = uResolution * 0.5;
  float reach = length(center);
  float shown = smoothstep(uReveal * (reach + uCellSize * 2.0), uReveal * (reach + uCellSize * 2.0) - uCellSize * 2.0, length(pos - center));
  shown = uReveal >= 1.0 ? 1.0 : shown;

  float fade = 1.0;
  if (uEdgeFade > 0.0) {
    vec2 norm = pos / uResolution;
    vec2 a = clamp(norm / uEdgeFade, 0.0, 1.0);
    vec2 b = clamp((1.0 - norm) / uEdgeFade, 0.0, 1.0);
    vec2 sa = a * a * a * (a * (a * 6.0 - 15.0) + 10.0);
    vec2 sb = b * b * b * (b * (b * 6.0 - 15.0) + 10.0);
    fade = sa.x * sa.y * sb.x * sb.y;
  }

  vec4 st = sampleCell(cell);
  float own = st.a;
  float gridAlpha = mark * min(uGridOpacity + spot * 0.45, 1.0) * fade * shown;
  float litAlpha = 0.0;
  float fillAlpha = 0.0;

  if (uCellGap <= 0.0 && uCellRadius <= 0.0) {
    vec2 side = step(0.5, f) * 2.0 - 1.0;
    float nx = sampleCell(cell + vec2(side.x, 0.0)).a;
    float ny = sampleCell(cell + vec2(0.0, side.y)).a;
    float nc = sampleCell(cell + side).a;
    float ex = max(own, nx);
    float ey = max(own, ny);
    float joint = max(max(ex, ey), nc);
    float lit;
    if (uGridStyle == 2) lit = vx * joint;
    else if (uGridStyle == 3) lit = max(vx * (edge.y < uLineWidth ? joint : ex), vy * (edge.x < uLineWidth ? joint : ey));
    else lit = max(vx * (edge.y < uLineWidth ? joint : ex), vy * (edge.x < uLineWidth ? joint : ey));
    litAlpha = lit * uMaxOpacity;
    fillAlpha = own * uFillOpacity;
  } else if (own > 0.0) {
    vec2 local = (f - 0.5) * uCellSize;
    float halfSize = uCellSize * 0.5 - max(uCellGap, 0.0);
    float radius = min(uCellRadius, halfSize);
    float sd = roundBox(local, vec2(halfSize), radius);
    float inside = clamp(0.5 - sd, 0.0, 1.0);
    float border = line(abs(sd + uLineWidth * 0.5), uLineWidth) * inside;
    litAlpha = border * own * uMaxOpacity;
    fillAlpha = inside * own * uFillOpacity;
  }
  litAlpha *= fade;
  fillAlpha *= fade;

  float cellAlpha = clamp(max(litAlpha, fillAlpha), 0.0, 1.0);
  float alpha = cellAlpha + gridAlpha * (1.0 - cellAlpha);
  vec3 activeColor = uUseCellColor == 1 ? st.rgb : uColor;
  vec3 premul = activeColor * cellAlpha + uGridColor * gridAlpha * (1.0 - cellAlpha);
  outColor = vec4(premul, alpha);
}`,ct=(e,o,n)=>Math.min(n,Math.max(o,e)),vn=(e,o,n)=>{let a=e.createShader(o);return a?(e.shaderSource(a,n),e.compileShader(a),e.getShaderParameter(a,e.COMPILE_STATUS)?a:(e.deleteShader(a),null)):null},$n=e=>{let o=vn(e,e.VERTEX_SHADER,Nn),n=vn(e,e.FRAGMENT_SHADER,Bn),a=e.createProgram();if(!o||!n||!a)return null;if(e.attachShader(a,o),e.attachShader(a,n),e.linkProgram(a),e.deleteShader(o),e.deleteShader(n),!e.getProgramParameter(a,e.LINK_STATUS))return e.deleteProgram(a),null;let y={},A=e.getProgramParameter(a,e.ACTIVE_UNIFORMS);for(let w=0;w<A;w++){let u=e.getActiveUniform(a,w);u&&(y[u.name]=e.getUniformLocation(a,u.name))}return{program:a,uniforms:y}},Kt=new Map,Wn=e=>{let o=String(e||"#ffffff").replace("#","").trim();(o.length===3||o.length===4)&&(o=o.slice(0,3).split("").map(a=>a+a).join(""));let n=parseInt(o.slice(0,6),16);return Number.isNaN(n)?[1,1,1]:[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]},an=e=>{let o=String(e),n=Kt.get(o);if(n)return n;let a=Wn(e);return Kt.size>64&&Kt.clear(),Kt.set(o,a),a},Dn=({cellSize:e=22,fitToHeight:o=!0,color:n,gridColor:a,palette:y=xn,radius:A=140,falloff:w="smooth",highlight:u="trail",holdTime:B=450,fadeDuration:K=900,lineWidth:Y=1,maxOpacity:ye=0,fillOpacity:Le=.65,gridOpacity:Ie=0,gridStyle:J="lines",cellRadius:ze=2,cellGap:_e=1.5,spotlight:Ze=0,clickPulse:se=!0,pulseSpeed:we=600,ambient:me=0,edgeFade:ut=0,intro:Ot=!1,lightMode:Ut=!1,dpr:Nt,children:Ct,className:kt="",style:Bt})=>{let Lt=(0,Et.useRef)(null),Tt=(0,Et.useRef)(null),Qe=(0,Et.useRef)(null),ht=Ut?"#18181b":"#ffffff",mt=(Array.isArray(y)&&y.length?y:xn).map(an),yt={cellSize:Math.max(8,e),fitToHeight:o,color:n||ht,gridColor:a||ht,paletteRgb:mt,useCellColor:u==="trail"||mt.length>1,radius:Math.max(1,A),falloff:w,highlight:u,holdTime:Math.max(0,B),fadeDuration:Math.max(16,K),lineWidth:Math.max(.25,Y),maxOpacity:ct(ye,0,1),fillOpacity:ct(Le,0,1),gridOpacity:ct(Ie,0,1),gridStyle:Un[J]??0,cellRadius:Math.max(0,ze),cellGap:Math.max(0,_e),spotlight:ct(Ze,0,1),clickPulse:se,pulseSpeed:Math.max(1,we),ambient:ct(me,0,1),edgeFade:ct(ut,0,.5),intro:Ot,dpr:Nt},Oe=(0,Et.useRef)(yt);return Oe.current=yt,(0,Et.useEffect)(()=>{let De=Lt.current,be=Tt.current,r=be?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!De||!be||!r)return;let Ke=$n(r);if(!Ke)return;let W=Ke.uniforms,at=r.createVertexArray(),Xe=r.createTexture();r.bindTexture(r.TEXTURE_2D,Xe),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),r.pixelStorei(r.UNPACK_ALIGNMENT,1);let C=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,O={width:1,height:1,ratio:1,cellSize:0},t={cols:0,rows:0,offX:0,offY:0,cellSize:22},$={x:0,y:0,prevX:0,prevY:0,inside:!1,lastIndex:-1},ce={x:0,y:0},de=[],G=new Float32Array(0),pe=new Float32Array(0),Ue=new Float32Array(0),fe=new Float32Array(0),le=new Float32Array(0),M=new Uint8Array(0),i=0,c=0,p=0,R=Oe.current.intro&&!C?0:1,U=0,g=0,P=!0,I=!0,D=()=>{let f=Oe.current;O.width=Math.max(1,De.clientWidth),O.height=Math.max(1,De.clientHeight),O.ratio=Math.min(f.dpr||window.devicePixelRatio||1,navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4?1.5:2),be.width=Math.max(1,Math.round(O.width*O.ratio)),be.height=Math.max(1,Math.round(O.height*O.ratio));let l=f.cellSize,v,E;f.fitToHeight?(v=Math.max(2,Math.round(O.height/f.cellSize)),l=O.height/v,E=Math.max(1,Math.floor(O.width/l)),t.offX=(O.width-E*l)/2,t.offY=0):(E=Math.ceil(O.width/l)+1,v=Math.ceil(O.height/l)+1,t.offX=(O.width-E*l)/2,t.offY=(O.height-v*l)/2);let F=E!==t.cols||v!==t.rows||f.cellSize!==O.cellSize;if(t.cols=E,t.rows=v,t.cellSize=l,O.cellSize=f.cellSize,F){let b=E*v;G=new Float32Array(b),pe=new Float32Array(b),Ue=new Float32Array(b),fe=new Float32Array(b).fill(-1e9),le=new Float32Array(b*3),M=new Uint8Array(b*4),r.bindTexture(r.TEXTURE_2D,Xe),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,E,v,0,r.RGBA,r.UNSIGNED_BYTE,M)}I=!0},T=()=>{let f=Oe.current.paletteRgb,l=f[i%f.length];return i=(i+1)%f.length,l},N=(f,l,v=null)=>{l>Ue[f]&&(Ue[f]=l),fe[f]=p,v&&(le[f*3]=v[0],le[f*3+1]=v[1],le[f*3+2]=v[2])},_=(f,l)=>{let v=t.cellSize,E=Math.floor((f-t.offX)/v),F=Math.floor((l-t.offY)/v);if(E<0||F<0||E>=t.cols||F>=t.rows)return;let b=F*t.cols+E;b!==$.lastIndex||G[b]<.35?($.lastIndex=b,N(b,1,T())):fe[b]=p},d=(f,l,v=f,E=l)=>{let F=Oe.current,b=t.cellSize;if(F.highlight==="trail"){let Ne=Math.hypot(f-v,l-E),Je=Math.max(1,Math.ceil(Ne/(b*.3)));for(let qe=0;qe<=Je;qe++){let et=qe/Je;_(v+(f-v)*et,E+(l-E)*et)}return}if(F.highlight==="cell"){_(f,l);return}let j=F.radius,Ge=gn[F.falloff]??gn.linear,it=Math.max(0,Math.floor((f-j-t.offX)/b)),Z=Math.min(t.cols-1,Math.floor((f+j-t.offX)/b)),Fe=Math.max(0,Math.floor((l-j-t.offY)/b)),rt=Math.min(t.rows-1,Math.floor((l+j-t.offY)/b));for(let Ne=Fe;Ne<=rt;Ne++)for(let Je=it;Je<=Z;Je++){let qe=t.offX+Je*b+b/2,et=t.offY+Ne*b+b/2,h=Math.hypot(qe-f,et-l);if(h>j)continue;let m=Ge(1-h/j);m>0&&N(Ne*t.cols+Je,m,T())}},k=f=>{let l=t.cellSize,v=l*.7,E=l*1.4,F=Math.hypot(O.width,O.height);pe.fill(0);for(let b=de.length-1;b>=0;b--){let j=de[b],Ge=(p-j.t0)*f.pulseSpeed;if(Ge-E*2>F){de.splice(b,1);continue}if(Ge<0)continue;let it=j.strength*Math.pow(Math.max(0,1-Ge/(F+E)),.6),Z=Ge+v*2,Fe=Math.max(0,Math.floor((j.x-Z-t.offX)/l)),rt=Math.min(t.cols-1,Math.floor((j.x+Z-t.offX)/l)),Ne=Math.max(0,Math.floor((j.y-Z-t.offY)/l)),Je=Math.min(t.rows-1,Math.floor((j.y+Z-t.offY)/l));for(let qe=Ne;qe<=Je;qe++)for(let et=Fe;et<=rt;et++){let h=t.offX+et*l+l/2,m=t.offY+qe*l+l/2,x=Math.hypot(h-j.x,m-j.y)-Ge;if(x>v*2||x<-E*2)continue;let z=x>0?x/v:x/E,ue=it*Math.exp(-z*z),Q=qe*t.cols+et;ue>pe[Q]&&(pe[Q]=ue,G[Q]<.15&&(le[Q*3]=j.rgb[0],le[Q*3+1]=j.rgb[1],le[Q*3+2]=j.rgb[2]))}}I=!0},te=()=>{let f=Oe.current,l=O.ratio;if(r.viewport(0,0,be.width,be.height),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.useProgram(Ke.program),r.bindVertexArray(at),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,Xe),I){for(let F=0;F<G.length;F++){let b=F*4;M[b]=Math.round(ct(le[F*3],0,1)*255),M[b+1]=Math.round(ct(le[F*3+1],0,1)*255),M[b+2]=Math.round(ct(le[F*3+2],0,1)*255),M[b+3]=Math.round(ct(Math.max(G[F],pe[F]),0,1)*255)}r.texSubImage2D(r.TEXTURE_2D,0,0,0,t.cols,t.rows,r.RGBA,r.UNSIGNED_BYTE,M),I=!1}let v=f.lineWidth*l,E=Math.round(v)%2===1?.5:0;r.uniform1i(W.uState,0),r.uniform2f(W.uResolution,be.width,be.height),r.uniform2f(W.uOffset,Math.round(t.offX*l)+E,Math.round(t.offY*l)+E),r.uniform1f(W.uCellSize,t.cellSize*l),r.uniform2i(W.uCells,t.cols,t.rows),r.uniform3fv(W.uColor,an(f.color)),r.uniform3fv(W.uGridColor,an(f.gridColor)),r.uniform1f(W.uLineWidth,v),r.uniform1f(W.uMaxOpacity,f.maxOpacity),r.uniform1f(W.uFillOpacity,f.fillOpacity),r.uniform1f(W.uGridOpacity,f.gridOpacity),r.uniform1f(W.uCellRadius,f.cellRadius*l),r.uniform1f(W.uCellGap,f.cellGap*l),r.uniform1i(W.uGridStyle,f.gridStyle),r.uniform2f(W.uMouse,ce.x*l,ce.y*l),r.uniform1f(W.uRadius,f.radius*l),r.uniform1f(W.uSpotlight,f.spotlight),r.uniform1f(W.uPresence,c),r.uniform1f(W.uEdgeFade,f.edgeFade),r.uniform1f(W.uReveal,R>=1?1:1-Math.pow(1-R,2.2)),r.uniform1i(W.uUseCellColor,f.useCellColor?1:0),r.drawArrays(r.TRIANGLES,0,3),r.bindVertexArray(null)},Ee=f=>{if(U=0,!P||document.hidden)return;let l=Oe.current,v=g?ct((f-g)/1e3,0,1/20):1/60;g=f,p+=v,R<1&&(R=Math.min(1,R+v/On));let E=1-Math.exp(-v/.07);ce.x+=($.x-ce.x)*E,ce.y+=($.y-ce.y)*E;let F=$.inside?1:0;if(c+=(F-c)*(1-Math.exp(-v/.25)),l.ambient>0&&!C&&G.length){let Z=l.ambient*v*G.length*.04,Fe=Math.floor(Z)+(Math.random()<Z%1?1:0);for(;Fe-- >0;)N(Math.floor(Math.random()*G.length),.25+Math.random()*.45,T())}de.length?k(l):pe.length&&pe.some(Z=>Z>0)&&(pe.fill(0),I=!0);let b=l.holdTime/1e3,j=v/(l.fadeDuration/1e3),Ge=1-Math.exp(-v/.045),it=de.length>0||R<1||Math.abs(c-F)>.002;for(let Z=0;Z<G.length;Z++){let Fe=Ue[Z];if(Fe<=0&&G[Z]<=0)continue;p-fe[Z]>b&&(Fe=Math.max(0,Fe-j)),Ue[Z]=Fe;let rt=G[Z],Ne=Fe>rt?rt+(Fe-rt)*Ge:Fe;G[Z]=Ne<.002?0:Ne,G[Z]!==rt&&(I=!0),(G[Z]>0||Ue[Z]>0)&&(it=!0)}Math.abs(ce.x-$.x)+Math.abs(ce.y-$.y)>.05&&c>.002&&(it=!0),l.ambient>0&&!C&&(it=!0),te(),it&&(U=requestAnimationFrame(Ee))};function ne(){!U&&P&&!document.hidden&&(g=0,U=requestAnimationFrame(Ee))}let Me=f=>{let l=De.getBoundingClientRect(),v=f.clientX-l.left,E=f.clientY-l.top;return{x:v,y:E,inside:v>=0&&E>=0&&v<=l.width&&E<=l.height}},q=f=>{if(!P||document.hidden)return;let{x:l,y:v,inside:E}=Me(f),F=$.inside;if($.inside=E,!E){$.lastIndex=-1,F&&ne();return}let b=F?$.x:l,j=F?$.y:v;$.prevX=b,$.prevY=j,$.x=l,$.y=v,F||(ce.x=l,ce.y=v),d(l,v,b,j),ne()},H=f=>{if(!P||document.hidden)return;let l=Oe.current,{x:v,y:E,inside:F}=Me(f);!F||!l.clickPulse||C||(de.push({x:v,y:E,t0:p,strength:1,rgb:T()}),ne())},V=()=>{$.inside=!1,$.lastIndex=-1,ne()},Ae=()=>ne(),xe=new ResizeObserver(()=>{D(),te(),ne()});xe.observe(De);let Ye=new IntersectionObserver(f=>{P=f.some(l=>l.isIntersecting),P&&ne()});return Ye.observe(De),window.addEventListener("pointermove",q,{passive:!0}),window.addEventListener("pointerdown",H,{passive:!0}),document.documentElement.addEventListener("pointerleave",V),document.addEventListener("visibilitychange",Ae),D(),R<1&&de.push({x:O.width/2,y:O.height/2,t0:.15,strength:.6,rgb:T()}),te(),ne(),Qe.current=()=>{Oe.current.cellSize!==O.cellSize&&D(),I=!0,te(),ne()},()=>{cancelAnimationFrame(U),Qe.current=null,xe.disconnect(),Ye.disconnect(),window.removeEventListener("pointermove",q),window.removeEventListener("pointerdown",H),document.documentElement.removeEventListener("pointerleave",V),document.removeEventListener("visibilitychange",Ae),r.deleteTexture(Xe),r.deleteVertexArray(at),r.deleteProgram(Ke.program),be.isConnected||r.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,Et.useEffect)(()=>{Qe.current?.()}),(0,Dt.jsxs)("div",{ref:Lt,className:`cursor-grid${kt?` ${kt}`:""}`,style:Bt,children:[(0,Dt.jsx)("canvas",{ref:Tt,className:"cursor-grid__canvas","aria-hidden":"true"}),Ct?(0,Dt.jsx)("div",{className:"cursor-grid__content",children:Ct}):null]})},yn=Dn;var ie=je(St()),Xt=document.getElementById("experience-heading"),Gt=Xt.textContent.trim(),Xn=document.body.dataset.page==="about",bn=document.body.dataset.page==="certifications";function Yn(){let e={E:"M4 5 27 3 27 11 11 12 12 40 18 39 18 53 12 54 13 84 51 74 49 120 0 119Z",X:"M7 0 20 2 25 13 29 0 42 0 35 20 66 130 34 132 25 41 23 132 2 132 18 20Z",P:"M0 5Q32 -6 33 7Q34 16 12 22L30 112 7 115ZM10 9 11 16Q26 5 10 9Z",R:"M3 124Q3 82 0 34Q-2 2 20 1Q39 1 20 22L55 119 32 122 11 27 25 124ZM13 17Q25 12 21 7Q15 6 13 17Z",I:"M5 32 17 31 27 117 0 121ZM5 16C0 9 18 -7 22 1C25 7 10 20 5 16Z",N:"M0 1 20 0 33 49 30 1 54 2 51 127 35 126 16 39 26 125 10 124Z",C:"M43 6 40 18C18 -1 4 52 19 80Q27 98 50 72L55 107C-14 150 -9 -26 43 6Z"};return(0,ie.jsxs)(ie.Fragment,{children:[(0,ie.jsx)("img",{className:"experience-pattern",src:"assets/experience-pattern.svg",alt:"",draggable:!1}),(0,ie.jsx)("h1",{id:"hero-title",className:"experience-title","aria-label":Gt,children:(0,ie.jsx)("svg",{viewBox:"0 0 567 134","aria-hidden":"true",fill:"currentColor",fillRule:"evenodd",children:[0,59,133,174,233,296,331,390,452,515].map((o,n)=>{let a=Gt.toUpperCase()[n],y={E:6,X:1,P:10,R:5,I:5,N:4,C:9}[a];return(0,ie.jsx)("path",{transform:`translate(${o} ${y})`,d:e[a]},n)})})})]})}var Ft={x:-54,y:44,w:326,h:140};function Gn(){let o=`about-estrella-${(0,vt.useId)().replace(/[^a-zA-Z0-9_-]/g,"")}`,n=(0,vt.useRef)(null),a=(0,vt.useRef)(null),y=()=>{let w=n.current,u=a.current;if(!w||!u)return;let K=(w.getBoundingClientRect().width||Ft.w)/Ft.w;u.setAttribute("transform",`scale(${K}) translate(${-Ft.x} ${-Ft.y})`)};(0,vt.useLayoutEffect)(()=>{y();let w=n.current;if(!w||typeof ResizeObserver>"u")return;let u=new ResizeObserver(y);return u.observe(w),()=>u.disconnect()},[]),(0,vt.useEffect)(()=>{let w=!0;return document.fonts?.load?.('140px "Estrella Early"').then(()=>{w&&y()}).catch(()=>{}),document.fonts?.ready?.then(()=>{w&&y()}).catch(()=>{}),()=>{w=!1}},[]);let A=`${Ft.x} ${Ft.y} ${Ft.w} ${Ft.h}`;return(0,ie.jsxs)("h1",{id:"hero-title",className:"about-wordmark","aria-label":Gt,children:[(0,ie.jsx)("svg",{className:"about-wordmark__outline",viewBox:A,"aria-hidden":"true",focusable:"false",children:(0,ie.jsx)("text",{x:"0",y:"150",fontFamily:'"Estrella Early"',fontSize:"140",children:"About"})}),(0,ie.jsx)("svg",{className:"about-wordmark__defs",width:"0",height:"0","aria-hidden":"true",focusable:"false",children:(0,ie.jsx)("defs",{children:(0,ie.jsx)("clipPath",{id:o,clipPathUnits:"userSpaceOnUse",children:(0,ie.jsx)("text",{ref:a,x:"0",y:"150",fontFamily:'"Estrella Early"',fontSize:"140",children:"About"})})})}),(0,ie.jsx)("span",{ref:n,className:"about-wordmark__fill",style:{backgroundImage:'url("assets/optimized/about-liquid.webp")',clipPath:`url(#${o})`,WebkitClipPath:`url(#${o})`},"aria-hidden":"true",children:(0,ie.jsx)("video",{src:"assets/optimized/about-liquid.mp4",poster:"assets/optimized/about-liquid.webp",autoPlay:!0,muted:!0,loop:!0,playsInline:!0})})]})}document.body.dataset.page==="experience"?(0,Yt.createRoot)(Xt).render((0,ie.jsx)(Yn,{})):Xn?(0,Yt.createRoot)(Xt).render((0,ie.jsx)(Gn,{})):!bn&&!Xt.classList.contains("badge-heading")&&(0,Yt.createRoot)(Xt).render((0,ie.jsx)(pn,{text:Gt,tag:"h1",id:"hero-title",mediaType:"video",src:"assets/optimized/experience-frost.mp4",poster:"assets/optimized/experience-frost.webp",fillScale:1.25,parallax:26,reveal:"scale",trigger:"view",spotlight:!1,spotlightRadius:180,outline:!0,outlineColor:"#e4f6ff",duration:1.1,stagger:.09,drift:18,hoverZoom:0,align:"left",brightness:1,saturation:1,grayscale:!1,outlineWidth:1,weight:400,tracking:-.02,lineHeight:1.2,textScale:Gt.length>10?.124:.148}));var wn=document.getElementById("experience-cursor-grid");wn&&(0,Yt.createRoot)(wn).render(bn?(0,ie.jsx)(hn,{}):(0,ie.jsx)(yn,{cellSize:22,fitToHeight:!0,highlight:"trail",gridStyle:"lines",holdTime:450,fadeDuration:900,maxOpacity:0,fillOpacity:.65,gridOpacity:0,cellGap:1,cellRadius:1,spotlight:0,edgeFade:0,intro:!1,clickPulse:!0,lightMode:!1}));
