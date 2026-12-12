import '@material/web/button/filled-button.js'
import '@material/web/button/filled-tonal-button.js'
import './style.css'
import {buildSteps,comparison,questions} from './pointer-model'
import {linearLesson,doubleLesson} from './extra-lessons'
import {electronicsQuestions,electronicsResult} from './electronics-quiz'

declare const __COMMIT__: string
type V = [number,number,number]
type Face = {depth:number; draw:()=>void}
const app = document.querySelector<HTMLDivElement>('#app')!
app.innerHTML = `
<header>
  <div class="brand"><span class="logo">I.</span><div><b>二维数组 · 指针</b><small>INTUITION LAB</small></div></div>
  <md-filled-button id="libraryopen" aria-label="全部实验，共5个"><svg slot="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>全部关卡</md-filled-button>
  <md-filled-tonal-button id="help">原理</md-filled-tonal-button>
  <md-filled-tonal-button id="full">⛶ 全屏</md-filled-tonal-button>
</header>
<section id="home" class="lab-home" aria-labelledby="hometitle" hidden>
  <div class="home-hero"><span class="kicker">INTUITION LAB · 直觉实验室</span><h1 id="hometitle">选择一个实验</h1><p>先理解原理，再亲手操作。当前有 4 个指针关卡和 1 个电子直觉小测。</p></div>
  <div class="home-cards">
    <button class="home-card" id="homebasic"><span class="home-num">01</span><span class="home-preview basic-preview" aria-hidden="true"><i>p</i><em>→</em><i>a</i></span><span class="home-card-title">基础指针</span><span class="home-card-desc">地址、指针变量与解引用</span><span class="home-card-bottom">5 个教学步骤 <b>开始学习 ›</b></span></button>
    <button class="home-card linear-card" id="homelinear"><span class="home-num">02</span><span class="home-preview linear-preview" aria-hidden="true"><i>10</i><i>20</i><i>30</i><i>40</i></span><span class="home-card-title">一维数组 · 指针</span><span class="home-card-desc">连续地址、移动、取值与数组退化</span><span class="home-card-bottom">5 个教学步骤 <b>开始学习 ›</b></span></button>
    <button class="home-card array-card" id="homearray"><span class="home-num">03</span><span class="home-preview array-preview" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="home-card-title">二维数组 · 指针</span><span class="home-card-desc">三维实验、自由选择、步长对比</span><span class="home-card-bottom">5 个教学步骤 <b>开始学习 ›</b></span></button>
    <button class="home-card double-card" id="homedouble"><span class="home-num">04</span><span class="home-preview chain-preview" aria-hidden="true"><i>q</i><em>→</em><i>p</i><em>→</em><i>a</i></span><span class="home-card-title">二级指针</span><span class="home-card-desc">指向指针、两次解引用、间接修改</span><span class="home-card-bottom">6 个教学步骤 <b>开始学习 ›</b></span></button>
    <button class="home-card electronics-card" id="homeelectronics"><span class="home-num">测</span><span class="home-preview electronics-preview" aria-hidden="true"><i>R∥R</i><em>·</em><i>τ</i><em>·</em><i>dB</i></span><span class="home-card-title">电子直觉小测</span><span class="home-card-desc">并联、时间常数、LED、分贝与元器件认图</span><span class="home-card-bottom">6 道题 · 约 2 分钟 <b>开始小测 ›</b></span></button>
  </div>
  <div class="home-footer">选择任意关卡即可开始，也可随时返回目录。<span id="homeversion"></span></div>
</section>
<main class="workspace">
  <section class="scene" id="scene">
    <div class="codefocus"><div class="codehead"><span>当前表达式</span><code>int b[3][4]</code><span id="stepcount" class="stepcount">1 / 5</span></div><code class="expression" id="expr" aria-live="polite"></code><div class="codefoot"><div class="codecaption" id="codecaption"></div><md-filled-tonal-button class="compare-link" id="compareopen" aria-label="同地址步长对比实验">步长对比 ↗</md-filled-tonal-button></div></div>
    <canvas id="view" aria-label="拖动旋转三维数组与指针，双指缩放。自由实验可用下方按钮选择行列"></canvas>
    <span class="hint" id="modelhint" role="status">拖动旋转 · 双指缩放</span>
    <div class="views" aria-label="模型视角">
      <div class="viewgroup"><button data-view="iso" class="selected">立体</button><button data-view="top">俯视</button><button data-view="side">侧视</button></div>
      <div class="viewgroup zoomgroup"><button id="zoomout" aria-label="缩小">−</button><button id="zoomin" aria-label="放大">＋</button><button id="resetcam" aria-label="重置视角">↺</button></div>
    </div>
  </section>
  <aside id="sheet" aria-label="教学步骤">
    <div id="levelpath" aria-label="选择层级"></div>
    <div class="content" id="slide">
      <h2 id="heading"></h2><p id="explain"></p>
      <div class="facts">
        <div><small id="addresslabel">地址</small><strong id="address"></strong></div>
        <div><small>步长（+1）</small><strong id="stride"></strong></div>
        <div class="type"><small>类型</small><code id="type"></code></div>
      </div>
      <div class="compare" id="compare"></div>
    </div>
    <div class="stepbar"><div class="timeline" id="timeline" aria-label="跳转步骤"></div><span class="step-hint">加减同级 · * 降级</span></div><div class="pickbar" id="pickbar" hidden aria-label="自由实验快捷选择"></div>
    <div class="learning-actions" aria-label="主动学习"><md-filled-button id="mode" aria-pressed="false"><svg slot="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M7 16h10"/><circle cx="12" cy="18" r=".6" fill="currentColor"/></svg><span id="modelabel">自由实验</span></md-filled-button><md-filled-tonal-button id="quizopen"><svg slot="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V2h6v2M9 12l2 2 4-4M9 18h6"/></svg>理解自测</md-filled-tonal-button></div>
    <div class="nav"><md-filled-tonal-button id="back">← 上一步</md-filled-tonal-button><md-filled-button id="next"></md-filled-button></div>
  </aside>
</main>
<dialog id="basicbox" class="basic-lesson" aria-labelledby="basictitle">
  <div class="dialoghead"><span class="kicker">关卡 01 / 04 · 基础指针</span><md-filled-tonal-button id="basicclose">全部关卡</md-filled-tonal-button></div>
  <div class="basic-progress"><span id="basicstepcount">1 / 5</span><div class="basic-dots" id="basicdots" aria-label="学习进度"></div></div>
  <h2 id="basictitle"></h2>
  <div class="basic-code" id="basiccode" aria-live="polite"></div>
  <div class="basic-stage" id="basicmemory" aria-label="内存示意"></div>
  <div class="basic-result" id="basicresult"></div>
  <p id="basicexplain" role="status"></p>
  <div class="basic-nav"><md-filled-tonal-button id="basicprev">← 上一步</md-filled-tonal-button><md-filled-button id="basicnext"></md-filled-button></div>
  <div class="basic-footer"><button class="basic-textbutton" id="basicback">← 全部关卡</button><button class="basic-textbutton" id="basictoarray">下一关 · 一维数组 →</button></div>
</dialog>
<dialog id="extrabox" class="basic-lesson extra-lesson" aria-labelledby="extratitle">
  <div class="dialoghead"><span class="kicker" id="extrakicker"></span><md-filled-tonal-button id="extraclose">全部关卡</md-filled-tonal-button></div>
  <div class="basic-progress"><span id="extracount"></span><div class="basic-dots" id="extradots" aria-label="学习进度"></div></div>
  <h2 id="extratitle"></h2>
  <div class="basic-code" id="extracode" aria-live="polite"></div>
  <div class="extra-stage" id="extrastage" aria-label="内存示意"></div>
  <div class="basic-result" id="extraresult" aria-live="polite"></div>
  <p class="extra-explain" id="extraexplain"></p>
  <div class="basic-nav"><md-filled-tonal-button id="extraprev">← 上一步</md-filled-tonal-button><md-filled-button id="extranext"></md-filled-button></div>
  <div class="basic-footer"><button class="basic-textbutton" id="extraback">← 全部关卡</button><span>地址为教学示例</span></div>
</dialog>
<dialog id="electronicsbox" class="basic-lesson electronics-lesson" aria-labelledby="electronicstitle">
  <div class="dialoghead"><span class="kicker" id="electronicsprogress">电子直觉小测</span><md-filled-tonal-button id="electronicsclose">全部实验</md-filled-tonal-button></div>
  <div class="basic-progress"><span id="electronicscount">准备开始</span><div class="basic-dots" id="electronicsdots" aria-label="小测进度"></div></div>
  <h2 id="electronicstitle">先凭直觉选，再看解释</h2>
  <div id="electronicsbody"></div>
  <p class="quizfeedback" id="electronicsfeedback" role="status"></p>
  <div class="basic-nav"><md-filled-tonal-button id="electronicsback">← 全部实验</md-filled-tonal-button><md-filled-button id="electronicsnext">开始小测</md-filled-button></div>
</dialog>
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
  <p>点击表达式中的 b、偏移量或星号，可跳到对应步骤；再次点击当前运算符可重播该动作。自由实验中，点击模型选择行或列，再按 * 进入下一层；只能在选定的行内选择列。</p><p>示例假设 sizeof(int)=4。数组按行优先连续存储，首地址假设为1000。</p>
  <p id="version"></p><div class="end"><md-filled-button id="closehelp">知道了</md-filled-button></div>
</dialog>
<dialog id="comparebox" aria-labelledby="comparetitle"><div class="dialoghead"><span class="kicker">关键理解实验</span><button class="dialogclose" id="compareclose" aria-label="关闭">×</button></div><h2 id="comparetitle">同一个地址，两种步长</h2><p>两支笔从同一行的起点出发。分别按 +1，看它们走到哪里。</p><div class="comparepair" id="comparepair"></div><div class="end"><md-filled-button id="comparemove">同时执行 +1</md-filled-button></div></dialog>
<dialog id="quizbox" aria-labelledby="quiztitle"><div class="dialoghead"><span class="kicker" id="quizprogress">理解验收</span><button class="dialogclose" id="quizclose" aria-label="关闭">×</button></div><h2 id="quiztitle">先预测，再看结果</h2><div id="quizbody"></div><p class="quizfeedback" id="quizfeedback" role="status"></p><div class="end"><md-filled-button id="quiznext" disabled>下一题</md-filled-button></div></dialog>
`
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const canvas=$<HTMLCanvasElement>('view'), ctx=canvas.getContext('2d')!
const details=$<HTMLDialogElement>('details')
let chosenRow=1,chosenCol=2,free=false

let steps=buildSteps(chosenRow,chosenCol)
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
 if(step===4&&current.fade<.5){const pos=project([current.col,current.row,.95]);ctx.fillStyle='#0b302d';ctx.strokeStyle='#5be3b4';ctx.lineWidth=1.4;ctx.beginPath();ctx.roundRect(pos[0]-35,pos[1]-19,70,38,8);ctx.fill();ctx.stroke();ctx.font='700 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#baffde';ctx.fillText('值 '+(chosenRow*4+chosenCol+1),pos[0],pos[1])}
 const o:V=[-1.05,-1.05,0];line(o,plus(o,[.65,0,0]),'#ef7777',2);line(o,plus(o,[0,.65,0]),'#62d5a0',2);line(o,plus(o,[0,0,.65]),'#77baff',2);const axes:[[V,string,string],[V,string,string],[V,string,string]]=[[plus(o,[.78,0,0]),'X','#ef7777'],[plus(o,[0,.78,0]),'Y','#62d5a0'],[plus(o,[0,0,.78]),'Z','#77baff']];ctx.font='11px system-ui';ctx.textAlign='center';for(const [a,t,color] of axes){const p=project(a);ctx.fillStyle=color;ctx.fillText(t,p[0],p[1])}
}
function resize(){const rect=canvas.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw()}
function animate(now:number){const t=Math.min(1,(now-started)/660),e=t*t*(3-2*t);current={row:start.row+(target.row-start.row)*e,col:start.col+(target.col-start.col)*e,angle:start.angle+(target.angle-start.angle)*e,fade:start.fade+(target.fade-start.fade)*e};draw();if(t<1)raf=requestAnimationFrame(animate);else raf=0}
const timeline=$('timeline')
steps.forEach((s,i)=>{const b=document.createElement('button');b.textContent=String(i+1);b.setAttribute('aria-label',s.short+' '+s.expr);b.title=s.short;b.onclick=()=>setStep(i,false,true);timeline.append(b)})
function showLevel(){const active=step<2?0:step<4?1:2;const path=$('levelpath');path.replaceChildren();['选行','选列','访问数据'].forEach((name,i)=>{if(i){const arrow=document.createElement('span');arrow.textContent='* →';arrow.style.color='#61718a';path.append(arrow)}const chip=document.createElement('span');chip.textContent=name;chip.className='level-chip'+(i===active?' active level-'+i:'');if(i===active)chip.setAttribute('aria-current','step');path.append(chip)})}
function renderExpression(){
 type Token={text:string;stage?:number}
 const B:Token={text:'b',stage:0}, R:Token={text:'+'+chosenRow,stage:1}, C:Token={text:'+'+chosenCol,stage:3}
 const row:Token[]=[B,R], column:Token[]=[{text:'*',stage:2},{text:'('},...row,{text:')'}]
 const all:Token[][]=[[B],row,column,[...column,C],[{text:'*',stage:4},{text:'('},...column,C,{text:')'}]]
 const el=$('expr');el.replaceChildren()
 for(const token of all[step]){
  if(token.stage===undefined){const span=document.createElement('span');span.textContent=token.text;el.append(span);continue}
  const stage=token.stage,button=document.createElement('button');button.type='button';button.textContent=token.text
  button.className='code-token'+(stage===step?' new':'')
  button.setAttribute('aria-label',token.text+'：'+steps[stage].short+'，点击重播')
  button.onclick=()=>setStep(stage,false,true)
  el.append(button)
 }
 el.setAttribute('aria-label','当前表达式 '+steps[step].expr+'，点击符号查看对应动作')
}
function stateFor(n:number){const s=steps[n];return {row:s.row,col:s.col,angle:s.angle,fade:n===4?0:1}}
function setStep(n:number,instant=false,replay=false){
 step=Math.max(0,Math.min(4,n));showLevel();const s=steps[step];showPicker()
 $('stepcount').textContent=(step+1)+' / 5';renderExpression();$('codecaption').textContent=s.caption;$('compareopen').classList.toggle('recommended',step===2)
 $('heading').textContent=s.title;$('explain').textContent=s.desc;$('address').textContent=s.addr
 $('addresslabel').textContent=step===4?'读取的值':'示例地址';$('stride').textContent=s.stride;$('type').textContent=s.type;$('compare').textContent=s.note
 $('modelhint').textContent=free?(step<2?'点任意一行选行 · 拖动旋转':step<4?'点当前行的格子选列 · 拖动旋转':'已读取数据 · 可重新实验'):'拖动旋转 · 点击代码重播'
 $('slide').scrollTop=0;$<HTMLButtonElement>('back').disabled=step===0
 $('next').textContent=free?['确认第'+chosenRow+'行','* 降级进入列','确认第'+chosenCol+'列','* 进入格子','↻ 重新实验'][step]:['+'+chosenRow+' 选第'+chosenRow+'行','* 降级进入列','+'+chosenCol+' 选第'+chosenCol+'列','* 进入格子','进入下一关'][step]
 Array.from(timeline.children).forEach((b,i)=>{b.classList.toggle('selected',i===step);b.setAttribute('aria-current',i===step?'step':'false');b.setAttribute('aria-label',steps[i].short+' '+steps[i].expr)})
 target=stateFor(step)
 if(raf)cancelAnimationFrame(raf)
 if(instant||matchMedia('(prefers-reduced-motion: reduce)').matches){raf=0;current={...target};draw()}else{if(replay)current=stateFor(Math.max(0,step-1));start={...current};started=performance.now();raf=requestAnimationFrame(animate)}
}
$('back').onclick=()=>setStep(step-1);$('next').onclick=()=>{if(step===4&&!free){openExtra('double');return}setStep(step===4?0:step+1)}
$('mode').onclick=()=>{free=!free;chosenRow=free?0:1;chosenCol=free?0:2;steps=buildSteps(chosenRow,chosenCol);$('modelabel').textContent=free?'返回引导':'自由实验';app.classList.toggle('free-mode',free);$('mode').setAttribute('aria-pressed',String(free));setStep(0,true)}
// Intersect the orthographic viewing ray with each cell's 3D bounds.
function pickCell(clientX:number,clientY:number):{row:number;col:number}|null{
 if(scale<=0)return null
 const rect=canvas.getBoundingClientRect()
 const origin=plus(center,plus(mul(right,(clientX-rect.left-w*.5)/scale),mul(up,(h*.52-(clientY-rect.top))/scale)))
 let best=-Infinity,hit:{row:number;col:number}|null=null
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const lo:V=[j-.45,i-.45,0],hi:V=[j+.45,i+.45,.38]
  let near=-Infinity,far=Infinity,valid=true
  for(let axis=0;axis<3;axis++){
   const dir=eye[axis],p=origin[axis]
   if(Math.abs(dir)<1e-8){if(p<lo[axis]||p>hi[axis]){valid=false;break}}
   else{const a=(lo[axis]-p)/dir,b=(hi[axis]-p)/dir;near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));if(near>far){valid=false;break}}
  }
  if(valid&&far>best){best=far;hit={row:i,col:j}}
 }
 return hit
}
function chooseIndex(index:number){
 if(!free||step===4)return
 if(step<2){chosenRow=index;chosenCol=0;steps=buildSteps(chosenRow,chosenCol);setStep(1)}
 else{chosenCol=index;steps=buildSteps(chosenRow,chosenCol);setStep(3)}
}
function showPicker(){
 const bar=$('pickbar');bar.hidden=!free||step===4;bar.replaceChildren();if(bar.hidden)return
 const rows=step<2,caption=document.createElement('span');caption.textContent=rows?'选行':'选列';bar.append(caption)
 for(let i=0;i<(rows?3:4);i++){
  const b=document.createElement('button');b.type='button';b.textContent=String(i);const selected=(rows?steps[step].row:steps[step].col)===i;b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-label',(rows?'选择行 ':'选择列 ')+i);b.onclick=e=>{chooseIndex(i);if(e.detail===0)bar.querySelectorAll<HTMLButtonElement>('button')[i]?.focus()};bar.append(b)
 }
}
function selectCell(x:number,y:number){
 if(!free||step===4)return
 const cell=pickCell(x,y);if(!cell)return
 if(step<2)chooseIndex(cell.row)
 else if(cell.row===chosenRow)chooseIndex(cell.col)
 else $('modelhint').textContent='只能选当前行的列；返回上一级可换行'
}
function view(name:string){if(name==='top'){yaw=0;pitch=Math.PI/2-.002}else if(name==='side'){yaw=0;pitch=.035}else{yaw=.22;pitch=.72}document.querySelectorAll<HTMLElement>('[data-view]').forEach(b=>{b.classList.toggle('selected',b.dataset.view===name);b.setAttribute('aria-pressed',String(b.dataset.view===name))});draw()}
document.querySelectorAll<HTMLElement>('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view||'iso'))
const changeZoom=(factor:number)=>{zoom=Math.max(.65,Math.min(1.9,zoom*factor));draw()}
$('zoomin').onclick=()=>changeZoom(1.15);$('zoomout').onclick=()=>changeZoom(1/1.15);$('resetcam').onclick=()=>{zoom=1;view('iso')}
const touches=new Map<number,{x:number;y:number}>()
let tap:{id:number;x:number;y:number}|null=null
const distance=()=>{const p=Array.from(touches.values());return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});tap=touches.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY}:null})
canvas.addEventListener('pointermove',e=>{const p=touches.get(e.pointerId);if(!p)return;const before=distance();touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(tap&&touches.size===1){if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=7)return;tap=null}if(touches.size===1){yaw-=(e.clientX-p.x)*.0075;pitch=Math.max(.025,Math.min(Math.PI/2-.002,pitch+(e.clientY-p.y)*.0075));document.querySelectorAll('[data-view]').forEach(b=>b.classList.remove('selected'));draw()}else if(before>1&&touches.size===2){changeZoom(distance()/before)}})
function release(e:PointerEvent){touches.delete(e.pointerId);if(tap?.id===e.pointerId)tap=null}
canvas.addEventListener('pointerup',e=>{if(tap?.id===e.pointerId&&touches.size===1&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=7)selectCell(e.clientX,e.clientY);release(e)});canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release)
canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.001))},{passive:false})

$('help').onclick=()=>details.showModal()
$('closehelp').onclick=()=>details.close()

const compareBox=$<HTMLDialogElement>('comparebox'),quizBox=$<HTMLDialogElement>('quizbox')
const basicBox=$<HTMLDialogElement>('basicbox'),extraBox=$<HTMLDialogElement>('extrabox'),electronicsBox=$<HTMLDialogElement>('electronicsbox')
function showHome(){if(basicBox.open)basicBox.close();if(extraBox.open)extraBox.close();if(electronicsBox.open)electronicsBox.close();app.classList.add('home-mode');$('home').hidden=false;resize()}
function openArray(){if(basicBox.open)basicBox.close();if(extraBox.open)extraBox.close();if(electronicsBox.open)electronicsBox.close();app.classList.remove('home-mode');$('home').hidden=true;resize()}
function openBasic(){showHome();basicStep=0;renderBasic();basicBox.showModal()}
$('libraryopen').onclick=showHome
$('homebasic').onclick=openBasic
$('homearray').onclick=openArray
$('basicclose').onclick=showHome
$('basicback').onclick=showHome
$('basictoarray').onclick=()=>openExtra('linear')
$('homelinear').onclick=()=>openExtra('linear')
$('homedouble').onclick=()=>openExtra('double')
$('homeelectronics').onclick=openElectronics

let electronicsIndex=-1,electronicsScore=0,electronicsAnswered=false
const electronicsResults:boolean[]=[]
function renderElectronicsDots(){
 const dots=$('electronicsdots');dots.replaceChildren()
 electronicsQuestions.forEach((_,i)=>{
  const dot=document.createElement('span')
  dot.className=i<electronicsResults.length?(electronicsResults[i]?'done':'missed'):i===electronicsIndex?'active':''
  dot.setAttribute('aria-label','第 '+(i+1)+' 题'+(i<electronicsResults.length?(electronicsResults[i]?'答对':'答错'):''))
  dots.append(dot)
 })
}
function openElectronics(){
 showHome();electronicsIndex=-1;electronicsScore=0;electronicsAnswered=false;electronicsResults.length=0
 $('electronicsprogress').textContent='电子直觉小测'
 $('electronicscount').textContent='6 道题 · 约 2 分钟'
 $('electronicstitle').textContent='先凭直觉选，再看解释'
 const body=$('electronicsbody');body.replaceChildren()
 const intro=document.createElement('div');intro.className='electronics-intro'
 intro.innerHTML='<p>并联、时间常数、LED、电池、分贝、元器件认图——每题答完立刻讲解。</p><p>答错也没关系，错题才是实验室里最有用的样本。</p>'
 body.append(intro)
 const feedback=$('electronicsfeedback');feedback.textContent='';feedback.className='quizfeedback'
 $('electronicsnext').textContent='开始小测';$('electronicsnext').removeAttribute('disabled')
 renderElectronicsDots();electronicsBox.showModal()
}
function renderElectronicsQuestion(){
 const q=electronicsQuestions[electronicsIndex];electronicsAnswered=false
 $('electronicsprogress').textContent='电子直觉小测 · '+q.tag
 $('electronicscount').textContent=(electronicsIndex+1)+' / '+electronicsQuestions.length
 $('electronicstitle').textContent=q.text
 const body=$('electronicsbody');body.replaceChildren()
 const sketch=document.createElement('div');sketch.className='electronics-sketch';sketch.innerHTML=q.sketch;body.append(sketch)
 const options=document.createElement('div');options.className='electronics-options'
 q.options.forEach((option,i)=>{
  const button=document.createElement('button');button.type='button';button.className='quizoption electronics-option'
  const letter=document.createElement('span');letter.className='electronics-letter';letter.textContent='ABC'[i]
  const label=document.createElement('span');label.textContent=option
  const mark=document.createElement('span');mark.className='electronics-mark';mark.setAttribute('aria-hidden','true')
  button.append(letter,label,mark)
  button.onclick=()=>answerElectronics(i)
  options.append(button)
 })
 body.append(options)
 const feedback=$('electronicsfeedback');feedback.textContent='';feedback.className='quizfeedback'
 const next=$('electronicsnext');next.textContent=electronicsIndex===electronicsQuestions.length-1?'看结果':'下一题';next.setAttribute('disabled','')
 renderElectronicsDots()
}
function answerElectronics(picked:number){
 if(electronicsAnswered||electronicsIndex<0)return
 electronicsAnswered=true
 const q=electronicsQuestions[electronicsIndex],correct=picked===q.answer
 if(correct)electronicsScore++
 electronicsResults[electronicsIndex]=correct
 const buttons=Array.from($('electronicsbody').querySelectorAll<HTMLButtonElement>('.electronics-option'))
 buttons.forEach((button,i)=>{
  button.disabled=true
  const mark=button.querySelector('.electronics-mark')
  if(i===q.answer){button.classList.add('correct');if(mark)mark.textContent='✓'}
  else if(i===picked){button.classList.add('incorrect');if(mark)mark.textContent='✗'}
  else button.classList.add('dim')
 })
 const feedback=$('electronicsfeedback')
 feedback.textContent=(correct?'对了，就是它。':'差一点，正确答案是「'+q.options[q.answer]+'」。')+q.explain
 feedback.className='quizfeedback '+(correct?'success':'retry')
 $('electronicsnext').removeAttribute('disabled')
 renderElectronicsDots()
}
function renderElectronicsResult(){
 const result=electronicsResult(electronicsScore)
 $('electronicsprogress').textContent='电子直觉小测 · 完成'
 $('electronicscount').textContent=electronicsScore+' / '+electronicsQuestions.length
 $('electronicstitle').textContent=result.title
 const body=$('electronicsbody');body.replaceChildren()
 const score=document.createElement('div');score.className='quizscore';score.textContent=electronicsScore+' / '+electronicsQuestions.length;body.append(score)
 const dots=document.createElement('div');dots.className='electronics-result-dots';dots.setAttribute('aria-label','每道题的答题情况')
 electronicsResults.forEach((ok,i)=>{
  const dot=document.createElement('span');dot.className=ok?'ok':'no';dot.textContent=ok?'✓':'✗';dot.setAttribute('aria-label','第 '+(i+1)+' 题'+(ok?'答对':'答错'));dots.append(dot)
 })
 body.append(dots)
 const feedback=$('electronicsfeedback');feedback.textContent=result.comment;feedback.className='quizfeedback success'
 $('electronicsnext').textContent='再来一遍';$('electronicsnext').removeAttribute('disabled')
 renderElectronicsDots()
}
$('electronicsclose').onclick=showHome
$('electronicsback').onclick=showHome
$('electronicsnext').onclick=()=>{
 if(electronicsIndex<0){electronicsIndex=0;renderElectronicsQuestion();return}
 if(electronicsIndex===electronicsQuestions.length){electronicsIndex=0;electronicsScore=0;electronicsResults.length=0;renderElectronicsQuestion();return}
 if(!electronicsAnswered)return
 electronicsIndex++
 if(electronicsIndex===electronicsQuestions.length)renderElectronicsResult()
 else renderElectronicsQuestion()
}
electronicsBox.addEventListener('keydown',e=>{
 if(electronicsIndex<0||electronicsIndex>=electronicsQuestions.length||electronicsAnswered)return
 const map:Record<string,number>={'1':0,'2':1,'3':2,a:0,b:1,c:2,A:0,B:1,C:2}
 if(e.key in map)answerElectronics(map[e.key])
})
let basicStep=0
const basicSteps=[
 {title:'变量是什么？',code:'int a = 5;',focus:'5',result:'a 的值是 5',explain:'先只看一个盒子：变量 a 是存放整数的空间。',next:'查看 a 的地址'},
 {title:'地址是位置，不是值',code:'&a',focus:'&',result:'&a 得到 1000',explain:'& 表示取地址。a 的值仍然是 5，但它所在的位置是 1000。',next:'把地址存进指针'},
 {title:'指针存的是地址',code:'int *p = &a;',focus:'&a',result:'p 存的是 1000',explain:'int *p 声明指针变量，&a 取得地址并存入 p。声明中的 * 不是读取操作。',next:'通过指针读取'},
 {title:'打 *，沿地址找到数据',code:'*p',focus:'*',result:'读取 *p 得到 5',explain:'表达式中的 * 才是解引用：沿着 p 存储的地址找到 a，读取它的值。',next:'通过指针修改'},
 {title:'改变的是目标，不是指针',code:'*p = 9;',focus:'9',result:'a 变成 9，p 仍是 1000',explain:'沿同一个地址找到 a，把 5 改成 9。指针所存的地址没有改变。',next:'进入下一关'}
]
function renderBasic(){
 const lesson=basicSteps[basicStep]
 $('basictitle').textContent=lesson.title;$('basicstepcount').textContent=(basicStep+1)+' / 5'
 const dots=$('basicdots');dots.replaceChildren()
 for(let i=0;i<basicSteps.length;i++){const dot=document.createElement('button');dot.type='button';dot.textContent=String(i+1);dot.className=i===basicStep?'active':i<basicStep?'done':'';dot.setAttribute('aria-label','步骤 '+(i+1)+'：'+basicSteps[i].title);dot.setAttribute('aria-current',i===basicStep?'step':'false');dot.onclick=()=>{basicStep=i;renderBasic()};dots.append(dot)}
 const code=$('basiccode');code.replaceChildren()
 const at=lesson.code.indexOf(lesson.focus),mark=document.createElement('mark');mark.textContent=lesson.focus
 code.append(document.createTextNode(lesson.code.slice(0,at)),mark,document.createTextNode(lesson.code.slice(at+lesson.focus.length)))
 const memory=$('basicmemory');memory.replaceChildren();memory.className='basic-stage stage-'+basicStep
 function cell(name:string,kind:string,value:string,address:string,active:boolean){
  const box=document.createElement('div');box.className='basic-object '+kind+(active?' active':'')
  const label=document.createElement('div');label.className='object-name';label.textContent=name
  const type=document.createElement('small');type.className='object-type';type.textContent=kind==='pointer'?'指针变量':'整数变量'
  const val=document.createElement('strong');val.className='object-value';val.textContent=value
  const cap=document.createElement('span');cap.className='object-caption';cap.textContent=kind==='pointer'?'存储的地址':'存储的值'
  box.append(label,type,val,cap)
  if(address){const addr=document.createElement('small');addr.className='object-address';addr.textContent='自身地址 '+address;box.append(addr)}
  return box
 }
 if(basicStep>=2){
  memory.append(cell('p','pointer','1000','2000',basicStep===2))
  const arrow=document.createElement('div');arrow.className='pointer-link'+(basicStep>=3?' active':'')
  const line=document.createElement('span');line.textContent='→';const label=document.createElement('small');label.textContent=basicStep===2?'指向':basicStep===3?'读取':'写入';arrow.append(line,label);memory.append(arrow)
 }
 memory.append(cell('a','integer',basicStep===4?'9':'5',basicStep>=1?'1000':'',basicStep!==2))
 $('basicresult').textContent=lesson.result;$('basicexplain').textContent=lesson.explain
 $('basicnext').textContent=lesson.next;$<HTMLButtonElement>('basicprev').disabled=basicStep===0
}
$('basicprev').onclick=()=>{basicStep=Math.max(0,basicStep-1);renderBasic()}
$('basicnext').onclick=()=>{if(basicStep===basicSteps.length-1){openExtra('linear');return}basicStep++;renderBasic()}
let extraKind:'linear'|'double'='linear',extraStep=0,linearIndex=2
function openExtra(kind:'linear'|'double'){
 showHome();extraKind=kind;extraStep=0;linearIndex=2;renderExtra();extraBox.showModal()
}
function renderExtra(){
 const lessons=extraKind==='linear'?linearLesson(linearIndex):doubleLesson(),lesson=lessons[extraStep]
 $('extrakicker').textContent=extraKind==='linear'?'关卡 02 / 04 · 一维数组':'关卡 04 / 04 · 二级指针'
 $('extracount').textContent=(extraStep+1)+' / '+lessons.length;$('extratitle').textContent=lesson.title
 const dots=$('extradots');dots.replaceChildren()
 lessons.forEach((item,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.className=i===extraStep?'active':i<extraStep?'done':'';b.setAttribute('aria-label','步骤 '+(i+1)+'：'+item.title);b.setAttribute('aria-current',i===extraStep?'step':'false');b.onclick=()=>{extraStep=i;renderExtra()};dots.append(b)})
 const code=$('extracode');code.replaceChildren();const at=lesson.code.indexOf(lesson.focus),mark=document.createElement('mark');mark.textContent=lesson.focus;code.append(document.createTextNode(lesson.code.slice(0,at)),mark,document.createTextNode(lesson.code.slice(at+lesson.focus.length)))
 const stage=$('extrastage');stage.replaceChildren();stage.className='extra-stage '+extraKind+'-stage'
 if(extraKind==='linear'){
  const lane=document.createElement('div');lane.className='linear-lane'
  const cap=document.createElement('div');cap.className='linear-label';cap.textContent=lesson.whole?'完整数组 a[4]':lesson.read?'访问选中的格子':'指针定位到第 '+lesson.index+' 格';stage.append(cap)
  for(let i=0;i<4;i++){
   const button=document.createElement('button');button.type='button';button.className='linear-cell'+(lesson.whole||lesson.index===i?' selected':'')+(lesson.read&&lesson.index===i?' read':'');const idx=document.createElement('small');idx.textContent='a['+i+']';const val=document.createElement('strong');val.textContent=String((i+1)*10);const addr=document.createElement('small');addr.textContent=String(1000+i*4);button.append(idx,val,addr)
   button.disabled=extraStep!==2&&extraStep!==3
   if(!button.disabled){button.setAttribute('aria-label','选择第 '+i+' 格');button.setAttribute('aria-pressed',String(lesson.index===i));button.onclick=()=>{linearIndex=i;renderExtra()}}
   lane.append(button)
  }
  stage.append(lane)
  const note=document.createElement('small');note.className='stage-note';note.textContent=extraStep===2||extraStep===3?'点击格子，改变偏移量':'每格下方的数字是示例地址';stage.append(note)
 }else{
  const chain=document.createElement('div');chain.className='double-chain'
  lesson.cells.forEach((item,i)=>{
   const obj=document.createElement('div');obj.className='chain-cell'+(item.active?' selected':'')
   const name=document.createElement('b');name.textContent=item.name;const type=document.createElement('small');type.textContent=item.type;const value=document.createElement('strong');value.textContent=item.value;const cap=document.createElement('small');cap.textContent=item.type==='int'?'值':'存储地址';const addr=document.createElement('small');addr.className='chain-address';addr.textContent='自身 '+item.address;obj.append(name,type,value,cap,addr);chain.append(obj)
   if(i<lesson.cells.length-1){const link=document.createElement('span');link.className='chain-link';link.textContent='→';const label=document.createElement('small');label.textContent=item.arrow||'指向';link.append(label);chain.append(link)}
  });stage.append(chain)
  const note=document.createElement('small');note.className='stage-note';note.textContent='蓝色高亮：当前操作的对象';stage.append(note)
 }
 $('extraresult').textContent=lesson.result;$('extraexplain').textContent=lesson.explain
 $('extranext').textContent=extraKind==='linear'&&extraStep===lessons.length-1?'进入二维数组':lesson.next;$<HTMLButtonElement>('extraprev').disabled=extraStep===0
}
$('extraclose').onclick=showHome;$('extraback').onclick=showHome
$('extraprev').onclick=()=>{extraStep=Math.max(0,extraStep-1);renderExtra()}
$('extranext').onclick=()=>{const last=(extraKind==='linear'?linearLesson(linearIndex):doubleLesson()).length-1;if(extraStep<last){extraStep++;renderExtra()}else if(extraKind==='linear')openArray();else showHome()}
let compareMoved=false,compareRow=0
function drawComparison(){
 const c=comparison(compareRow),host=$('comparepair');host.replaceChildren()
 for(const kind of ['row','cell'] as const){
  const isRow=kind==='row',end=isRow?c.rowNext:c.elementNext
  const item=document.createElement('div');item.className='comparelane '+kind
  const title=document.createElement('b');title.textContent=isRow?'横笔 · 行指针':'立笔 · 元素指针';item.append(title)
  const cells=document.createElement('div');cells.className='memorystrip'
  // Show the selected row plus the next row (or one-past sentinel).
  for(let i=0;i<8;i++){
   const absolute=compareRow*4+i
   if(absolute>12)break
   const chip=document.createElement('span');chip.textContent=absolute===12?'尾后':String(absolute+1)
   if(absolute===12)chip.className='sentinel'
   if(isRow?(compareMoved?i>=4&&i<8:i<4):(i===(compareMoved?1:0)))chip.classList.add('on')
   cells.append(chip)
  }
  const addr=document.createElement('strong');addr.textContent=String(c.address)+(compareMoved?' → '+end:'')
  const hint=document.createElement('small');hint.textContent=compareMoved?(isRow?'跨 16 B'+(c.rowOnePast?' · 尾后地址，不可解引用':' · 下一行'):'跨 4 B · 下一列'):'相同起点 · '+(isRow?'整行是一个单位':'单个整数是一个单位')
  item.append(cells,addr,hint);host.append(item)
 }
 $('comparemove').textContent=compareMoved?'恢复原位':'同时执行 +1'
}
$('compareopen').onclick=()=>{compareRow=steps[step].row;compareMoved=false;drawComparison();compareBox.showModal()}
$('compareclose').onclick=()=>compareBox.close()
$('comparemove').onclick=()=>{compareMoved=!compareMoved;drawComparison()}
let quiz=questions(1,2),quizIndex=0,quizScore=0,quizAnswered=false,quizDone=false,quizAttempt=0
function drawQuiz(){
 const host=$('quizbody'),feedback=$('quizfeedback'),next=$('quiznext');host.replaceChildren();feedback.textContent='';feedback.className='quizfeedback';quizAnswered=false
 next.removeAttribute('disabled')
 if(quizIndex===quiz.length){
  quizDone=true;$('quizprogress').textContent='理解验收 · 完成';$('quiztitle').textContent=quizScore===quiz.length?'理解通过！':'还有 '+(quiz.length-quizScore)+' 个知识点需要巩固'
  const score=document.createElement('div');score.className='quizscore';score.textContent=quizScore+' / '+quiz.length;host.append(score)
  feedback.textContent=quizScore===quiz.length?'你已能区分地址、选择层级、取值和数组类型。试试换一组行列。':'回到对应步骤重新操作，再换一组行列验证理解。'
  next.textContent='换一组再试';return
 }
 quizDone=false;const q=quiz[quizIndex];$('quizprogress').textContent='理解验收 · '+(quizIndex+1)+' / '+quiz.length;$('quiztitle').textContent=q.prompt
 next.textContent=quizIndex===quiz.length-1?'查看结果':'下一题';next.setAttribute('disabled','')
 const order=q.options.map((_,i)=>i);const shift=(quizIndex+quizAttempt)%order.length;order.push(...order.splice(0,shift))
 for(const i of order){
  const button=document.createElement('button');button.type='button';button.className='quizoption';button.textContent=q.options[i]
  button.onclick=()=>{if(quizAnswered)return;quizAnswered=true;const correct=i===q.answer;if(correct)quizScore++
   Array.from(host.querySelectorAll<HTMLButtonElement>('button')).forEach(b=>{b.disabled=true;if(b.textContent===q.options[q.answer])b.classList.add('correct')})
   if(!correct)button.classList.add('incorrect');feedback.textContent=(correct?'正确。':'再想想。')+q.explanation;feedback.className='quizfeedback '+(correct?'success':'retry');next.removeAttribute('disabled')
  }
  host.append(button)
 }
}
function startQuiz(change=false){if(change)quizAttempt++;const row=(chosenRow+quizAttempt)%3,col=(chosenCol+quizAttempt)%4;quiz=questions(row,col);quizIndex=0;quizScore=0;drawQuiz()}
$('quizopen').onclick=()=>{startQuiz();quizBox.showModal()}
$('quizclose').onclick=()=>quizBox.close()
$('quiznext').onclick=()=>{if(quizDone){startQuiz(true);return}if(quizAnswered){quizIndex++;drawQuiz()}}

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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&app.classList.contains('expanded')&&!document.querySelector('dialog[open]')){app.classList.remove('expanded');$('full').textContent='⛶ 全屏';resize()}else if(!details.open&&!compareBox.open&&!quizBox.open&&!app.classList.contains('home-mode')&&!basicBox.open&&!extraBox.open&&!electronicsBox.open&&e.key==='ArrowLeft'){setStep(step-1)}else if(!details.open&&!compareBox.open&&!quizBox.open&&!app.classList.contains('home-mode')&&!basicBox.open&&!extraBox.open&&!electronicsBox.open&&e.key==='ArrowRight'){setStep(step+1)}})
$('version').textContent='build '+__COMMIT__.slice(0,7);$('homeversion').textContent='build '+__COMMIT__.slice(0,7)
new ResizeObserver(resize).observe(canvas)
setStep(0,true);showHome()
