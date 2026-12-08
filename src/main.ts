import '@material/web/button/filled-button.js'
import '@material/web/button/filled-tonal-button.js'
import './style.css'

declare const __COMMIT__: string
type V = [number,number,number]
type Face = {depth:number; draw:()=>void}
const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
<header>
  <div class="brand"><span class="logo">I.</span><div><b>二维数组 · 指针</b><small>INTUITION LAB · 直觉实验室</small></div></div>
  <span class="edition">实验 01</span>
  <md-filled-tonal-button id="help">原理</md-filled-tonal-button>
  <md-filled-tonal-button id="full">⛶ 全屏</md-filled-tonal-button>
</header>
<main class="workspace">
  <section class="scene" id="scene">
    <div class="scenehead"><span class="tag"><i></i>三维实验台</span><span class="legend"><i class="blue"></i>整行 <i class="gold"></i>元素</span></div>
    <canvas id="view" aria-label="拖动旋转三维数组与指针，双指缩放"></canvas>
    <span class="hint">拖动旋转 · 双指缩放</span>
    <div class="views">
      <md-filled-tonal-button data-view="iso" class="selected">立体</md-filled-tonal-button>
      <md-filled-tonal-button data-view="top">俯视</md-filled-tonal-button>
      <md-filled-tonal-button data-view="side">侧视</md-filled-tonal-button>
      <md-filled-tonal-button id="zoomout" class="small" aria-label="缩小">−</md-filled-tonal-button>
      <md-filled-tonal-button id="zoomin" class="small" aria-label="放大">＋</md-filled-tonal-button>
      <md-filled-tonal-button id="resetcam" class="small" aria-label="重置视角">↺</md-filled-tonal-button>
    </div>
  </section>
  <aside id="sheet" aria-label="教学步骤">
    <div class="panelhead"><span class="kicker">操作步骤 · 左右滑动切换</span><span class="stepcount" id="stepcount">1 / 5</span></div>
    <div class="timeline" id="timeline"></div>
    <div id="levelpath" aria-label="选择层级" style="display:flex;align-items:center;gap:4px;font-size:11px;flex:none;white-space:nowrap"></div>
    <div style="font-size:11px;color:#526783;flex:none">加减：同级移动　·　*：降级进入</div>
    <div class="content" id="slide">
      <div class="expression" id="expr" aria-live="polite"></div>
      <h2 id="heading"></h2><p id="explain"></p>
      <div class="facts">
        <div><small id="addresslabel">示例地址</small><strong id="address"></strong></div>
        <div><small>步长（+1）</small><strong id="stride"></strong></div>
        <div class="type"><small>类型 / 对象</small><code id="type"></code></div>
      </div>
      <div class="compare" id="compare"></div>
    </div>
    <div class="nav"><md-filled-tonal-button id="back">← 上一步</md-filled-tonal-button><md-filled-button id="next"></md-filled-button></div>
  </aside>
</main>
<dialog id="details">
  <h2>加减是同级移动，星号是降级进入。</h2>
  <p>先选行，再进入这行选列，最后进入格子访问数据。笔尖表示起始位置，笔的姿态表示选择的层级。横笔选整行，立笔选一个元素。</p>
  <p>为什么第一次打 * 地址没变？整行的起点就是第0列的起点。严格来说，解引用行指针得到行数组，在通常的表达式中再转换为首元素指针；因此 +1 的步长由一行变成一个整数。笔旋转只是类比，内存并没有旋转。</p>
  <code>int b[3][4] = {
  {1,2,3,4},
  {5,6,7,8},
  {9,10,11,12}
};
b[1][2]  ⇔  *(*(b+1)+2)</code>
  <p>示例假设 sizeof(int)=4。数组按行优先连续存储，首地址假设为1000。</p>
  <p id="version"></p><div class="end"><md-filled-button id="closehelp">知道了</md-filled-button></div>
</dialog>
`
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const canvas=$<HTMLCanvasElement>('view'), ctx=canvas.getContext('2d')!
const details=$<HTMLDialogElement>('details')
const steps=[
 {expr:'b',row:0,col:0,angle:0,title:'行选择 · 从第0行开始',desc:'横笔表示行选择状态。此时每一整行都是一个选择单位，加1就选择下一行。',addr:'1000',stride:'16 B',type:'int (*)[4]',note:'选中：第0行。尚未进入这一行。',short:'行选择'},
 {expr:'b + 1',row:1,col:0,angle:0,title:'同级移动 · 选择第1行',desc:'加1不降级，仍然是在选行。横笔整体移动一行，从第0行来到第1行。',addr:'1016',stride:'16 B',type:'int (*)[4]',note:'同级移动：1000 + 16 = 1016。',short:'选行'},
 {expr:'*(b + 1)',row:1,col:0,angle:Math.PI/2,title:'第一次 * · 降级进入列',desc:'进入刚选中的第1行，默认定位第0列。横笔立起来，表示从选整行变为选单个格子。',addr:'1016',stride:'4 B',type:'int[4] → int*（通常转换）',note:'地址不变：整行起点就是第0列起点。步长 16 B → 4 B。',short:'进入列'},
 {expr:'*(b + 1) + 2',row:1,col:2,angle:Math.PI/2,title:'同级移动 · 选择第2列',desc:'现在是在这一行内选列。加2不降级，立笔向右移动两格，选中数字7所在的格子。',addr:'1024',stride:'4 B',type:'int*',note:'同级移动：1016 + 2 × 4 = 1024。此时还是地址。',short:'选列'},
 {expr:'*(*(b + 1) + 2)',row:1,col:2,angle:Math.PI/2,title:'第二次 * · 进入格子取值',desc:'再次解引用，进入选中的格子，访问 b[1][2] 这个整数对象。读取时得到7。',addr:'7',stride:'—',type:'int',note:'已到达数据层：读出的是7，不是地址。',short:'进入格子'}
]
let step=0,yaw=.22,pitch=.72,zoom=1,w=1,h=1,scale=1
let current={row:0,col:0,angle:0,fade:1}, target={...current}, start={...current}, started=0, raf=0
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const plus=(a:V,b:V):V=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const mul=(a:V,k:number):V=>[a[0]*k,a[1]*k,a[2]*k]
const center:V=[1.5,1,1.35]
let right:V=[1,0,0],up:V=[0,0,1],eye:V=[0,1,0]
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
 right=[Math.cos(yaw),-Math.sin(yaw),0];up=[-Math.sin(yaw)*Math.sin(pitch),-Math.cos(yaw)*Math.sin(pitch),Math.cos(pitch)];eye=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)]
 scale=Math.min(w/6.25,h/5.3)*zoom
 faces=[]
 for(let i=-2;i<=5;i++){line([i,-2,-.09],[i,4,-.09],'#d3e0ef',.7);line([-2,i,-.09],[5,i,-.09],'#d3e0ef',.7)}
 const r=Math.round(current.row),c=Math.round(current.col), horizontal=current.angle<Math.PI/4
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const selected=i===r&&(horizontal||j===c)
  const palette=selected?(horizontal?['#8cb9f6','#5e8ecf','#4479b9']:step===4?['#80d8b7','#4fa487','#388b70']:['#f6d17a','#cb9940','#a67a2d']):['#dce6f4','#afc2da','#91abc8']
  box(j-.45,i-.45,0,.9,.9,.38,palette)
  label([j,i+.13,.389],String(i*4+j+1),'#243f63',Math.max(11,Math.min(24,scale*.32)),true)
 }
 for(let i=0;i<3;i++)label([-.76,i,0],'行 '+i,'#446487',11)
 for(let j=0;j<4;j++)label([j,-.82,0],'列 '+j,'#446487',11)
 // The nib stays above the same cell while the shaft rotates about it in 3D.
 const tip:V=[current.col,current.row-.20,.48]
 const shadow:V[]=[]
 for(let i=0;i<20;i++){const t=i*Math.PI/10;shadow.push([tip[0]+.18*Math.cos(t),tip[1]+.18*Math.sin(t),.392])}
 polygon(shadow,'#12192c',undefined,.38*current.fade)
 if(current.fade>.01)pen(tip,current.angle,current.fade)
 faces.sort((a,b)=>a.depth-b.depth).forEach(f=>f.draw())
 const p=project(tip);ctx.beginPath();ctx.arc(p[0],p[1],5,0,Math.PI*2);ctx.strokeStyle='#ab7628';ctx.lineWidth=1.5;ctx.stroke()
 if(step===4&&current.fade<.5){const pos=project([2,1,.95]);ctx.fillStyle='#0b302d';ctx.strokeStyle='#5be3b4';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(pos[0]-35,pos[1]-19,70,38,8);ctx.fill();ctx.stroke();ctx.font='700 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#baffde';ctx.fillText('值 7',pos[0],pos[1])}
 const o:V=[-1.05,-1.05,0];line(o,plus(o,[.65,0,0]),'#ef7777',2);line(o,plus(o,[0,.65,0]),'#62d5a0',2);line(o,plus(o,[0,0,.65]),'#77baff',2);const axes:[[V,string,string],[V,string,string],[V,string,string]]=[[plus(o,[.78,0,0]),'X','#ef7777'],[plus(o,[0,.78,0]),'Y','#62d5a0'],[plus(o,[0,0,.78]),'Z','#77baff']];ctx.font='11px system-ui';ctx.textAlign='center';for(const [a,t,color] of axes){const p=project(a);ctx.fillStyle=color;ctx.fillText(t,p[0],p[1])}
}
function resize(){const rect=canvas.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
function animate(now:number){const t=Math.min(1,(now-started)/660),e=t*t*(3-2*t);current={row:start.row+(target.row-start.row)*e,col:start.col+(target.col-start.col)*e,angle:start.angle+(target.angle-start.angle)*e,fade:start.fade+(target.fade-start.fade)*e};draw();if(t<1)raf=requestAnimationFrame(animate);else raf=0}
const timeline=$('timeline')
steps.forEach((s,i)=>{const b=document.createElement('md-filled-tonal-button');b.textContent=String(i+1);b.setAttribute('aria-label',s.short+' '+s.expr);b.title=s.short;b.onclick=()=>setStep(i);timeline.append(b)})
function showLevel(){const active=step<2?0:step<4?1:2;const path=$('levelpath');path.replaceChildren();['选行','选列','访问数据'].forEach((name,i)=>{if(i){const arrow=document.createElement('span');arrow.textContent='* →';arrow.style.color='#61718a';path.append(arrow)}const chip=document.createElement('span');chip.textContent=name;chip.style.cssText='flex:1;text-align:center;border-radius:12px;padding:5px 3px;font-weight:650;'+(i===active?['background:#d5e5ff;color:#174a92','background:#ffedc5;color:#805300','background:#d4f4e6;color:#176346'][i]:'background:#edf2f9;color:#64748b');if(i===active)chip.setAttribute('aria-current','step');path.append(chip)})}
function setStep(n:number,instant=false){step=Math.max(0,Math.min(4,n));showLevel();const s=steps[step];$('stepcount').textContent=(step+1)+' / 5';$('expr').textContent=s.expr;$('heading').textContent=s.title;$('explain').textContent=s.desc;$('address').textContent=s.addr;$('addresslabel').textContent=step===4?'读取的值':'示例地址';$('stride').textContent=s.stride;$('type').textContent=s.type;$('compare').textContent=s.note;$('slide').scrollTop=0;$<HTMLButtonElement>('back').disabled=step===0;$('next').textContent=['+1 选下一行','* 降级进入列','+2 选择列','* 进入格子','↻ 重新实验'][step];Array.from(timeline.children).forEach((b,i)=>{b.classList.toggle('selected',i===step);b.setAttribute('aria-current',i===step?'step':'false')});target={row:s.row,col:s.col,angle:s.angle,fade:step===4?0:1};if(raf)cancelAnimationFrame(raf);if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){current={...target};draw()}else{start={...current};started=performance.now();raf=requestAnimationFrame(animate)}}
$('back').onclick=()=>setStep(step-1);$('next').onclick=()=>setStep(step===4?0:step+1)
function view(name:string){if(name==='top'){yaw=0;pitch=Math.PI/2-.002}else if(name==='side'){yaw=0;pitch=.035}else{yaw=.22;pitch=.72}document.querySelectorAll<HTMLElement>('[data-view]').forEach(b=>b.classList.toggle('selected',b.dataset.view===name));draw()}
document.querySelectorAll<HTMLElement>('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view||'iso'))
const changeZoom=(factor:number)=>{zoom=Math.max(.65,Math.min(1.9,zoom*factor));draw()}
$('zoomin').onclick=()=>changeZoom(1.15);$('zoomout').onclick=()=>changeZoom(1/1.15);$('resetcam').onclick=()=>{zoom=1;view('iso')}
const touches=new Map<number,{x:number;y:number}>()
const distance=()=>{const p=Array.from(touches.values());return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY})})
canvas.addEventListener('pointermove',e=>{const p=touches.get(e.pointerId);if(!p)return;const before=distance();touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(touches.size===1){yaw-=(e.clientX-p.x)*.0075;pitch=Math.max(.025,Math.min(Math.PI/2-.002,pitch+(e.clientY-p.y)*.0075));document.querySelectorAll('[data-view]').forEach(b=>b.classList.remove('selected'));draw()}else if(before>1&&touches.size===2){changeZoom(distance()/before)}})
function release(e:PointerEvent){touches.delete(e.pointerId)}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release)
canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.001))},{passive:false})

$('help').onclick=()=>details.showModal()
$('closehelp').onclick=()=>details.close()
let slideStart:{x:number;y:number;id:number}|null=null
const slide=$('slide')
slide.addEventListener('pointerdown',e=>{slideStart={x:e.clientX,y:e.clientY,id:e.pointerId}})
slide.addEventListener('pointerup',e=>{if(!slideStart||slideStart.id!==e.pointerId)return;const dx=e.clientX-slideStart.x,dy=e.clientY-slideStart.y;slideStart=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)setStep(step+(dx<0?1:-1))})
slide.addEventListener('pointercancel',()=>{slideStart=null})
$('full').onclick=async()=>{
 if(document.fullscreenElement===app){await document.exitFullscreen();return}
 if(app.classList.contains('expanded')){app.classList.remove('expanded');$('full').textContent='⛶ 全屏';resize();return}
 try{if(!app.requestFullscreen)throw new Error('unsupported');await app.requestFullscreen()}
 catch{app.classList.add('expanded');$('full').textContent='退出全屏';resize()}
}
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement===app?'退出全屏':'⛶ 全屏';resize()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&app.classList.contains('expanded')){app.classList.remove('expanded');$('full').textContent='⛶ 全屏';resize()}else if(!details.open&&e.key==='ArrowLeft'){setStep(step-1)}else if(!details.open&&e.key==='ArrowRight'){setStep(step+1)}})
$('version').textContent='build '+__COMMIT__.slice(0,7)
new ResizeObserver(resize).observe(canvas)
setStep(0,true);resize()
