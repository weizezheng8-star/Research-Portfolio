function readView(key) {
  try { return sessionStorage.getItem('stroll:'+key); } catch { return null; }
}
function saveView(key,value) {
  try { sessionStorage.setItem('stroll:'+key,value); } catch { /* Storage may be disabled. */ }
}
function restoreSelection(select,render) {
  const saved=readView(select.id);
  if ([...select.options].some(option=>option.value===saved)) select.value=saved;
  select.addEventListener('change',()=>{saveView(select.id,select.value);render();});
  render();
}
const {vars,matrix,paths,clusters} = JSON.parse(document.querySelector('#svp-data').textContent);
const byId = id => document.querySelector('#svp-'+id);
const svgNS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs, label) => {
  const el = document.createElementNS(svgNS, tag);
  for (const [key,val] of Object.entries(attrs)) el.setAttribute(key,val);
  if (label) el.textContent = label;
  return el;
};
const buttons = [...document.querySelectorAll('[data-layout]')];
const colors = ['#2867D6','#173b79','#5e789a','#a0adbd'];
const plot=byId('dots');
const dots = Array.from({length:728}, (_,i) => svg('circle',{r:2.7,'data-dot':i}));
const clusterLabels = clusters.map(()=>svg('text',{}));
plot.append(...dots,...clusterLabels);
let paused = false;
let sampleMode='issued';
let plotWidth=0;
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
byId('reduce').checked = systemMotion.matches;
function landscape(mode, animate=true) {
  sampleMode=mode;
  saveView('sample',mode);
  buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.layout===mode));
  const width=Math.max(300,Math.round(plot.getBoundingClientRect().width));
  const compact=width<560;
  const height=compact?354:344;
  plotWidth=width;
  plot.setAttribute('viewBox',`0 0 ${width} ${height}`);
  const grouped=mode==='cluster'||mode==='proportion';
  const columns=compact?[18,10,12,17]:[22,10,12,16];
  const step=Math.min(8,(width/(compact?2:4)-24)/22);
  const origin=i=>[14+(i%(compact?2:4))*width/(compact?2:4),compact?30+Math.floor(i/2)*157:74];
  const stripColumns=Math.floor((width-28)/7);
  dots.forEach((dot,i)=>{
    const style=getComputedStyle(dot);
    const before={transform:style.transform,fill:style.fill};
    dot.getAnimations().forEach(a=>a.cancel());
    const angle=i*Math.PI*(3-Math.sqrt(5));
    const radius=(Math.min(width,height)/2-17)*Math.sqrt(i/(dots.length-1));
    let x=width/2+radius*Math.cos(angle);
    let y=height/2+radius*Math.sin(angle);
    let fill=mode!=='issued'&&i>=660?'#c3cbd4':'#2867D6';
    if(grouped) {
      let local=i;
      const group=clusters.findIndex(size=>{if(local<size)return true;local-=size;return false;});
      if(group<0) {
        x=14+local%stripColumns*7;
        y=height-22-Math.floor(local/stripColumns)*7;
      } else {
        fill=colors[group];
        const [left,top]=origin(group);
        x=mode==='cluster'?left+local%columns[group]*step:14+i%stripColumns*7;
        y=mode==='cluster'?top+Math.floor(local/columns[group])*step:43+Math.floor(i/stripColumns)*7;
      }
    }
    const transform=`translate(${x}px,${y}px)`;
    dot.style.transform=transform;
    dot.style.fill=fill;
    dot.style.visibility=grouped&&i>=660?'hidden':'visible';
    if(animate&&!paused&&!byId('reduce').checked&&!systemMotion.matches)dot.animate([before,{transform,fill}],{duration:680,easing:'cubic-bezier(.2,.75,.25,1)'});
  });
  clusterLabels.forEach((label,i)=>{
    const [x,y]=origin(i);
    label.setAttribute('x',x);label.setAttribute('y',y-13);
    label.textContent='C'+(i+1)+' · '+clusters[i];
    label.style.display=mode==='cluster'?'':'none';
  });
  byId('count').textContent={
    issued:'728 distributed questionnaires',
    returned:'660 valid returns · 68 remaining · 90.7% return rate',
    proportion:clusters.map((n,i)=>'C'+(i+1)+' · '+(100*n/660).toFixed(2)+'%').join(' / '),
    cluster:clusters.map((n,i)=>'Cluster '+(i+1)+' · '+n).join(' / ')
  }[mode]+(grouped?' · 68 counts outside the valid sample are hidden.':'');
}
buttons.forEach(b=>b.onclick=()=>landscape(b.dataset.layout));
new ResizeObserver(()=>{
  if(Math.round(plot.getBoundingClientRect().width)!==plotWidth)landscape(sampleMode,false);
}).observe(plot);
const cells=[];
const grid=byId('matrix');
for(let i=-1;i<8;i++) {
  for(let j=-1;j<8;j++) {
    if(i<0||j<0) {
      const heading=document.createElement('span');
      heading.textContent=vars[Math.max(i,j)]?.code??'';
      grid.append(heading);
      continue;
    }
    const b=document.createElement('button');
    b.type='button';
    b.textContent=matrix[i][j].toFixed(2);
    b.setAttribute('aria-label', vars[i].name+' / '+vars[j].name+' '+(i===j?'square root AVE ':'correlation ')+matrix[i][j].toFixed(3));
    b.style.setProperty('--strength', Math.abs(matrix[i][j]));
    b.className=i===j?'diagonal':matrix[i][j]<0?'negative':'positive';
    b.onclick=()=>atlas(i,j);
    grid.append(b);
    cells.push({b,i,j});
  }
}
function atlas(i,j=i) {
  const previousRank=new Map([...byId('profile').querySelectorAll('[data-rank]').values()].map(button=>{
    const row=button.parentElement;
    return [button.dataset.rank,{row,top:row.getBoundingClientRect().top}];
  }));
  const oldItems=new Map([...byId("profile").querySelectorAll("[data-loading]")].map(e=>[e.dataset.loading,e.getBoundingClientRect().top]));
  const v=vars[i];
  byId('var').value=i;
  saveView("svp-var",i);
  cells.forEach(({b,i:r,j:c})=>{
    b.classList.toggle('linked',r===i||c===i);
    b.setAttribute('aria-pressed',r===i&&c===j);
  });
  byId('cell').textContent=v.name+(i===j?' · reported √AVE ':' × '+vars[j].name+' · r ')+matrix[i][j].toFixed(3);
  const loads=v.loads.map(([,x])=>x);
  const sq=loads.reduce((s,x)=>s+x*x,0);
  const sum=loads.reduce((s,x)=>s+x,0);
  const cr=sum**2/(sum**2+loads.length-sq);
  const ave=sq/loads.length;
  const ranked=matrix[i].map((r,k)=>({r,k})).filter(({k})=>k!==i).sort((a,b)=>Math.abs(b.r)-Math.abs(a.r));
  byId('profile').innerHTML=`<p class="svp-metrics">α <b>${v.alpha.toFixed(3)}</b><br>CR ${v.cr.toFixed(3)} → <b>${cr.toFixed(3)}</b><br>AVE ${v.ave.toFixed(3)} → <b>${ave.toFixed(3)}</b><br><small>Report → from displayed loadings</small></p><h3>Standardized loadings</h3><ol class="svp-loadings">${v.loads.map(([item,x])=>`<li data-loading="${item}"><span>${item}</span><i style="--lambda:${x}"><em></em></i><b>${x.toFixed(3)}</b></li>`).join('')}</ol><h3>Correlation rank · |r|</h3><ol class="svp-ranking">${ranked.map(({r,k})=>`<li><button type="button" data-rank="${k}">${vars[k].name} · ${r.toFixed(3)}</button></li>`).join('')}</ol>`;
  if(typeof window.matchMedia==='function'&&!systemMotion.matches&&!byId('reduce').checked&&!paused){
    byId('profile').querySelectorAll('[data-loading]').forEach(row=>{
      const mark=row.querySelector('em');
      if(!oldItems.has(row.dataset.loading))mark.animate([{left:'0%'},{left:getComputedStyle(mark).left}],{duration:400,easing:'ease-out'});
    });
  }
  document.dispatchEvent(new Event('svp-construct'));
  byId('profile').querySelectorAll('[data-rank]').forEach(newButton=>{
    const key=newButton.dataset.rank;
    const previous=previousRank.get(key);
    let button=newButton;
    if(previous){
      const row=previous.row;
      row.getAnimations().forEach(animation=>animation.cancel());
      button=row.firstElementChild;
      button.textContent=newButton.textContent;
      newButton.parentElement.replaceWith(row);
      const offset=previous.top-row.getBoundingClientRect().top;
      if(offset&&!paused&&!byId('reduce').checked&&!systemMotion.matches){
        row.animate([{transform:`translateY(${offset}px)`},{transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
      }
    }
    button.onclick=()=>atlas(i,+key);
  });
}
restoreSelection(byId('var'),()=>atlas(+byId('var').value));
const network=byId('network');
const compactNetwork=matchMedia('(max-width:600px)');
function fitNetwork() {
  network.setAttribute('viewBox',compactNetwork.matches?'20 14 550 376':'0 0 700 410');
}
fitNetwork();
compactNetwork.addEventListener('change',fitNetwork);
const nodes=[[135,47],[64,130],[58,249],[129,343],[264,352],[315,46],[532,93],[449,235]];
const routes=[
  ['M335 49 Q445 31 512 83',418,45],
  ['M151 62 Q181 196 417 218',207,158],
  ['M84 131 Q263 126 420 213',158,121],
  ['M78 250 Q247 246 416 232',157,237],
  ['M148 335 Q235 298 422 254',214,300],
  ['M283 343 Q354 321 438 266',340,309],
  ['M324 65 Q343 148 431 207',342,124],
  ['M526 113 Q510 179 470 210',510,158]
];
const defs=svg('defs',{});
const pos='#2867D6',neg='#C85450',neutral='#64748b';
for(const [id,color] of [['pos',pos],['neg',neg],['neutral',neutral]]) {
  const marker=svg('marker',{id:'svp-'+id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:8,markerHeight:8,markerUnits:'userSpaceOnUse',orient:'auto'});
  marker.append(svg('path',{d:'M0 0L10 5L0 10Z',fill:color}));
  defs.append(marker);
}
network.append(defs);
let hovered=null;
const lines=paths.map(({from,to,beta,supported},i)=>{
  const [d,x,y]=routes[i];
  const color=!supported?neutral:beta<0?neg:pos;
  const route=svg('g',{});
  route.append(svg('path',{d,stroke:color,'stroke-width':.8+Math.abs(beta)*14,'stroke-dasharray':supported?'none':'4 5',fill:'none','marker-end':'url(#svp-'+(!supported?'neutral':beta<0?'neg':'pos')+')'}));
  const hit=svg('path',{d,stroke:'transparent','stroke-width':15,fill:'none',class:'svp-edge-hit'});
  hit.addEventListener('pointerenter',()=>{hovered=i;trust(byId('node').value);});
  hit.addEventListener('pointerleave',()=>{hovered=null;trust(byId('node').value);});
  hit.addEventListener('click',()=>{byId('path').value=i;byId('path').dispatchEvent(new Event('change'));});
  route.append(hit,svg('text',{x,y,'text-anchor':'middle',class:'svp-beta',fill:color},(beta>0?'+':'')+beta.toFixed(3)));
  network.append(route);
  return route;
});
nodes.forEach(([x,y],i)=>{
  const group=svg('g',{class:'svp-node',tabindex:0,role:'button','aria-label':vars[i].name});
  const select=()=>{
    byId('path').value='';
    byId('indirect').setAttribute('aria-pressed','false');
    byId('node').value=i;
    byId('path').dispatchEvent(new Event('change'));
    byId('node').dispatchEvent(new Event('change'));
  };
  group.addEventListener('click',select);
  group.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select();}});
  group.append(svg('circle',{cx:x,cy:y,r:i===7?32:21,fill:i===7?pos:'white',stroke:i>=6?pos:'#718096','stroke-width':i>=6?2:1}),
    svg('text',{x,y:y+5,'text-anchor':'middle',fill:i===7?'white':'#111'},vars[i].code));
  network.append(group);
});
function trust(value) {
  const chosen=value===''?null:+value;
  const focus=byId('path').value;
  const mediation=byId('indirect').getAttribute('aria-pressed')==='true';
  const involved=path=>{
    if(hovered!==null)return paths[hovered]===path;
    if(focus!=='')return paths[+focus]===path;
    if(mediation||chosen===5||chosen===6)return path.from===5||path.from===6;
    return chosen===null||path.from===chosen||path.to===chosen;
  };
  lines.forEach((line,i)=>line.style.opacity=involved(paths[i])?1:.24);
  byId('paths').innerHTML='<ul class="svp-path-list">'+paths.filter(involved).sort((a,b)=>Math.abs(b.beta)-Math.abs(a.beta)).map(p=>`<li><span>${vars[p.from].name} → ${vars[p.to].name}</span><b>β ${p.beta.toFixed(3)}</b><span>t ${p.t.toFixed(3)} · p ${p.p.replace('<','&lt;')} · ${p.supported?'supported':'unsupported'}</span></li>`).join('')+'</ul>';
  if(mediation||chosen===5||chosen===6||chosen===null) {
    const direct=paths.find(p=>p.from===5&&p.to===7).beta;
    const indirect=paths.find(p=>p.from===5&&p.to===6).beta*paths.find(p=>p.from===6&&p.to===7).beta;
    byId('paths').insertAdjacentHTML('beforeend',`<p>Social influence → intention · direct ${direct.toFixed(3)} + indirect via trust ${indirect.toFixed(4)} = total ${(direct+indirect).toFixed(4)}.</p>`);
  }
}
const updateNetwork=()=>{hovered=null;trust(byId('node').value);};
restoreSelection(byId('node'),updateNetwork);
restoreSelection(byId('path'),updateNetwork);
byId('indirect').onclick=()=>{
  byId('indirect').setAttribute('aria-pressed',byId('indirect').getAttribute('aria-pressed')!=='true');
  byId('path').value='';
  byId('path').dispatchEvent(new Event('change'));
};
const motionAllowed=()=>!paused&&!systemMotion.matches&&!byId('reduce').checked;
const semModes=[...document.querySelectorAll('[data-sem-mode]')];
function modelMode(index) {
  byId('path').value='';
  byId('node').value=['','5','1','3'][index];
  byId('indirect').setAttribute('aria-pressed',index===1);
  semModes.forEach((b,i)=>b.setAttribute('aria-pressed',index===i));
  byId('path').dispatchEvent(new Event('change'));
  byId('node').dispatchEvent(new Event('change'));
}
semModes.forEach((button,i)=>button.onclick=()=>modelMode(i));
byId('ranking-toggle').onclick=()=>{
  const show=byId('ranking-toggle').getAttribute('aria-pressed')!=='true';
  byId('ranking-toggle').setAttribute('aria-pressed',show);
  network.closest('figure').hidden=show;
  if(show)modelMode(0);
};
const networkReveal=new IntersectionObserver((entries,observer)=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  observer.disconnect();
  if(!motionAllowed())return;
  lines.forEach((group,i)=>{
    if(!paths[i].supported)return;
    const path=group.firstElementChild;
    const length=path.getTotalLength();
    path.animate([{strokeDasharray:length,strokeDashoffset:length},{strokeDasharray:length,strokeDashoffset:0}],{duration:620,delay:i*90,fill:'backwards'});
  });
},{threshold:.35});
if(!byId('player'))networkReveal.observe(network);
addEventListener('scroll',()=>{
  if(!byId('scroll-story').checked||paused)return;
  const bounds=plot.closest('section').getBoundingClientRect();
  const progress=(innerHeight*.35-bounds.top)/bounds.height;
  if(progress<0||progress>=1)return;
  const next=buttons[Math.min(3,Math.floor(progress*4))].dataset.layout;
  if(next!==sampleMode)landscape(next);
},{passive:true});
const fitSource=JSON.parse(document.querySelector('#svp-sprint-data').textContent).fit;
let calcStep=1;
function calculation() {
  const v=vars[+byId('var').value];
  const loadings=v.loads.map(([,x])=>x);
  const sum=loadings.reduce((a,b)=>a+b,0);
  const sq=loadings.reduce((a,b)=>a+b*b,0);
  const coeff=(from,to)=>paths.find(p=>p.from===from&&p.to===to).beta;
  const indirect=coeff(5,6)*coeff(6,7);
  const groups=[
    'Return rate · 660 ÷ 728 × 100 = '+(660/728*100).toFixed(2)+'%. Report: 90.7% (one decimal).',
    'Cluster count check · '+clusters.join(' + ')+' = '+clusters.reduce((a,b)=>a+b,0)+'. Report: 660. Each share is count ÷ 660.',
    v.name+' · λ = '+loadings.join(', ')+'. CR = (Σλ)² ÷ [(Σλ)² + k − Σλ²] = '+(sum**2/(sum**2+loadings.length-sq)).toFixed(3)+' (report '+v.cr.toFixed(3)+'). AVE = Σλ² ÷ k = '+(sq/loadings.length).toFixed(3)+' (report '+v.ave.toFixed(3)+'). Differences are retained for review.',
    'Social influence · '+coeff(5,7)+' direct + '+coeff(5,6)+' × '+coeff(6,7)+' indirect ('+indirect.toFixed(4)+') = '+(coeff(5,7)+indirect).toFixed(4)+'. Product of rounded estimates.',
    fitSource.map((m,i)=>(i?'SEM':'CFA')+' · '+m.CMIN+' ÷ '+m.DF+' = '+(m.CMIN/m.DF).toFixed(3)+' (report '+m['CMIN/DF']+')').join(' / ')
  ];
  byId('steps').replaceChildren(...groups.slice(0,calcStep).map(message=>{const li=document.createElement('li');li.textContent=message;return li;}));
  byId('calc-prev').disabled=calcStep===1;
  byId('calc-next').disabled=calcStep===groups.length;
}
byId('calc-next').onclick=()=>{calcStep++;calculation();};
byId('calc-prev').onclick=()=>{calcStep--;calculation();};
document.addEventListener('svp-construct',calculation);
calculation();
byId('pause').onclick=()=>{
  paused=!paused;
  byId('pause').setAttribute('aria-pressed',paused);
  byId('pause').textContent=paused?'Resume motion':'Pause motion';
  document.querySelector('.svp').getAnimations({subtree:true}).forEach(a=>paused?a.pause():a.play());
};
byId('reduce').onchange=()=>document.querySelector('.svp').getAnimations({subtree:true}).forEach(a=>a.finish());
byId('reset').onclick=()=>{
  byId('scroll-story').checked=false;
  byId('ranking-toggle').setAttribute('aria-pressed','false');
  network.closest('figure').hidden=false;
  modelMode(0);
  calcStep=1;
  landscape('issued',false);
  atlas(7);
  calculation();
  byId('node').value='';
  byId('path').value='';
  byId('indirect').setAttribute('aria-pressed','false');
  byId('node').dispatchEvent(new Event('change'));
  byId('path').dispatchEvent(new Event('change'));
  if(paused)byId('pause').click();
  byId('reduce').checked=systemMotion.matches;
};
const savedSample=readView('sample');
landscape(buttons.some(button=>button.dataset.layout===savedSample)?savedSample:'issued',false);
