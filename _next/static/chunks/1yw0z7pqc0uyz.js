(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[38232,a=>{var b=a.i(43476),c=a.i(75561),d=a.i(71645),e=a.i(28523),f=a.i(21357),g=a.i(95925),h=a.i(69884),i=a.i(78264);let j=`
uniform vec2 source;
uniform vec2 tilt;
uniform float aspect;
uniform float k;
uniform float offset;
uniform float depth;
uniform bool spreading;
uniform float angle;
uniform float amplitude;
uniform float width;
vec2 radii(vec2 p) {
  return vec2(length(vec3(p + source, depth)), length(vec3(p - source, depth)));
}
vec2 weights(vec2 r) {
  return spreading ? ${h.T} / r : vec2(1.);
}
vec2 phases(vec2 r) {
  return k*r + vec2(0., offset) - angle;
}`,k=`#version 300 es
precision highp float;
${j}
uniform int columns;
uniform int rows;
out vec2 slope;
out float height;
out vec2 plane;
out vec2 position;
void main() {
  // In plan view evaluate the field per fragment on a single triangle.
  if (tilt.y == 0.) {
    vec2 clip = gl_VertexID == 0 ? vec2(-1.,-1.) :
                gl_VertexID == 1 ? vec2(3.,-1.) : vec2(-1.,3.);
    position = clip * .5;
    plane = position * vec2(1., aspect);
    height = 0.;
    slope = vec2(0.);
    gl_Position = vec4(clip, 0., 1.);
    return;
  }
  vec2 uv = vec2(gl_VertexID % (columns+1), gl_VertexID / (columns+1)) /
            vec2(columns, rows) - 0.5;
  // Overscan by one amplitude at both edges to cover displaced vertices.
  vec2 p = uv * vec2(width, (aspect * width + 2.*amplitude) / tilt.x);
  plane = p;
  vec2 a = p + source, b = p - source;
  vec2 r = radii(p);
  vec2 phase = phases(r);
  vec2 weight = weights(r);
  height = .5 * dot(weight, cos(phase));
  // Differentiate both the geometric spreading factor and the phase.
  vec2 deriv = -k * sin(phase);
  if (spreading) deriv -= cos(phase)/r;
  deriv *= .5 * amplitude * weight / r;
  slope = deriv.x * a + deriv.y * b;
  float z = amplitude * height;
  position = vec2(p.x, (p.y * tilt.x + z * tilt.y) / aspect) / width;
  gl_Position = vec4(2.*position, .6*(p.y * tilt.y - z * tilt.x), 1.);
}`,l=`#version 300 es
precision highp float;
${j}
uniform bool lines;
uniform bool envelope;
uniform float pixelRatio;
in vec2 slope;
in float height;
in vec2 plane;
in vec2 position;
out vec4 color;
void main() {
  vec3 ink = vec3(.018, .049, .114);
  float crest = .5 + .5*height;
  vec3 water;
  if (tilt.y == 0.) {
    vec2 r = radii(plane);
    vec2 weight = .5 * weights(r);
    if (envelope) {
      // Magnitude of the phasor sum. The half-angle form avoids
      // subtracting two nearly equal squares around a dark fringe.
      float c = cos(.5 * (k * (r.x-r.y) - offset));
      float a = length(vec2(weight.x-weight.y, 2.*sqrt(weight.x*weight.y)*c));
      water = mix(ink, vec3(.10,.39,.92), min(3.*a, 1.));
      water = mix(water, vec3(.11,.81,.87), clamp(3.*a-1., 0., 1.));
      water = mix(water, vec3(.96,1.,.85), clamp(3.*a-2., 0., 1.));
    } else {
      float h = dot(weight, cos(phases(r)));
      vec3 tint = h > 0. ? vec3(.17,.68,1.) : vec3(.15,.23,.82);
      water = mix(ink, tint, pow(abs(h),.72));
      water += vec3(.55,.28,.08) * pow(max(0., h), 4.);
    }
  } else {
    vec3 normal = normalize(vec3(-slope, 1.));
    vec3 eye = vec3(0., -tilt.y, tilt.x);
    // Matte relief. The colour range is fixed to the same signed
    // displacement scale for both constant and spreading amplitudes.
    float diffuse = max(0., dot(normal, normalize(vec3(-.38,.54,.78))));
    float rim = 1.-clamp(dot(normal,eye),0.,1.);
    water = mix(vec3(.055,.115,.285),vec3(.16,.40,.84),smoothstep(.06,.63,crest));
    water = mix(water,vec3(.83,.934,1.),smoothstep(.43,1.,crest));
    water *= .61+.46*diffuse;
    water += vec3(.13,.14,.20)*rim*rim;
    // A 2.5 cm grid attached to the physical plane reveals the curvature.
    vec2 axis = normalize(source);
    vec2 cells = vec2(dot(plane,axis), dot(plane,vec2(-axis.y,axis.x))) * 40.;
    vec2 density = max(fwidth(cells), vec2(.0001));
    vec2 dist = abs(fract(cells-.5)-.5)/density;
    vec2 grid = (1.-smoothstep(vec2(.02), vec2(.85), dist)) * (1.-smoothstep(.18,.5,density));
    water = mix(water, vec3(.78,.9,1.),.22*max(grid.x,grid.y));
  }
  if (lines) {
    // Re-evaluate at the visible surface point, independent of animation time.
    vec2 r = radii(plane);
    float opposition = cos(.5*(k*(r.x-r.y)-offset));
    float dist = abs(opposition) / max(fwidth(opposition)*pixelRatio, .00001);
    // For equal source strengths, spreading permits a true node only at
    // equal distances when the sources are themselves in antiphase.
    bool node = spreading && abs(offset-3.14159265)<.00001 && abs(r.x-r.y)*k<3.14;
    vec3 line = node ? vec3(.72,1.,.94) : vec3(1.,.845,.56);
    water = mix(water, line, 1.-smoothstep(.25,1.03,dist));
  }
  color = vec4(water, 1.);
}`,m={yaw:.27,inclination:1.04},n={spacing:38,wavelength:18,phase:0,lines:!1,spreading:!1,planeHeight:100*h.V,mode:"3d",still:!1},o={x:.5,y:.5},p=a=>Math.max(0,Math.min(1,a));function q(a){return a>1e-10&&a<.001?"< 0.1":(100*a).toFixed(1)}a.s(["Waves",0,function({ko:a,active:j,paused:r}){let s=(0,d.useRef)(null),t=(0,d.useRef)(null),u=(0,d.useRef)(m),v=(0,d.useRef)(0),w=(0,d.useRef)(null),x=(0,d.useRef)(null),[y,z]=(0,d.useState)(o),[A,B]=(0,d.useState)(1),[C,D]=(0,d.useState)(!1),[E,F]=(0,d.useState)(n),{spacing:G,wavelength:H,phase:I,lines:J,spreading:K,still:L,planeHeight:M}=E,N="envelope"===E.mode,O=C||"3d"!==E.mode;function P(a,b,c=!1){u.current={yaw:u.current.yaw-a,inclination:Math.min(1.19,Math.max(.18,u.current.inclination+b))},x.current?.(c)}function Q(a,b){let c=s.current.getBoundingClientRect();z({x:p((a-c.left)/c.width),y:p((b-c.top)/c.height)})}(0,d.useEffect)(()=>{if(!j||C)return;let a=s.current,b=function(a){let b=a.getContext("webgl2",{alpha:!1,antialias:!0,preserveDrawingBuffer:!0});if(!b)return null;let d=b.createProgram();if(!d)return null;for(let[a,c]of[[b.VERTEX_SHADER,k],[b.FRAGMENT_SHADER,l]]){let e=b.createShader(a);if(!e)return b.deleteProgram(d),null;b.shaderSource(e,c),b.compileShader(e),b.attachShader(d,e),b.deleteShader(e)}if(b.linkProgram(d),!b.getProgramParameter(d,b.LINK_STATUS))return b.deleteProgram(d),null;b.useProgram(d);let e={source:b.getUniformLocation(d,"source"),tilt:b.getUniformLocation(d,"tilt"),angle:b.getUniformLocation(d,"angle"),aspect:b.getUniformLocation(d,"aspect"),width:b.getUniformLocation(d,"width"),offset:b.getUniformLocation(d,"offset"),k:b.getUniformLocation(d,"k"),amplitude:b.getUniformLocation(d,"amplitude"),lines:b.getUniformLocation(d,"lines"),pixelRatio:b.getUniformLocation(d,"pixelRatio"),spreading:b.getUniformLocation(d,"spreading"),depth:b.getUniformLocation(d,"depth"),envelope:b.getUniformLocation(d,"envelope")},f=(0,c.f)(),g=f?144:288,i=f?200:400,j=new Uint32Array(i*(2*(g+1)+1));for(let a=0,b=0;a<i;a++){for(let c=0;c<=g;c++)j[b++]=a*(g+1)+c,j[b++]=(a+1)*(g+1)+c;j[b++]=0xffffffff}let m=b.createBuffer();return b.bindBuffer(b.ELEMENT_ARRAY_BUFFER,m),b.bufferData(b.ELEMENT_ARRAY_BUFFER,j,b.STATIC_DRAW),b.uniform1i(b.getUniformLocation(d,"columns"),g),b.uniform1i(b.getUniformLocation(d,"rows"),i),b.enable(b.DEPTH_TEST),{draw({spacing:c,wavelength:d,offset:f,angle:g,yaw:i,inclination:k,lines:l,spreading:m,planeHeight:n,envelope:o},p,q){let r=a.height/a.width,s=Math.cos(i)*c/2,t=Math.sin(i)*c/2,u=Math.cos(k),v=Math.sin(k),w=.032*!!k,x=k?Math.max(1,(Math.abs(t)*u+w*v)*2.45/r):1,y=2*Math.PI/d;b.viewport(0,0,a.width,a.height),b.uniform2f(e.source,s,t),b.uniform2f(e.tilt,u,v),b.uniform1f(e.k,y),b.uniform1f(e.depth,n),b.uniform1i(e.envelope,+o),b.uniform1f(e.aspect,r),b.uniform1f(e.width,x),b.uniform1f(e.amplitude,w),b.uniform1f(e.angle,g),b.uniform1f(e.offset,f),b.uniform1i(e.lines,+l),b.uniform1i(e.spreading,+m),b.uniform1f(e.pixelRatio,q),b.clear(b.DEPTH_BUFFER_BIT|b.COLOR_BUFFER_BIT),k?b.drawElements(b.TRIANGLE_STRIP,j.length,b.UNSIGNED_INT,0):b.drawArrays(b.TRIANGLES,0,3),p.forEach((b,d)=>{let e=d?1:-1,i=(0,h._)(e*c/2,0,c,y,f,m,n),j=w*(i.cos*Math.cos(g)+i.sin*Math.sin(g)),k=(.5+e*s/x)*a.width/q,l=(.5*r-(e*t*u+j*v)/x)*a.width/q;b.style.transform=`translate3d(${k}px,${l}px,0)`})},dispose(){b.deleteBuffer(m),b.useProgram(null),b.deleteProgram(d)}}}(a);if(!b)return void D(!0);t.current=b;let d=()=>D(!0);return a.addEventListener("webglcontextlost",d),()=>{a.removeEventListener("webglcontextlost",d),b.dispose(),t.current=null}},[j,C]),(0,d.useEffect)(()=>{let a;if(!j)return;let{spacing:b,wavelength:d,phase:e,lines:f,spreading:g,still:k,planeHeight:l}=E,m=s.current,n=t.current;if(!n&&!C)return;let o=m.parentElement.querySelectorAll(".source-dot"),p={spacing:b/100,wavelength:d/100,planeHeight:l/100,envelope:N,offset:e*Math.PI/180,lines:f,spreading:g},q=0,w=0,y=1,z=()=>{if(n){let a=O?{yaw:0,inclination:0}:u.current;n.draw({...p,...a,angle:v.current},o,y)}else a?.(v.current,f)},A=0,D=(0,c.f)();x.current=a=>{if(a)return z();q||A||(A=requestAnimationFrame(()=>{A=0,z()}))};let F=a=>{if(D&&w&&a-w<32){q=requestAnimationFrame(F);return}w&&(v.current=(0,h.C)(v.current,Math.min(.06,(a-w)/1e3),p.wavelength)),w=a,z(),q=requestAnimationFrame(F)},G=new IntersectionObserver(([a])=>{cancelAnimationFrame(q),q=w=0,!a.isIntersecting||r||k||N||(q=requestAnimationFrame(F))}),H=new ResizeObserver(()=>{if(!m.clientWidth||!m.clientHeight)return;let b=Math.min(n?D?800:1200:!D||k||r?560:360,Math.round(m.clientWidth*Math.min(2,devicePixelRatio)));y=b/m.clientWidth;let c=Math.round(m.clientHeight*y);B(c/b),m.width!==b&&(m.width=b),m.height!==c&&(m.height=c),C&&(a=(0,i.P)(m,p.spacing,p.wavelength,p.offset,g,p.planeHeight,N)),z()});return H.observe(m),G.observe(m),()=>{x.current=null,cancelAnimationFrame(A),H.disconnect(),G.disconnect(),cancelAnimationFrame(q)}},[j,E,C,r,O,N]);let R=O?(.5-y.y)*A:0,S=O?y.x:.5,T=(0,d.useMemo)(()=>a=>(0,h.J)(a-.5,R,G/100,H/100,I*Math.PI/180,K,M/100),[R,G,H,I,K,M]),U=(0,d.useMemo)(()=>j?Array.from({length:501},(a,b)=>(0===b?"M":"L")+b+" "+(44-38*T(b/500).amplitude).toFixed(2)).join(""):"",[T,j]),V=T(S),W=O?V:null,X=[["spacing",a?"파원 간격":"Separation",12,70,1," cm"],["wavelength",a?"파장":"Wavelength",6,30,1," cm"],["phase",a?"파원 위상차":"Source phase",0,360,1,"°"],["planeHeight",a?"관측 높이":"Plane height",10,40,1," cm"]],Y=O?a?"파동의 단면. 화면을 누르거나 방향키로 측정 지점을 이동합니다.":"Wave map. Tap or use arrow keys to move the probe.":a?"파동 간섭 표면. 드래그 또는 방향키로 시점을 조절합니다.":"Wave surface. Drag or use arrow keys to rotate.";return(0,b.jsxs)("div",{className:"study wave-study",children:[(0,b.jsxs)("div",{className:"wave-view",children:[(0,b.jsx)("canvas",{ref:s,role:"img","aria-label":Y,tabIndex:0,"data-view":O?"2d":"3d",onPointerDown:a=>{a.isPrimary&&0===a.button&&(O&&Q(a.clientX,a.clientY),a.currentTarget.setPointerCapture(a.pointerId),w.current={id:a.pointerId,x:a.clientX,y:a.clientY})},onPointerMove:a=>{let b=w.current;if(b&&b.id===a.pointerId){if(O)return Q(a.clientX,a.clientY);P((a.clientX-b.x)*4/a.currentTarget.clientWidth,(a.clientY-b.y)*1.6/a.currentTarget.clientHeight),b.x=a.clientX,b.y=a.clientY}},onLostPointerCapture:()=>{w.current=null},onKeyDown:a=>{if(["ArrowLeft","ArrowRight","ArrowDown","ArrowUp","Home"].includes(a.key)){if(a.preventDefault(),O){if("Home"===a.key)return z(o);let b=a.shiftKey?.01:.001;return z({x:p(y.x+("ArrowLeft"===a.key?-b:"ArrowRight"===a.key?b:0)),y:p(y.y+("ArrowUp"===a.key?-b:"ArrowDown"===a.key?b:0)/A)})}"Home"===a.key&&(u.current=m),P("ArrowLeft"===a.key?-.12:.12*("ArrowRight"===a.key),"ArrowDown"===a.key?.09:"ArrowUp"===a.key?-.09:0,!0)}}},String(C)),!C&&(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("i",{"aria-hidden":"true",className:"source-dot"}),(0,b.jsx)("i",{"aria-hidden":"true",className:"source-dot"})]}),O&&(0,b.jsx)("span",{className:"wave-row",style:{top:100*y.y+"%"}}),O&&(0,b.jsx)("i",{className:"wave-probe","aria-hidden":"true",style:{left:100*y.x+"%",top:100*y.y+"%"}}),(0,b.jsxs)("div",{className:"wave-bar",children:[(0,b.jsxs)("div",{className:"wave-mode",role:"group","aria-label":a?"보기 방식":"View",children:[!C&&(0,b.jsx)("button",{type:"button","aria-pressed":!O,onClick:()=>F({...E,mode:"3d"}),children:"3D"}),(0,b.jsx)("button",{type:"button","aria-pressed":O&&!N,onClick:()=>F({...E,mode:"2d"}),children:"2D"}),(0,b.jsx)("button",{type:"button","aria-pressed":N,onClick:()=>F({...E,mode:"envelope"}),children:a?"진폭 분포":"Amplitude"})]}),N&&(0,b.jsxs)("span",{className:"wave-key",children:["0",(0,b.jsx)("i",{}),"100%"]}),!r&&!N&&(0,b.jsx)("button",{type:"button",className:"icon-button","aria-label":L?a?"재생":"Play":a?"일시 정지":"Pause",onClick:()=>F({...E,still:!L}),children:L?(0,b.jsx)(f.f,{size:16}):(0,b.jsx)(e.f,{size:16})}),(0,b.jsx)("button",{type:"button",className:"icon-button","aria-label":a?"처음으로":"Reset",onClick:function(){u.current=m,v.current=0,z(o),F({...n})},children:(0,b.jsx)(g.f,{size:17})})]}),(0,b.jsxs)("div",{className:"wave-bar wave-bottom",children:[(0,b.jsxs)("div",{className:"wave-mode",role:"group","aria-label":a?"진폭":"Amplitude",children:[(0,b.jsx)("button",{type:"button","aria-pressed":!K,onClick:()=>F({...E,spreading:!1}),children:a?"진폭 일정":"Constant"}),(0,b.jsxs)("button",{type:"button","aria-pressed":K,onClick:()=>F({...E,spreading:!0}),children:[a?"구면파":"Spherical"," 1/r"]})]}),(0,b.jsx)("button",{type:"button",className:"phase","aria-pressed":J,onClick:()=>F({...E,lines:!J}),children:K?a?"역위상선":"Antiphase":a?"마디선":"Nodes"})]})]}),(0,b.jsxs)("div",{className:"wave-profile",children:[(0,b.jsxs)("div",{children:[(0,b.jsxs)("span",{children:[a?"가로 단면":"Cross section"," · y = ",+(100*R).toFixed(1)," cm"]}),(0,b.jsxs)("b",{children:[a?"진폭":"Amplitude"," ",q(V.amplitude),"%"]})]}),(0,b.jsxs)("svg",{viewBox:"0 0 500 50",preserveAspectRatio:"none","aria-hidden":"true",children:[(0,b.jsx)("defs",{children:(0,b.jsxs)("linearGradient",{id:"profile-ink",x2:"0",y2:"1",children:[(0,b.jsx)("stop",{stopColor:"#719dff",stopOpacity:".45"}),(0,b.jsx)("stop",{offset:"1",stopColor:"#0689ff",stopOpacity:".04"})]})}),(0,b.jsx)("path",{d:"M0 6H500M0 25H500M0 44H500",stroke:"#bfe3ff38",strokeDasharray:"3 4"}),(0,b.jsx)("path",{d:U?U+"L500 44H0Z":void 0,fill:"url(#profile-ink)"}),(0,b.jsx)("path",{d:U,fill:"none",stroke:"#a2c8ff",strokeWidth:"1.7",vectorEffect:"non-scaling-stroke"}),(0,b.jsx)("path",{d:`M${500*S} 0V50`,stroke:"white",strokeOpacity:".7"}),(0,b.jsx)("circle",{cx:500*S,cy:44-38*V.amplitude,r:"4.4",fill:"#fff"})]})]}),W&&(0,b.jsxs)("div",{className:"wave-readout",children:[(0,b.jsxs)("output",{"aria-label":a?"선택한 지점":"Selected point",children:[(0,b.jsxs)("span",{children:[a?"경로차":"Path difference",(0,b.jsxs)("b",{children:[(100*W.distance).toFixed(2)," cm"]})]}),(0,b.jsxs)("span",{children:[a?"이곳의 위상차":"Phase gap",(0,b.jsxs)("b",{children:[(180*W.phase/Math.PI).toFixed(1),"°"]})]}),(0,b.jsxs)("span",{children:[a?"상대 진폭":"Amplitude",(0,b.jsxs)("b",{children:[q(W.amplitude),"%"]})]})]}),(0,b.jsx)("p",{children:function({amplitude:a,phase:b},c,d){return a<1e-10?d?"이 지점에서는 두 파동이 완전히 상쇄됩니다.":"The waves cancel completely at this point.":b<1e-6?d?"두 파동이 같은 위상으로 만나 진폭이 더해집니다.":"The waves arrive in phase, so their amplitudes add.":1e-6>Math.abs(b-Math.PI/2)?d?"두 파동이 한 주기의 4분의 1만큼 어긋나 있습니다.":"The waves are a quarter of a cycle apart.":c&&Math.PI-b<1e-6?d?"반대 위상에서는 두 진폭의 차이만큼 남습니다.":"Opposite phases leave a residual when amplitudes differ.":b>Math.PI/2?d?"이 지점에서는 상쇄 간섭이 일어납니다.":"The waves interfere destructively here.":d?"이 지점에서는 보강 간섭이 일어납니다.":"The waves reinforce each other here."}(W,K,a)})]}),(0,b.jsxs)("div",{className:"wave-calibration",children:[(0,b.jsxs)("span",{children:["v = ",100*h.x," cm/s"]}),(0,b.jsxs)("span",{children:["f = ",(100*h.x/H).toFixed(3)," Hz"]}),(0,b.jsxs)("span",{children:["k = ",(200*Math.PI/H).toFixed(1)," rad/m"]})]}),(0,b.jsx)("div",{className:"wave-tools",children:X.map(([a,c,d,e,f,g])=>{let h=E[a];return(0,b.jsxs)("label",{children:[c,(0,b.jsx)("input",{type:"range",min:d,max:e,step:f,value:h,"aria-label":c,"aria-valuetext":h+g,style:{"--fill":(h-d)*100/(e-d)+"%"},onChange:b=>F({...E,[a]:b.target.valueAsNumber})}),(0,b.jsxs)("b",{children:[h,g]})]},a)})})]})}],38232)},69884,a=>{let b,c,d,e,f=2*Math.PI;function g(a,b,c,d,e,f,h=.1){let i=Math.hypot(a+c/2,b,h),j=Math.hypot(a-c/2,b,h),k=d*i,l=d*j+e,m=f?.1/i:1,n=f?.1/j:1;return{pathDifference:j-i,cos:.5*(m*Math.cos(k)+n*Math.cos(l)),sin:.5*(m*Math.sin(k)+n*Math.sin(l)),opposition:Math.cos(.5*(k-l))}}function h(a,b){let c=b*Math.PI/360,d=a*Math.sin(c),e=a*Math.cos(c);return[[-d,e,0],[d,e,0]]}let i=[{formula:"H₂O",ko:"굽은형",en:"Bent",center:"O",outer:"H",order:1,bonds:h(.9578,104.4776)},{formula:"CO₂",ko:"직선형",en:"Linear",center:"C",outer:"O",order:2,bonds:[[-1.1621,0,0],[1.1621,0,0]]},{formula:"NH₃",ko:"삼각뿔형",en:"Trigonal pyramidal",center:"N",outer:"H",order:1,bonds:(c=1.0249537599999998*Math.cos(106.67*Math.PI/180)/(b=h(1.0124,106.67))[0][1],[...b,[0,c,-Math.sqrt(1.0249537599999998-c**2)]])},{formula:"CH₄",ko:"정사면체형",en:"Tetrahedral",center:"C",outer:"H",order:1,bonds:[[-(d=1.087*Math.sqrt(2/3)),e=1.087/Math.sqrt(3),0],[d,e,0],[0,-e,d],[0,-e,-d]]},{formula:"BF₃",ko:"평면 삼각형",en:"Trigonal planar",center:"B",outer:"F",order:1,bonds:[...h(1.307,120),[0,-1.307,0]]}];function j([a,b]){let c=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];return 180*Math.atan2(Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),c)/Math.PI}a.s(["$",0,function(a){let b=a*a,c=new Uint8Array(b+1).fill(1,2);for(let a=2;a*a<=b;a++)if(c[a])for(let d=a*a;d<=b;d+=a)c[d]=0;let d=new Uint16Array(b),e=a>>1,f=e,g=1,h=0,i=1,j=0,k=0,l=0;for(let m=1;m<=b;m++)d[e+a*f]=m,l+=c[m],e+=g,f+=h,++j===i&&([g,h]=[h,-g],++k%2==0&&i++,j=0);return{prime:c,values:d,total:l}},"A",0,function(a,b,c){let d=b%a,e=Math.floor(b/a),f=[];for(let b=0;b<a;b++){let g=e+c*(b-d);g>=0&&g<a&&f.push(g*a+b)}return f},"C",0,function(a,b,c){return(a+.065*f*b/c)%f},"F",0,function(a,b,c){let d=a=>.64*(1-Math.cos(a)),e=9.81*d(c),f=Math.min(1,9.81*d(a)/e),g=Math.min(1-f,(.64*b)**2/(2*e));return{potential:f,kinetic:g,lost:1-f-g}},"H",0,j,"J",0,function(a,b,c,d,e,h,i=.1){let j=f/d,k=g(a,b,c,j,e,h,i),l=j*k.pathDifference+e;return{distance:Math.abs(k.pathDifference),phase:Math.abs(Math.atan2(Math.sin(l),Math.cos(l))),amplitude:Math.hypot(k.cos,k.sin)}},"K",0,function(a,b,c,d){let e=(a,b)=>-9.81/.64*Math.sin(a)-d*b,f=e(a,b),g=b+c*f/2,h=e(a+c*b/2,g),i=b+c*h/2,j=e(a+c*g/2,i),k=b+c*j,l=e(a+c*i,k);return{theta:a+c*(b+2*g+2*i+k)/6,speed:b+c*(f+2*h+2*j+l)/6}},"T",0,.1,"U",0,function([a,b]){return{length:Math.hypot(...a),angle:j([a,b]),separation:Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}},"V",0,.1,"_",0,g,"h",0,i,"l",0,function([a,b,c],d,e){let f=c*Math.cos(d)-a*Math.sin(d);return[a*Math.cos(d)+c*Math.sin(d),b*Math.cos(e)-f*Math.sin(e),f*Math.cos(e)+b*Math.sin(e)]},"o",0,{H:1.1,B:1.92,C:1.7,N:1.55,O:1.52,F:1.47},"x",0,.065,"y",0,function(a,b,c,d,e,h=!1,i=.1){let j=new Float32Array(a*b),k=new Float32Array(a*b),l=new Float32Array(a*b),m=f/d;for(let d=0,f=0;d<b;d++){let n=(d+.5-b/2)/a;for(let b=0;b<a;b++,f++){let d=g((b+.5-a/2)/a,n,c,m,e,h,i);j[f]=d.cos,k[f]=d.sin,l[f]=d.opposition}}return{a:j,b:k,opposition:l}}])},78264,a=>{var b=a.i(69884);let c={H:[231,243,255],B:[255,139,122],C:[54,73,107],N:[41,100,250],O:[243,52,69],F:[34,195,151]},d=new WeakMap,e=Array.from({length:2049},(a,b)=>{let c=b/1024-1,d=Math.abs(c),e=Math.pow(Math.max(0,Math.cos((d-.1)*10*Math.PI)),5)*Math.min(1,5*d),f=c>0?[42,164,234]:[24,60,158],g=(c>0?1:.24)*Math.pow(d,4);return[8+f[0]*d+111*g+36*e,20+f[1]*d+47*g+43*e,40+f[2]*d+30*e]}),f=[[5,12,29],[26,99,235],[28,207,222],[245,255,217]],g=Array.from({length:1025},(a,b)=>{let c=3*b/1024,d=Math.min(2,Math.floor(c));return f[d].map((a,b)=>a+(f[d+1][b]-a)*(c-d))}),h={H:["#fff","#e7effa","#89a0c0"],C:["#788aa4","#33425c","#131c32"],O:["#ffad9f","#ff5048","#b40c38"],N:["#86cfff","#3675ff","#1034af"],B:["#ffd4ad","#ff9077","#c75650"],F:["#a2f9ca","#21bc92","#066777"]};a.s(["$",0,function(a,e,f,g,i=!1,j=!1){let k=a.getContext("2d"),{width:l,height:m}=a;k.clearRect(0,0,l,m);let n=b.h[e],o=i?n.bonds.slice(0,2):n.bonds,p=o.map(a=>(0,b.l)(a,f,g));if(j)return function(a,e,f,g){let{width:h,height:i}=a.canvas,j=d.get(a.canvas);j&&j.width===h&&j.height===i||(j=a.createImageData(h,i),d.set(a.canvas,j));let k=j.data;k.fill(0);let l=.475*i/(Math.hypot(...g[0])+b.o[f]),m=[[0,0,0],...g].map(([a,d,g],j)=>{let k=0===j?e:f,m=b.o[k]*l;return{x:h/2+l*a,y:i/2+l*d,z:l*g,r:m,color:c[k]}});for(let a=0;a<i;a++)for(let b=Math.floor((h-i)/2);b<(h+i)/2;b++){let c=-1/0,d=null,e=1/0;for(let f of m){let g=f.r**2-(b+.5-f.x)**2-(a+.5-f.y)**2;if(g<=0)continue;let h=f.z+Math.sqrt(g);h>c?(e=h-c,c=h,d=f):e=Math.min(e,c-h)}if(!d)continue;let f=(b+.5-d.x)/d.r,g=(a+.5-d.y)/d.r,i=(c-d.z)/d.r,j=Math.max(0,-.41*f-.67*g+.62*i),n=Math.max(0,-.26*f-.43*g+.865*i),o=(1-i)**3,p=(.44+.57*j)*(.66+.34*Math.min(1,e/(.32*l))),q=168*n**70+45*n**9+50*o,r=4*(a*h+b);k[r]=d.color[0]*p+q,k[r+1]=d.color[1]*p+q+9*o,k[r+2]=d.color[2]*p+q+26*(1-j),k[r+3]=255}a.putImageData(j,0,0)}(k,n.center,n.outer,p);p.sort((a,b)=>a[2]-b[2]);let q=Math.min(l/3.5,m/(i?2.05:3.32)),r="H"===n.outer?.275:.32,s=a=>{let b=p.map(b=>b[a]);return(Math.max(.41,Math.max(...b)+r)+Math.min(-.41,Math.min(...b)-r))/2};k.save();let t=Math.max(1.04,p[0][1]+r+.34),u=i?(t-.41)/2:s(1);if(k.translate(l/2-q*s(0),m/2-q*u),k.scale(q,q),i){let a=(0,b.H)(o)*Math.PI/360;k.beginPath(),k.moveTo(0,0),k.arc(0,0,.62,Math.PI/2-a,Math.PI/2+a),k.closePath(),k.fillStyle="#3686ff24",k.fill(),k.beginPath(),k.arc(0,0,.62,Math.PI/2-a,Math.PI/2+a),k.strokeStyle="#3686ff",k.lineWidth=.018,k.stroke();let[c,d]=p[1];for(let a of(k.save(),k.strokeStyle="#8597ae",k.lineWidth=.01,k.setLineDash([.035,.035]),k.beginPath(),[-c,c]))k.moveTo(a,d),k.lineTo(a,t);for(let a of(k.stroke(),k.setLineDash([]),k.beginPath(),[-c,c]))k.moveTo(a,t-.055),k.lineTo(a,t+.055);k.moveTo(-c,t),k.lineTo(c,t),k.stroke(),k.restore()}function v([a,b,c],d){let e=d===n.center?.41:r;k.save(),k.translate(a,b);let[f,g,i]=h[d],j=k.createRadialGradient(-(.36*e),-(.48*e),0,0,0,e);j.addColorStop(0,f),j.addColorStop(.48,g),j.addColorStop(.92,i),j.addColorStop(1,g),k.beginPath(),k.arc(0,0,e,0,2*Math.PI),k.fillStyle=j,k.fill();let l=k.createRadialGradient(-.27*e,-.56*e,0,-.27*e,-.56*e,.52*e);l.addColorStop(0,"#ffffffad"),l.addColorStop(1,"#ffffff00"),k.fillStyle=l,k.fill(),c<-.3&&(k.fillStyle="rgba(46,70,110,.12)",k.fill()),k.fillStyle="H"===d?"#1c3554":"#fff",k.textAlign="center",k.textBaseline="middle",k.font="600 44px system-ui",k.scale(.005,.005),k.fillText(d,0,0),k.restore()}function w(a){let[b,c]=a;k.save(),k.rotate(Math.atan2(c,b));let d=2===n.order?.046:.09,e=k.createLinearGradient(0,-d,0,d);for(let a of(e.addColorStop(0,"#93aac7"),e.addColorStop(.32,"#edf5ff"),e.addColorStop(1,"#899fbf"),k.fillStyle=e,2===n.order?[-.079,.079]:[0]))k.save(),k.translate(0,a),k.fillRect(0,-d,Math.hypot(b,c),2*d),k.restore();k.restore()}for(let a of p)a[2]<0&&(w(a),v(a,n.outer));for(let a of p)a[2]>=0&&w(a);for(let a of(v([0,0,0],n.center),p))a[2]>=0&&v(a,n.outer);k.restore(),i&&(k.save(),k.textAlign="center",k.textBaseline="middle",k.fillStyle=getComputedStyle(a).getPropertyValue("--blue")||"#1769dd",k.font="600 45px system-ui",k.fillText(+(0,b.H)(o).toFixed(2)+"°",l/2,m/2+q*(.81-u)),k.restore())},"P",0,function(a,c,d,f,h=!1,i=b.V,j=!1){let k=a.getContext("2d"),{width:l,height:m}=a,{a:n,b:o,opposition:p}=(0,b.y)(l,m,c,d,f,h,i),q=new Float32Array(n.length);for(let a=0;a<n.length;a++){let b=p[a%l==l-1?a:a+1]-p[a%l==0?a:a-1],c=p[a+l<n.length?a+l:a]-p[a>=l?a-l:a],d=2*Math.abs(p[a])/Math.max(1e-5,Math.hypot(b,c));q[a]=Math.min(1,Math.max(0,1.25-d))}let r=k.createImageData(l,m),s=r.data;return(a,b=!1)=>{let d=Math.cos(a),i=Math.sin(a);for(let a=0,c=0;a<n.length;a++){let k=j?g[Math.round(1024*Math.hypot(n[a],o[a]))]:e[Math.round(1024+1024*(n[a]*d+o[a]*i))],m=q[a];if(b&&m>0){let b=h&&f===Math.PI&&1.25>=Math.abs(a%l+.5-l/2)?[184,255,240]:[255,220,150];for(let a=0;a<3;a++)s[c++]=k[a]+m*(b[a]-k[a]);s[c++]=255;continue}s[c++]=k[0],s[c++]=k[1],s[c++]=k[2],s[c++]=255}for(let a of(k.putImageData(r,0,0),[-1,1]))k.beginPath(),k.arc(l*(.5+a*c*.5),m/2,.013*l,0,2*Math.PI),k.fillStyle="#fff",k.fill(),k.lineWidth=.003*l,k.strokeStyle="#16264d",k.stroke()}}],78264)}]})(),85960,function(a){a.n(a.i(38232))}]);