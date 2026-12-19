(function(){
var doc=document, root=doc.documentElement;
var sections=doc.querySelectorAll('.block'), navLinks=doc.querySelectorAll('.nav ul a'), navList=doc.querySelector('.nav ul');
/* scroll reveal + current nav link */
if('IntersectionObserver' in window){
 var items=doc.querySelectorAll('.block .kicker,.block .section-head,.block .prose,.block .card,.block .note,.block .pub-stats,.block .filters,.block .year,.block .pub,.block .cv-sub,.block .timeline li');
 var left=items.length;
 function show(el,delay){
  if(el.classList.contains('in')) return;
  el.style.transitionDelay=delay+'ms';
  el.classList.add('in'); left--;
  setTimeout(function(){ el.style.transitionDelay=''; },delay+900);
 }
 var reveal=new IntersectionObserver(function(entries){
  var n=0;
  entries.forEach(function(e){ if(e.isIntersecting){ show(e.target,Math.min(n++,5)*80); reveal.unobserve(e.target); } });
 },{rootMargin:'0px 0px -12% 0px'});
 Array.prototype.forEach.call(items,function(el){ el.classList.add('rv'); reveal.observe(el); });
 /* nothing may stay hidden at the very bottom of the page */
 var foot=doc.querySelector('footer');
 if(foot) new IntersectionObserver(function(entries){
  if(!entries[entries.length-1].isIntersecting||!left) return;
  var vh=window.innerHeight, n=0;
  Array.prototype.forEach.call(items,function(el){ if(!el.classList.contains('in')&&el.getBoundingClientRect().top<vh) show(el,Math.min(n++,5)*80); });
 }).observe(foot);
 var spy=new IntersectionObserver(function(entries){
  entries.forEach(function(e){
   if(!e.isIntersecting) return;
   Array.prototype.forEach.call(navLinks,function(a){
    var on=a.hash==='#'+e.target.id;
    a.classList.toggle('current',on);
    if(on&&navList&&navList.scrollWidth>navList.clientWidth) navList.scrollLeft=Math.max(0,a.offsetLeft-navList.offsetLeft-16);
   });
  });
 },{rootMargin:'-10% 0px -35% 0px'});
 Array.prototype.forEach.call(sections,function(s){ spy.observe(s); });
 var heroEl=doc.querySelector('.hero'); if(heroEl) spy.observe(heroEl);
}else{ root.className=root.className.replace(/\bjs\b/,''); }

/* hero particle flow */
var canvas=doc.getElementById('flow'), button=doc.getElementById('motion'), hero=doc.querySelector('.hero');
var ctx=canvas&&canvas.getContext?canvas.getContext('2d'):null;
if(!ctx||!window.requestAnimationFrame){ if(button) button.hidden=true; return; }
var mq=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var paused=mq.matches, visible=true, phase=0, frame=0, last=0, target=0, shift=0;
var w=0, h=0, quality=1, slow=0;
var COLORS=['#60eed1','#91cefc','#ffd39a'], TAU=Math.PI*2;
function draw(now){
 frame=0;
 if(!w||!h) return;
 var dt=Math.min(50,Math.max(0,now-last)); last=now;
 if(!paused){
  phase+=dt*.00048;
  /* drop particle density if the device cannot keep up */
  if(dt>26){ if(++slow>20&&quality>.5){ quality=Math.max(.5,quality-.15); slow=0; } } else if(slow>0) slow--;
 }
 shift+=(target-shift)*.055;
 ctx.clearRect(0,0,w,h);
 ctx.globalCompositeOperation='lighter';
 var scale=Math.min(w,h), size=Math.min(1,scale/380+.35);
 var count=Math.max(60,Math.round((w<520?110:155)*quality)), step=155/count;
 for(var strand=0;strand<3;strand++){
  ctx.fillStyle=COLORS[strand];
  var rows=strand===2?9:27;
  for(var row=0;row<rows;row++){
   var u=row/rows;
   ctx.globalAlpha=.25+.55*Math.pow(Math.cos(u*4+phase),4);
   ctx.beginPath();
   for(var j=0;j<count;j++){
    var x=((j*step+phase*9+row*.31)%155)/155;
    var angle=x*5.8+phase+strand*2.35+u*1.24;
    var y=h*(.69-.42*x)+scale*(.21*Math.sin(angle)+.085*Math.sin(x*9-phase+u*2)+shift*Math.sin(Math.PI*x));
    var radius=(.55+.72*(1+Math.cos(angle)))*size;
    var px=w*x;
    ctx.moveTo(px+radius,y);
    ctx.arc(px,y,radius,0,TAU);
   }
   ctx.fill();
  }
 }
 ctx.globalAlpha=1;
 if(visible&&!paused) frame=requestAnimationFrame(draw);
}
function refresh(){
 if(frame) cancelAnimationFrame(frame);
 frame=0;
 button.textContent=paused?'\u25B7\u3000Play motion':'\u2161\u3000Pause motion';
 button.setAttribute('aria-pressed',paused?'true':'false');
 last=performance.now();
 draw(last);
}
function resize(){
 var cw=canvas.clientWidth, ch=canvas.clientHeight;
 if(!cw||!ch) return;
 var ratio=Math.min(window.devicePixelRatio||1,2);
 while(ratio>1&&cw*ch*ratio*ratio>2600000) ratio-=.25;
 var pw=Math.round(cw*ratio), ph=Math.round(ch*ratio);
 if(pw===canvas.width&&ph===canvas.height&&cw===w&&ch===h) return;
 w=cw; h=ch; canvas.width=pw; canvas.height=ph;
 ctx.setTransform(ratio,0,0,ratio,0,0);
 refresh();
}
if('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
else window.addEventListener('resize',resize);
window.addEventListener('orientationchange',resize);
resize();
function wake(){ if(!frame&&visible&&!paused) frame=requestAnimationFrame(draw); }
function move(e){
 if(!h) return;
 var r=canvas.getBoundingClientRect();
 var v=((e.clientY-r.top)/r.height-.5)*.45;
 target=Math.max(-.3,Math.min(.3,v));
 wake();
}
function rest(){ target=0; wake(); }
var area=hero||canvas, pointer='onpointermove' in window;
area.addEventListener(pointer?'pointermove':'mousemove',move,{passive:true});
area.addEventListener(pointer?'pointerleave':'mouseleave',rest);
if(pointer){ area.addEventListener('pointercancel',rest); area.addEventListener('pointerup',function(e){ if(e.pointerType==='touch') rest(); }); }
button.addEventListener('click',function(){ paused=!paused; refresh(); });
function motionPref(e){ paused=e.matches; refresh(); }
if(mq.addEventListener) mq.addEventListener('change',motionPref); else if(mq.addListener) mq.addListener(motionPref);
if('IntersectionObserver' in window) new IntersectionObserver(function(entries){ visible=entries[entries.length-1].isIntersecting; refresh(); }).observe(canvas);
doc.addEventListener('visibilitychange',function(){ if(!doc.hidden) refresh(); });
})();
