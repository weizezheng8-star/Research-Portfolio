(() => {
  const player=document.querySelector('#svp-player');
  const select=selector=>document.querySelector(selector);
  const click=selector=>select(selector)?.click();
  const choose=(id,value)=>{
    const input=byId(id);
    input.value=value;
    input.dispatchEvent(new Event('change'));
  };
  const hero=byId('hero-dots');
  const heroPoints=Array.from({length:728},(_,i)=>{
    const angle=i*Math.PI*(3-Math.sqrt(5));
    const radius=148*Math.sqrt(i/727);
    const mark=svg('circle',{r:2.4,'data-count-id':i,fill:'#2867D6'});
    hero.append(mark);
    return {mark,x:radius*Math.cos(angle),y:radius*Math.sin(angle)};
  });
  const clamp01=n=>Math.min(1,Math.max(0,n));
  function drawHero(time) {
    const fraction=clamp01((time-.8)/2.7);
    const scale=.18+.82*fraction;
    for(const [i,{mark,x,y}] of heroPoints.entries()){
      mark.setAttribute('cx',200+x*scale);
      mark.setAttribute('cy',165+y*scale);
      mark.setAttribute('opacity',clamp01((time-.75-i/728*.65)/.38));
      mark.setAttribute('fill',time>=3.5&&i>=660?'#b9c4d3':'#2867D6');
    }
    byId('hero-caption').textContent=time>=3.5?'660 valid returns · 90.7% reported return rate':'728 questionnaires distributed';
  }
  function drawRoutes(time) {
    lines.forEach((group,i)=>{
      const line=group.firstElementChild;
      const start=[7,3,3.65,4.3,4.95,5.6,6.25,8][i];
      const fraction=clamp01((time-start)/.9);
      const length=line.getTotalLength();
      group.style.visibility=fraction===0?'hidden':'visible';
      group.querySelector('text').style.visibility=fraction===1?'visible':'hidden';
      line.style.strokeDasharray=fraction===1?'':length;
      line.style.strokeDashoffset=fraction===1?'':length*(1-fraction);
      line.style.markerEnd=fraction===1?'':'none';
    });
    network.querySelectorAll('.svp-node').forEach((node,i)=>node.style.visibility=time>=i*.36?'visible':'hidden');
  }
  const stage=(at,run)=>({at,run});
  const layoutAt=mode=>()=>landscape(mode);
  const fitAt=i=>()=>choose('fit',i);
  const modelAt=i=>()=>modelMode(i);
  const quiz=select('#svp-encoding');
  const input=(name,value)=>{
    const element=quiz.elements[name];
    element.value=value;
    element.dispatchEvent(new Event('input',{bubbles:true}));
  };
  const timelines=[
    ['research-overview','Research overview',5,[],drawHero],
    ['landscape','Data Landscape',14,[stage(0,layoutAt('issued')),stage(3,layoutAt('returned')),stage(7,layoutAt('cluster')),stage(11,layoutAt('proportion'))]],
    ['atlas','Statistical Atlas',16,[stage(0,()=>choose('var',7)),stage(4,()=>choose('var',6)),stage(8,()=>choose('var',1)),stage(10,()=>{select('#atlas>details').open=true;})]],
    ['fit','CFA and SEM fit',9,[stage(0,fitAt(0)),stage(3,fitAt(2)),stage(6,fitAt(7))]],
    ['trust','Structural Model',20,[stage(0,modelAt(0)),stage(10,modelAt(1)),stage(17,modelAt(2)),stage(18,modelAt(3)),stage(19,modelAt(0))],drawRoutes],
    ['processing','Questionnaire and transformation',18,[stage(0,()=>choose('block',0)),stage(2,()=>choose('block',1)),stage(4,()=>choose('block',2)),stage(6,()=>choose('block',3)),stage(8,()=>{quiz.closest('details').open=true;quiz.reset();quiz.dispatchEvent(new Event('input'));}),stage(10,()=>{quiz.querySelector('[value=social]').checked=true;quiz.dispatchEvent(new Event('input'));}),stage(12,()=>{quiz.querySelector('[value=no]').checked=true;quiz.dispatchEvent(new Event('input'));}),stage(14,()=>input('a','5'))]],
    ['descriptive','Survey patterns',14,[stage(0,()=>choose('topic',4)),stage(3,()=>choose('topic',8)),stage(6,()=>choose('topic',12)),stage(9,()=>{select('#svp-function-needs').open=true;}),stage(12,()=>{choose('topic',13);if(rankedDefault())click('#svp-rank');})]],
    ['voices','Reported sentiment',5,[],time=>select('.svp-sentiment').style.clipPath='inset(0 '+(100*(1-clamp01(time/3)))+'% 0 0)'],
    ['computational-analysis','Computational Analysis',12,[stage(0,()=>{calcStep=1;calculation();}),...[2,4,6,8].map(t=>stage(t,()=>click('#svp-calc-next')))]],
    ['design-evolution','Product design',12,[0,1,2,3].map(i=>stage(i*3,()=>click('#design-evolution [data-index="'+i+'"]')))]
  ].map(([id,label,duration,steps,draw])=>({el:document.getElementById(id),label,duration,steps,draw,time:0,index:0,done:false,started:false,state:"READY"}));
  const auto=player.querySelector('[data-player-auto]');
  const scrollMode=player.querySelector('[data-player-scroll]');
  const reduce=player.querySelector('[data-player-reduce]');
  const speed=player.querySelector('[data-player-speed]');
  const status=player.querySelector('[data-player-status]');
  const progress=player.querySelector('[role=progressbar]');
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  reduce.checked=preference.matches;
  let active=null, frame=0, last=0, manual=false;
  let scrubSegment=-1, scrubWidth=0, scrubAnimations=[];
  const inView=new Set();
  drawHero(reduce.checked?5:0);
  function updateProgress() {
    if(!active)return;
    const pct=Math.round(active.time/active.duration*100);
    progress.setAttribute('aria-valuenow',pct);
    progress.setAttribute('aria-valuetext',active.label+' · '+pct+'%');
    progress.firstElementChild.style.width=pct+'%';
    status.textContent=active.state==='EXPLORING'?'Exploring':manual?'Paused':scrollMode.checked?'Scroll':active.done?'Complete':'Playing';
  }
  function sync(timeline,time) {
    timeline.started=true;
    timeline.time=time;
    const count=timeline.steps.filter(step=>step.at<=time).length;
    if(count<timeline.index){
      // Each step writes its own view state. Replay from the beginning on reverse scroll.
      timeline.index=0;
      if(timeline.el.id==='processing'){quiz.reset();quiz.dispatchEvent(new Event('input'));}
      if(timeline.el.id==='descriptive'&&!rankedDefault())click('#svp-rank');
    }
    while(timeline.index<count)timeline.steps[timeline.index++].run();
    timeline.draw?.(time);
    timeline.done=time>=timeline.duration;
    timeline.state=timeline.done?"COMPLETED":"PLAYING";
    timeline.el.dataset.playbackState=timeline.state;
    updateProgress();
  }
  const rankedDefault=()=>byId('rank').getAttribute('aria-pressed')==='true';
  function scrubLandscape(time) {
    const modes=['issued','returned','cluster','proportion'];
    const value=Math.min(3,time/14*3);
    const segment=Math.min(2,Math.floor(value));
    if(segment!==scrubSegment||plotWidth!==scrubWidth){
      scrubAnimations.forEach(animation=>animation.cancel());
      landscape(modes[segment],false);
      const before=dots.map(dot=>({transform:dot.style.transform,fill:dot.style.fill}));
      landscape(modes[segment+1],false);
      scrubAnimations=dots.map((dot,i)=>{
        const animation=dot.animate([before[i],{transform:dot.style.transform,fill:dot.style.fill}],{duration:1000,fill:'both'});
        animation.pause();
        return animation;
      });
      scrubSegment=segment;
      scrubWidth=plotWidth;
    }
    scrubAnimations.forEach(animation=>animation.currentTime=(value-segment)*1000);
  }
  function motion(el,method) {
    el?.getAnimations({subtree:true}).forEach(animation=>animation[method]());
  }
  function request() {
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if(!active||manual||document.hidden||!inView.has(active))return;
    if(!auto.checked&&!scrollMode.checked)return;
    if(reduce.checked){sync(active,active.duration);return;}
    if(scrollMode.checked){
      const r=active.el.getBoundingClientRect();
      const time=clamp01((innerHeight*.72-r.top)/(r.height*.7+innerHeight*.36))*active.duration;
      if(active.el.id==='landscape'){
        active.time=time;
        scrubLandscape(time);
        updateProgress();
      } else sync(active,time);
      return;
    }
    if(active.done)return;
    sync(active,Math.min(active.duration,active.time+(last?Math.min(.1,(now-last)/1000):0)*Number(speed.value)));
    last=now;
    if(!active.done)request();
  }
  function selectChapter() {
    const next=[...inView].sort((a,b)=>{
      const distance=t=>Math.abs(t.el.getBoundingClientRect().top-innerHeight*.22);
      return distance(a)-distance(b);
    })[0];
    if(next&&next!==active){
      if(active&&!active.done){active.state='PAUSED';active.el.dataset.playbackState=active.state;}
      motion(active?.el,'pause');
      active=next;
      last=0;
      if(!manual&&!scrollMode.checked)motion(active.el,'play');
      updateProgress();
    }
    request();
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const timeline=timelines.find(t=>t.el===entry.target);
      if(entry.isIntersecting)inView.add(timeline);
      else {inView.delete(timeline);motion(timeline.el,'pause');}
    }
    selectChapter();
  },{rootMargin:'-12% 0px -38% 0px'});
  timelines.forEach(t=>observer.observe(t.el));
  function pause(exploring=false) {
    manual=true;
    if(active){active.state=exploring?"EXPLORING":"PAUSED";active.el.dataset.playbackState=active.state;}
    // Leave a usable network if the visitor interrupts a partially drawn presentation.
    if(active?.el.id==='trust')drawRoutes(20);
    motion(active?.el,'pause');
    updateProgress();
  }
  function resume(replay=false) {
    if(!active)return;
    if(replay){scrollMode.checked=false;scrubAnimations.forEach(animation=>animation.cancel());scrubSegment=-1;active.index=0;active.time=0;active.done=false;if(active.el.id==='descriptive'&&!rankedDefault())click('#svp-rank');}
    auto.checked=true;
    manual=false;
    active.state=active.done?'COMPLETED':'PLAYING';
    last=0;
    if(!scrollMode.checked)motion(active.el,'play');
    updateProgress();
    request();
  }
  player.addEventListener('click',event=>{
    const action=event.target.closest('[data-player]')?.dataset.player;
    if(action==='pause')pause();
    if(action==='play'||action==='resume')resume();
    if(action==='replay')resume(true);
    if(action==='prev'||action==='next'){
      const i=timelines.indexOf(active)+(action==='prev'?-1:1);
      timelines[i]?.el.scrollIntoView({behavior:reduce.checked?'instant':'smooth'});
    }
  });
  const userInteract=event=>{
    if(!event.isTrusted||player.contains(event.target)||event.target.closest('#svp-pause')||event.key==='Tab'||event.key==='Shift')return;
    if(event.target.closest('.svp button,.svp select,.svp input,.svp summary,.svp-node,.svp-edge-hit,.stroll [data-widget] button,.stroll [data-widget] [role=button]'))pause(true);
  };
  byId('explorer-mode').addEventListener('click',()=>{
    pause(true);
    byId('tour-mode').setAttribute('aria-pressed','false');
    select('#research-explorer').setAttribute('tabindex','-1');
    select('#research-explorer').focus({preventScroll:true});
  });
  byId('tour-mode').addEventListener('click',()=>{
    byId('tour-mode').setAttribute('aria-pressed','true');
    active=timelines[0];
    select('#research-overview').scrollIntoView();
    resume(true);
  });
  if(location.hash==='#research-explorer'){
    manual=true;
    byId('tour-mode').setAttribute('aria-pressed','false');
  }
  document.addEventListener('pointerdown',userInteract,true);
  document.addEventListener('keydown',userInteract,true);
  document.addEventListener('change',userInteract,true);
  auto.onchange=()=>auto.checked?resume():pause();
  scrollMode.onchange=()=>{
    scrubAnimations.forEach(animation=>animation.cancel());
    scrubSegment=-1;
    byId('scroll-story').checked=false;
    if(scrollMode.checked){manual=false;auto.checked=false;}
    else {auto.checked=true;manual=false;last=0;}
    request();
  };
  reduce.onchange=()=>{
    byId('reduce').checked=reduce.checked;
    if(reduce.checked){
      motion(active?.el,'finish');
      if(active&&!manual)sync(active,active.duration);
    }
    request();
  };
  preference.addEventListener('change',()=>{reduce.checked=preference.matches;reduce.onchange();});
  byId('reduce').addEventListener('change',()=>{reduce.checked=byId('reduce').checked;reduce.onchange();});
  byId('pause').addEventListener('click',()=>manual?resume():pause());
  byId('reset').addEventListener('click',()=>{
    scrubAnimations.forEach(animation=>animation.cancel());
    scrubSegment=-1;
    scrollMode.checked=false;
    auto.checked=false;
    reduce.checked=byId('reduce').checked;
    for(const chapter of timelines){
      chapter.index=0;
      chapter.time=0;
      chapter.done=false;
      chapter.started=false;
      chapter.state='READY';
      chapter.el.dataset.playbackState='READY';
    }
    drawHero(5);
    drawRoutes(20);
    pause();
  });
  document.addEventListener('visibilitychange',()=>{
    last=0;
    if(document.hidden)motion(active?.el,'pause');
    else if(!manual){if(!scrollMode.checked)motion(active?.el,'play');request();}
  });
  addEventListener('scroll',selectChapter,{passive:true});
  if(!reduce.checked)select('.svp-intro h1').animate([{transform:'translateY(9px)',opacity:.45},{transform:'translateY(0)',opacity:1}],{duration:800,easing:'ease-out'});
  if(reduce.checked)drawHero(5);
})();
