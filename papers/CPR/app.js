'use strict';
const $ = id => document.getElementById(id);
const all = query => Array.from(document.querySelectorAll(query));
let which=0, frame=1, metric=0;
const taskIds=['pick-place','drawer-close','peg-insert-side','push','reach','door-open','drawer-open','button-press-topdown','window-open','window-close'];
const names=['Pick and place','Close drawer','Peg insertion','Push','Reach','Open door','Open drawer','Button press','Open window','Close window'];
// Each caption describes only the four selected frames in Figure F.2.
const describe=[
 'the fingers straddle the red cylinder. CPR gives this moment more weight than the final placement near the blue target',
 'the drawer is still open. XTD has already risen above its starting value, then falls as the drawer slides shut',
 'the gripper is over the green peg. XTD is highest here among the four frames, before the peg reaches the socket',
 'the gripper lines up behind the cylinder. By the time it reaches the green target, XTD has fallen to less than a quarter of this value',
 'the gripper is moving toward the red target. The cylinder on the table stays in place throughout this reach',
 'the fingers meet the handle. The door has barely moved, but XTD is already higher than in the frame with the door wide open',
 'the fingers line up with the white handle. Five steps later the drawer has started to open and XTD has dropped sharply',
 'the gripper is still beside the red button. XTD falls as the fingers move over it and press it down',
 'the gripper approaches the handle. The largest XTD in these four frames occurs before the window slides open',
 'the fingers reach the handle. Most of the slide happens after the highest XTD shown here'
];
const stages=['Start','High XTD','After peak','Success'];
const taskName=()=>names[which];
const data=()=>window.trajectories[taskIds[which]];
const frameUrl = file => 'assets/frames/' + file;
function renderTask(){
 $('task').value=String(which);
 const frames=data();
 $('frames').innerHTML=frames.map((point,i)=>
  '<button class="frame '+(i===1?'high':'')+'" data-stage="'+i+'" aria-haspopup="dialog" aria-label="Enlarge '+taskName()+' · '+stages[i]+' · step '+point.t+' · XTD '+point.x.toFixed(2)+'">'+
  '<span class="shot"><img src="'+frameUrl(point.file)+'" alt="" width="300" height="300"></span>'+
  '<span class="caption"><strong>Step '+point.t+'</strong><small>XTD '+point.x.toFixed(2)+'</small></span></button>').join('');
 const point=frames[1];
 $('taskNumber').textContent=(which+1)+' of '+taskIds.length;
 $('insight').innerHTML='At <strong>step '+point.t+'</strong>, '+describe[which]+'.';
}
function renderZoom(){
 const point=data()[frame];
 $('zoomTitle').textContent=taskName()+' / '+stages[frame];
 $('zoomImg').src=frameUrl(point.file);
 $('zoomImg').alt=$('zoomTitle').textContent;
 $('frameInfo').textContent=(frame+1)+' / 4 · t = '+point.t+' · XTD '+point.x.toFixed(2);
}
$('task').onchange=e=>{which=Number(e.target.value);renderTask()};
all('[data-dir]').forEach(b=>b.onclick=()=>{which=(which + Number(b.dataset.dir) + taskIds.length) % taskIds.length;renderTask()});
$('frames').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 frame=Number(b.dataset.stage);renderZoom();$('zoom').showModal()
};
function changeFrame(d){frame=(frame+d+4)%4;renderZoom()}
all('[data-frame]').forEach(b=>b.onclick=()=>changeFrame(Number(b.dataset.frame)));
$('zoom').onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changeFrame(e.key==='ArrowLeft'?-1:1)}};
const video=document.querySelector('video');
$('watch').onclick=()=>{$('movie').showModal();video.play().catch(()=>{})};
$('movie').onclose=()=>{video.pause()};
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect();
  if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
 });
});
$('openCurves').onclick = event => {
 event.preventDefault();
 $('curveZoom').showModal();
 $('curveZoom').querySelector('.pan').scrollLeft=0;
};
function renderResult(){
 all('#metrics button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===metric)));
 const rows=window.benchmark.map(r=>[r[0],r[metric*2+1],r[metric*2+2]]).sort((a,b)=>b[1]-a[1]);
 const cpr = rows.find(row => row[0] === 'CPR');
 const other = rows.find(row => row[0] !== 'CPR');
 $('score').textContent=cpr[1].toFixed(1)+'%';
 const point=(cpr[1]-other[1]).toFixed(1);
 $('keyResult').textContent=metric===3?'Mean success on the lowest ten tasks':'CPR leads '+other[0]+' by '+point+' percentage points';
 $('explanation').textContent=[
  'The gains on push and pick-place come alongside high success on easier tasks such as drawer-close.',
  'CPR does well with a hammer and a stick. Other methods do better when the robot has to pull a handle upward.',
  'Each method has its own set of difficult tasks. Soft Modules averages 21.2% on its lowest 20.',
  'The other eight methods average 0.0% on their lowest ten tasks.'
 ][metric];
 $('bars').innerHTML=rows.map(([name,value,sd])=>'<div class="bar'+(name === 'CPR' ? ' is-cpr' : '')+'" role="listitem"><span>'+name+'</span><span class="meter"><i style="width:'+value+'%"></i></span><span>'+value.toFixed(1)+' ± '+sd.toFixed(1)+'%</span></div>').join('');
}
$('metrics').onclick=e=>{const b=e.target.closest('button');if(b){metric=Number(b.dataset.metric);renderResult()}};
$('task').replaceChildren(...names.map((name,i)=>new Option(name,i)));
$('metrics').innerHTML=['MT10','MT50','MT50 · Worst 20','MT50 · Worst 10'].map((s,i)=>'<button data-metric="'+i+'">'+s+'</button>').join('');
renderTask();renderResult();
