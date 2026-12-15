(() => {
  const {descriptive,blocks,fit,items}=JSON.parse(document.querySelector('#svp-sprint-data').textContent);
  const get=id=>document.querySelector('#svp-'+id);
  function listen(id,render) {
    restoreSelection(get(id),render);
  }
  listen('block',()=>{
    const [label,start,end]=blocks[get('block').value];
    get('questions').replaceChildren(...blocks.map(([name,first,last],index)=>{
      const button=document.createElement('button');
      button.type='button';
      button.style.setProperty('--items',last-first+1);
      button.setAttribute('aria-pressed',index===+get('block').value);
      button.textContent='Q'+first+'–Q'+last;
      button.title=name;
      button.onclick=()=>{
        get('block').value=index;
        get('block').dispatchEvent(new Event('change'));
      };
      return button;
    }));
    const evidence=get('question-items');
    evidence.replaceChildren();
    if(start===14){
      const details=document.createElement('details');
      const summary=document.createElement('summary');
      summary.textContent='Construct wording from the report · Table 15';
      details.append(summary);
      for(const [name,wording] of items){
        const p=document.createElement('p');
        p.lang='zh-CN';
        p.textContent=name+' · '+wording;
        details.append(p);
      }
      evidence.append(details);
    }
    get('question-result').textContent=label+' · Q'+start+'–Q'+end+' · '+(end-start+1)+' items';
  });

  let ranked=readView("rank")!=="false";
  let bars=readView("bars")==="true";
  function renderDescription() {
    saveView('rank',ranked);saveView('bars',bars);
    get('rank').setAttribute('aria-pressed',ranked);get('bars').setAttribute('aria-pressed',bars);
    const topic=get('topic').value;
    const host=get('description');
    const [,source,values,note]=descriptive[topic];
    get('rank').textContent=ranked?'Largest share first':'Smallest share first';
    const rows=[...values].sort((a,b)=>ranked?b[1]-a[1]:a[1]-b[1]);
    if(host.dataset.topic!==topic){
      host.dataset.topic=topic;
      host.innerHTML='<div class="svp-plot"><div class="svp-axis"><span>0%</span><span>100%</span></div></div>';
      for(const [index,[label,value]] of values.entries()){
        const row=document.createElement('div');
        row.className='svp-plot-row';
        row.dataset.row=index;
        row.innerHTML=`<span>${label}</span><svg viewBox="0 0 108 12" role="img" aria-label="${label} ${value}%"><title>${label} · ${value}%</title><path d="M4 6H104" stroke="#ccc" stroke-width=".5"/><path class="svp-value-line" d="M4 6H${4+value}" stroke="#2867D6"/><circle cx="${4+value}" cy="6" r="2" fill="#2867D6"/></svg><b>${value}%</b>`;
        host.firstElementChild.insertBefore(row,host.querySelector('.svp-axis'));
      }
    }
    const els=[...host.querySelectorAll('[data-row]')];
    const before=new Map(els.map(el=>[el,el.getBoundingClientRect().top]));
    els.forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
    rows.forEach(row=>{
      const el=els.find(e=>+e.dataset.row===values.indexOf(row));
      el.querySelector('.svp-value-line').setAttribute('stroke-width',bars?4:.7);
      el.querySelector('circle').style.visibility=bars?'hidden':'visible';
      host.firstElementChild.insertBefore(el,host.querySelector('.svp-axis'));
    });
    if(motionAllowed())els.forEach(el=>{
      const offset=before.get(el)-el.getBoundingClientRect().top;
      if(offset)el.animate([{transform:`translateY(${offset}px)`},{transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
    });
    get('description-source').textContent='Source: '+source+'. '+(note??'Percentages transcribed as reported.');
  }
  get('rank').onclick=()=>{ranked=!ranked;get('rank').setAttribute('aria-pressed',ranked);renderDescription();};
  get('bars').onclick=()=>{bars=!bars;get('bars').setAttribute('aria-pressed',bars);renderDescription();};
  listen('topic',renderDescription);

  const fitKeys=['CMIN/DF','GFI','AGFI','NFI','IFI','TLI(NNFI)','CFI','RMSEA'];
  listen('fit',()=>{
    const metric=fitKeys[get('fit').value];
    const [min,max,threshold]=metric==='CMIN/DF'?[0,4,3]:metric==='RMSEA'?[0,.1,.08]:[.85,1,.9];
    const x=value=>25+430*(value-min)/(max-min);
    get('fit-graphic').innerHTML=`<svg class="svp-fit-svg" viewBox="0 0 480 155" role="img" aria-label="${metric}, CFA ${fit[0][metric]}, SEM ${fit[1][metric]}, threshold ${threshold}"><path d="M${x(threshold)} 27V124" stroke="#777" stroke-dasharray="4 4"/><text x="${x(threshold)}" y="20" text-anchor="middle">${threshold}</text>${fit.map((m,i)=>`<path d="M25 ${55+48*i}H455" stroke="#ccc"/><circle cx="${x(m[metric])}" cy="${55+48*i}" r="5" fill="${i?'#425899':'#2867D6'}"/><text x="25" y="${45+48*i}">${i?'SEM':'CFA'} · ${m[metric].toFixed(3)}</text>`).join('')}<text x="25" y="145">${min}</text><text x="455" y="145" text-anchor="end">${max}</text></svg>`;
    get('fit-note').textContent='Table 25 criterion for '+metric+' '+(metric==='RMSEA'||metric==='CMIN/DF'?'<':'>')+' '+threshold+'. Dashed line marks the threshold.';
  });

  const encoder=get('encoding');
  function encode() {
    const aware=encoder.elements.aware.value==='yes';
    encoder.querySelector('[data-channels]').disabled=!aware;
    const choices=[...encoder.querySelectorAll('[name=channel]')];
    const scores=['a','b'].map(key=>encoder.elements[key]);
    const valid=scores.every(field=>field.validity.valid&&Number.isInteger(field.valueAsNumber));
    get('encoded').textContent=JSON.stringify({
      familiar:Number(aware),
      channels:aware?Object.fromEntries(choices.map(box=>[box.value,Number(box.checked)])):null,
      validation:valid?'valid':'Enter integers from 1 to 5',
      composite:valid?scores.reduce((sum,field)=>sum+field.valueAsNumber,0)/scores.length:null
    },null,2);
  }
  encoder.addEventListener('input',encode);
  encode();
  get('reset').addEventListener('click',()=>{
    encoder.reset();
    encode();
    ranked=true;
    bars=false;
    get('rank').setAttribute('aria-pressed','true');
    get('bars').setAttribute('aria-pressed','false');
    for(const id of ['block','topic','fit']){
      get(id).selectedIndex=0;
      get(id).dispatchEvent(new Event('change'));
    }
  });
})();
