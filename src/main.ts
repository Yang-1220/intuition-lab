declare const __COMMIT__: string
type V = [number,number,number]
type Face = {depth:number; draw:()=>void}
const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = '<header><div class="brand"><span class="logo">I<span>.</span></span><div><b>INTUITION LAB</b><small>直觉实验室 / XIAOYANGLAB</small></div></div><span class="edition">实验 01 · C 语言</span></header><main><section class="intro"><div><div class="kicker">POINTERS / 01</div><h1>让指针站起来<span>。</span></h1><p>同一个地址，两种移动尺度。亲手观察一次解引用。</p></div><div class="code"><small>实验对象</small><code>int b[3][4] = {<br>&nbsp;{1,2,3,4}, {5,6,7,8}, {9,10,11,12}<br>};</code></div></section><section class="workspace"><div class="scene" id="scene"><div class="scenehead"><span><i></i> 三维实验台</span><button id="full" title="展开实验台">⛶ 全屏</button></div><canvas id="view" aria-label="可拖动旋转的三维数组与指针模型"></canvas><div class="views"><button data-view="iso" class="selected">立体</button><button data-view="top">俯视</button><button data-view="side">侧视</button><button id="zoomout" aria-label="缩小">−</button><button id="zoomin" aria-label="放大">＋</button><button id="resetcam" aria-label="重置视角">↺</button></div><div class="scenefoot"><span>拖动旋转 · 双指缩放</span><span><i class="blue"></i>整行 <i class="gold"></i>元素</span></div></div><aside><div class="kicker">CURRENT EXPRESSION</div><div class="expression" id="expr"></div><h2 id="heading"></h2><p id="explain"></p><div class="facts"><div><small id="addresslabel">示例地址</small><strong id="address"></strong></div><div><small>指针步长（+1）</small><strong id="stride"></strong></div></div><div class="type"><small>类型 / 对象</small><code id="type"></code></div><div class="compare" id="compare"></div><div class="nav"><button id="back">← 上一步</button><button id="next" class="primary"></button></div></aside></section><div class="timeline" id="timeline"></div><section class="lesson"><div><span class="kicker">记忆方法</span><h2>横着看一行，立起来看一个。</h2><p>笔尖不动，笔身转过 90°。这是指针所指对象范围变化的比喻，并不表示内存中的指针真的旋转。</p></div><div><span class="kicker">代码对应</span><code>b[i][j] = *(*(b+i)+j)</code><p>这里的等号表示两个表达式等价。第一次 * 得到一行数组（int[4]），在通常表达式中转换为 int*；第二次 * 访问整数。示例假设 sizeof(int)=4。</p></div></section><footer>INTUITION LAB · 3D 实验原型 <span id="version"></span></footer></main>'
const style=document.createElement('style')
style.textContent=':root{font-family:system-ui,-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;color:#e7eefb;background:#0a1020;color-scheme:dark;font-synthesis:none}*{box-sizing:border-box}body{margin:0}button{font:inherit;color:inherit;cursor:pointer;border:1px solid #30405a;border-radius:9px;background:#17243b;padding:9px 12px;touch-action:manipulation}button:hover,button.selected{border-color:#60a5fa;background:#233f66}button:disabled{opacity:.35;cursor:default}button:focus-visible{outline:2px solid #fbbf24;outline-offset:2px}header{max-width:1360px;margin:auto;padding:18px 28px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #23304a}.brand{display:flex;align-items:center;gap:11px}.logo{font-size:27px;font-weight:900;display:grid;place-items:center;width:40px;height:40px;background:#234a89;border-radius:10px;letter-spacing:-4px;display:flex;justify-content:center}.logo span,h1 span{color:#f5bd50}.brand b{display:block;font-size:13px;letter-spacing:2px}.brand small,.edition{color:#92a4c2;font-size:11px}.edition{padding:6px 9px;border:1px solid #27344c;border-radius:6px}main{max-width:1360px;margin:auto;padding:27px 28px}.intro{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:22px}.kicker{font-size:11px;color:#80b2f9;font-weight:700;letter-spacing:1.8px}h1{font-size:clamp(29px,4vw,48px);margin:6px 0 4px;letter-spacing:-1.5px;line-height:1.18}p{color:#a7b5ce;line-height:1.65;margin:8px 0;font-size:14px}.code{border-left:2px solid #35558c;padding:5px 14px;color:#b5cdf1;min-width:260px}.code small,.facts small,.type small{display:block;color:#8196b9;font-size:11px;margin-bottom:6px}code,.expression,.facts strong{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}.code code{font-size:12px}.workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,320px);gap:14px}.scene{position:relative;min-width:0;background:#0d1729;border:1px solid #2a3d59;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;isolation:isolate}.scenehead,.scenefoot{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;color:#a4b5cf;font-size:12px;gap:6px}.scenehead button{font-size:12px;padding:5px 9px}.scenehead i,.scenefoot i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#61bce4;margin-right:5px}.scenefoot i.blue{background:#579eff}.scenefoot i.gold{background:#ffbd4d;margin-left:8px}canvas{width:100%;height:420px;display:block;touch-action:none;cursor:grab;background:radial-gradient(ellipse at 50% 48%,#1b2d47 0%,#0d1729 72%)}canvas:active{cursor:grabbing}.views{display:flex;justify-content:center;gap:5px;flex-wrap:wrap;padding:6px 10px}.views button{font-size:12px;padding:7px 11px}.scenefoot{padding-top:8px;font-size:11px}aside{border:1px solid #293b58;border-radius:16px;background:#111d30;padding:21px;display:flex;flex-direction:column;gap:7px}.expression{font-size:clamp(20px,2.3vw,30px);font-weight:700;color:#ffcc77;overflow-wrap:anywhere;min-height:36px}h2{font-size:20px;margin:7px 0 0;line-height:1.35}aside p{min-height:75px;margin:4px 0 10px}.facts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.facts>div,.type{background:#0b1527;border:1px solid #283953;border-radius:10px;padding:12px}.facts strong{font-size:22px;color:#f1f5ff}.type code{color:#91c5ff;font-size:13px;overflow-wrap:anywhere}.compare{border-left:3px solid #f2b84e;padding:8px 10px;font-size:13px;color:#f1d096;min-height:48px;margin:4px 0}.nav{display:flex;gap:8px;margin-top:auto}.nav button{flex:1;font-size:13px;padding:12px 7px}.primary{background:#3471d3;border-color:#5098ff;font-weight:700}.timeline{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:12px 0 20px}.timeline button{text-align:left;min-width:0;padding:10px;background:#101b2d}.timeline button.selected{background:#1e3659;border-color:#69a7ff}.timeline span{display:block;font-size:10px;color:#a1b9de;letter-spacing:.5px}.timeline code{display:block;font-size:12px;margin:6px 0;overflow-wrap:anywhere}.timeline small{font-size:11px;color:#b2c3df}.lesson{display:grid;grid-template-columns:1fr 1fr;gap:16px;border-top:1px solid #26344a;padding-top:19px}.lesson code{display:block;font-size:17px;color:#99c4ff;margin-top:12px;overflow-wrap:anywhere}footer{display:flex;justify-content:space-between;color:#6d829f;font-size:11px;margin:24px 0 5px}.scene:fullscreen,.scene.expanded{background:#0d1729;display:flex;flex-direction:column;justify-content:center;border-radius:0}.scene:fullscreen canvas,.scene.expanded canvas{height:auto;flex:1;min-height:0}.scene.expanded{position:fixed;inset:0;z-index:1000;height:100dvh}.scene:fullscreen .scenehead,.scene.expanded .scenehead{flex-shrink:0}.scene:fullscreen .views,.scene.expanded .views,.scene:fullscreen .scenefoot,.scene.expanded .scenefoot{flex-shrink:0}@media(max-width:760px){header{padding:12px 14px}main{padding:18px 12px}.intro{display:block;margin-bottom:14px}.code{margin-top:11px;min-width:0;padding:4px 10px}.workspace{grid-template-columns:1fr;gap:10px}canvas{height:clamp(300px,56vh,420px)}aside{padding:15px;gap:5px}aside p{min-height:0}.timeline{grid-template-columns:repeat(5,minmax(75px,1fr));overflow-x:auto;gap:5px}.timeline button{padding:8px 6px}.timeline code{font-size:11px}.lesson{grid-template-columns:1fr}.intro p{font-size:13px}}@media(max-height:480px) and (orientation:landscape){canvas{height:290px}.scene:fullscreen canvas,.scene.expanded canvas{height:auto}.scenefoot{padding:5px 10px}}'
document.head.append(style)
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const canvas=$<HTMLCanvasElement>('view'), ctx=canvas.getContext('2d')!
const scene=$('scene')
const steps=[
 {expr:'b',row:0,col:0,angle:0,title:'一支横笔，代表整行',desc:'数组名 b 在这里转换为行指针。笔尖在第 0 行的起点，整支笔横跨一行。',addr:'1000',stride:'16 B',type:'int (*)[4]',note:'当前一个单位 = 4 个 int（整行）。',short:'行指针'},
 {expr:'b + 1',row:1,col:0,angle:0,title:'加 1，跳过一整行',desc:'笔整体移到第 1 行，仍横跨四个元素。不是从 1 移到 2，而是从第一行移到第二行。',addr:'1016',stride:'16 B',type:'int (*)[4]',note:'1000 + 16 = 1016',short:'移动一行'},
 {expr:'*(b + 1)',row:1,col:0,angle:Math.PI/2,title:'打星号，笔真正竖起来',desc:'笔尖固定不动，笔身从水平旋转到竖直。解引用先得到整行数组；通常再转换为首元素指针。',addr:'1016',stride:'4 B',type:'int[4] → int*（通常转换）',note:'地址 1016 不变，步长 16 B → 4 B。切换侧视观察。',short:'降一级'},
 {expr:'*(b + 1) + 2',row:1,col:2,angle:Math.PI/2,title:'加 2，这次只走两格',desc:'竖笔现在以单个 int 为单位。沿第 1 行向第 2 列移动，笔尖定位到 7。',addr:'1024',stride:'4 B',type:'int*',note:'1016 + 2 × 4 = 1024',short:'移动两列'},
 {expr:'*(*(b + 1) + 2)',row:1,col:2,angle:Math.PI/2,title:'再打星号，读取整数',desc:'解引用这个 int 指针，得到它指向的整数对象 b[1][2]。读取时得到数值 7。',addr:'7',stride:'—',type:'int',note:'结果 b[1][2] 的值为 7，不再是地址。',short:'读取元素'}
]
let step=0,yaw=.58,pitch=.63,zoom=1,w=1,h=1,scale=1
let current={row:0,col:0,angle:0,fade:1}, target={...current}, start={...current}, started=0, raf=0
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const plus=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const mul=(a:V,k:number):V=>[a[0]*k,a[1]*k,a[2]*k]
const center:V=[1.5,1,1.35]
let right:V=[1,0,0],up:V=[0,0,1],eye:V=[0,-1,0]
let faces:Face[]=[]
function project(v:V):[number,number,number]{
 const q:V=[v[0]-center[0],v[1]-center[1],v[2]-center[2]]
 return [w*.5+dot(q,right)*scale,h*.52-dot(q,up)*scale,dot(q,eye)]
}
function polygon(v:V[],fill:string,stroke?:string,alpha=1){
 const p=v.map(project); const depth=p.reduce((n,a)=>n+a[2],0)/p.length
 faces.push({depth,draw:()=>{ctx.globalAlpha=alpha;ctx.beginPath();p.forEach((a,i)=>i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()}ctx.globalAlpha=1}})
}
function line(a:V,b:V,color:string,width=1,dashed=false){const p=project(a),q=project(b);ctx.beginPath();ctx.setLineDash(dashed?[4,4]:[]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();ctx.setLineDash([])}
function label(v:V,text:string,color:string,size:number,bold=false,offset=0){const p=project(v);faces.push({depth:p[2]+.035,draw:()=>{ctx.font=(bold?'700 ':'500 ')+size+'px system-ui';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,p[0],p[1]+offset)}})}
function box(x:number,y:number,z:number,sx:number,sy:number,sz:number,colors:string[]){
 const a:V=[x,y,z],b:V=[x+sx,y,z],c:V=[x+sx,y+sy,z],d:V=[x,y+sy,z],e:V=[x,y,z+sz],f:V=[x+sx,y,z+sz],g:V=[x+sx,y+sy,z+sz],k:V=[x,y+sy,z+sz]
 if(eye[1]<0)polygon([a,b,f,e],colors[1],'#101b2b')
 if(eye[1]>0)polygon([d,c,g,k],colors[1],'#101b2b')
 if(eye[0]>0)polygon([b,c,g,f],colors[2],'#101b2b')
 if(eye[0]<0)polygon([a,d,k,e],colors[2],'#101b2b')
 polygon([e,f,g,k],colors[0],'#8ba5c54d')
}
function pen(tip:V,angle:number,opacity:number){
 const axis:V=[Math.cos(angle),0,Math.sin(angle)]
 const u:V=[-Math.sin(angle),0,Math.cos(angle)],v:V=[0,1,0]
 const ring=(d:number,r:number,i:number):V=>plus(plus(tip,mul(axis,d)),plus(mul(u,r*Math.cos(i*Math.PI/10)),mul(v,r*Math.sin(i*Math.PI/10))))
 function tube(a:number,b:number,ra:number,rb:number,base:V){
  for(let i=0;i<20;i++){
   const theta=(i+.5)*Math.PI/10,normal=plus(mul(u,Math.cos(theta)),mul(v,Math.sin(theta)))
   if(dot(normal,eye)<-.05)continue
   const light=.48+.52*Math.max(0,dot(normal,[-.35,-.5,.79]))
   const color='rgb('+base.map(n=>Math.round(n*light)).join(',')+')'
   polygon([ring(a,ra,i),ring(a,ra,i+1),ring(b,rb,i+1),ring(b,rb,i)],color,undefined,opacity)
  }
 }
 tube(0,.28,.012,.115,[211,225,240]);tube(.28,.65,.115,.14,[53,71,96]);tube(.65,2.93,.14,.14,[255,193,66]);tube(2.93,3.10,.14,.14,[235,244,255]);tube(3.10,3.30,.14,.14,[52,79,113]);tube(3.30,3.36,.14,.08,[52,79,113])
 if(dot(axis,eye)>0)polygon(Array.from({length:20},(_,i)=>ring(3.36,.08,i)),'#7186a0',undefined,opacity)
}
function draw(){
 if(!ctx)return
 ctx.clearRect(0,0,w,h)
 right=[Math.cos(yaw),Math.sin(yaw),0];up=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(yaw)*Math.sin(pitch),Math.cos(pitch)];eye=[Math.sin(yaw)*Math.cos(pitch),-Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)]
 scale=Math.min(w/6.25,h/5.3)*zoom
 faces=[]
 for(let i=-2;i<=5;i++){line([i,-2,-.09],[i,4,-.09],'#28405b',.7);line([-2,i,-.09],[5,i,-.09],'#28405b',.7)}
 const r=Math.round(current.row),c=Math.round(current.col), horizontal=current.angle<Math.PI/4
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const selected=i===r&&(horizontal||j===c)
  const palette=selected?(horizontal?['#4387cf','#255893','#1d416d']:step===4?['#41bd9a','#1c795e','#195f50']:['#f2b84e','#a76922','#80501c']):['#405673','#293b55','#233249']
  box(j-.45,i-.45,0,.9,.9,.38,palette)
  label([j,i,.389],String(i*4+j+1),selected&&!horizontal?'#17202b':'#f0f5ff',Math.max(11,Math.min(24,scale*.32)),true)
 }
 for(let i=0;i<3;i++)label([-.76,i,0],'行 '+i,'#a3b8d6',11)
 for(let j=0;j<4;j++)label([j,-.82,0],'列 '+j,'#a3b8d6',11)
 // The nib stays above the same cell while the shaft rotates about it in 3D.
 const tip:V=[current.col,current.row,.48]
 const shadow:V[]=[]
 for(let i=0;i<20;i++){const t=i*Math.PI/10;shadow.push([tip[0]+.18*Math.cos(t),tip[1]+.18*Math.sin(t),.392])}
 polygon(shadow,'#12192c',undefined,.38*current.fade)
 if(current.fade>.01)pen(tip,current.angle,current.fade)
 faces.sort((a,b)=>a.depth-b.depth).forEach(f=>f.draw())
 const p=project(tip);ctx.beginPath();ctx.arc(p[0],p[1],5,0,Math.PI*2);ctx.strokeStyle='#f9e5ab';ctx.lineWidth=1.5;ctx.stroke()
 if(step===4&&current.fade<.5){const pos=project([2,1,.95]);ctx.fillStyle='#0b302d';ctx.strokeStyle='#5be3b4';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(pos[0]-35,pos[1]-19,70,38,8);ctx.fill();ctx.stroke();ctx.font='700 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#baffde';ctx.fillText('值 7',pos[0],pos[1])}
 const o:V=[-1.05,-1.05,0];line(o,plus(o,[.65,0,0]),'#ef7777',2);line(o,plus(o,[0,.65,0]),'#62d5a0',2);line(o,plus(o,[0,0,.65]),'#77baff',2);const axes:[[V,string,string],[V,string,string],[V,string,string]]=[[plus(o,[.78,0,0]),'X','#ef7777'],[plus(o,[0,.78,0]),'Y','#62d5a0'],[plus(o,[0,0,.78]),'Z','#77baff']];ctx.font='11px system-ui';ctx.textAlign='center';for(const [a,t,color] of axes){const p=project(a);ctx.fillStyle=color;ctx.fillText(t,p[0],p[1])}
}
function resize(){const rect=canvas.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
function animate(now:number){const t=Math.min(1,(now-started)/660),e=t*t*(3-2*t);current={row:start.row+(target.row-start.row)*e,col:start.col+(target.col-start.col)*e,angle:start.angle+(target.angle-start.angle)*e,fade:start.fade+(target.fade-start.fade)*e};draw();if(t<1)raf=requestAnimationFrame(animate);else raf=0}
const timeline=$('timeline')
steps.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML='<span>0'+(i+1)+'</span><code>'+s.expr+'</code><small>'+s.short+'</small>';b.onclick=()=>setStep(i);timeline.append(b)})
function setStep(n:number,instant=false){step=Math.max(0,Math.min(4,n));const s=steps[step];$('expr').textContent=s.expr;$('heading').textContent=s.title;$('explain').textContent=s.desc;$('address').textContent=s.addr;$('addresslabel').textContent=step===4?'读取的值':'示例地址';$('stride').textContent=s.stride;$('type').textContent=s.type;$('compare').textContent=s.note;$<HTMLButtonElement>('back').disabled=step===0;$('next').textContent=['+1 移动一行','* 降一级','+2 移动两列','* 读取数值','↻ 重新实验'][step];Array.from(timeline.children).forEach((b,i)=>{b.classList.toggle('selected',i===step);b.setAttribute('aria-current',i===step?'step':'false')});target={row:s.row,col:s.col,angle:s.angle,fade:step===4?0:1};if(raf)cancelAnimationFrame(raf);if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){current={...target};draw()}else{start={...current};started=performance.now();raf=requestAnimationFrame(animate)}}
$('back').onclick=()=>setStep(step-1);$('next').onclick=()=>setStep(step===4?0:step+1)
function view(name:string){if(name==='top'){yaw=0;pitch=Math.PI/2-.002}else if(name==='side'){yaw=0;pitch=.035}else{yaw=.58;pitch=.63}document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(b=>b.classList.toggle('selected',b.dataset.view===name));draw()}
document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view||'iso'))
const changeZoom=(factor:number)=>{zoom=Math.max(.65,Math.min(1.9,zoom*factor));draw()}
$('zoomin').onclick=()=>changeZoom(1.15);$('zoomout').onclick=()=>changeZoom(1/1.15);$('resetcam').onclick=()=>{zoom=1;view('iso')}
const touches=new Map<number,{x:number;y:number}>()
const distance=()=>{const p=Array.from(touches.values());return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY})})
canvas.addEventListener('pointermove',e=>{const p=touches.get(e.pointerId);if(!p)return;const before=distance();touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===1){yaw+=(e.clientX-p.x)*.009;pitch=Math.max(.025,Math.min(Math.PI/2-.002,pitch+(e.clientY-p.y)*.009));document.querySelectorAll('[data-view]').forEach(b=>b.classList.remove('selected'));draw()}else if(before>1&&touches.size===2){changeZoom(distance()/before)}})
function release(e:PointerEvent){touches.delete(e.pointerId)}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release)
canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.001))},{passive:false})
$('full').onclick=async()=>{if(document.fullscreenElement===scene){await document.exitFullscreen();return}if(scene.classList.contains('expanded')){scene.classList.remove('expanded');$('full').textContent='⛶ 全屏';return}try{if(!scene.requestFullscreen)throw new Error('unsupported');await scene.requestFullscreen()}catch{scene.classList.add('expanded');$('full').textContent='退出全屏'}}
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===scene?'退出全屏':'⛶ 全屏';resize()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scene.classList.contains('expanded')){scene.classList.remove('expanded');$('full').textContent='⛶ 全屏'}})
$('version').textContent='build '+__COMMIT__.slice(0,7)
new ResizeObserver(resize).observe(canvas)
setStep(0,true);resize()
