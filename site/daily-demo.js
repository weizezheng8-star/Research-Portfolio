(()=>{
 const root=document.querySelector('.daily-demo');
 const find=q=>root.querySelector(q);
 // Reference RGB values used by Color Pocket; illustrated surfaces are preset samples.
 const colors={Lavender:'#b498cf',Blue:'#426ab6',Coral:'#ee6a4f',Green:'#408e54',Yellow:'#e8cd45',Teal:'#3b9497',Brown:'#825b3f',Pink:'#db90ad',Orange:'#e88b29'};
 const paths={
 Shirt:'M34 19 20 24 6 47 25 57 30 48 30 91 92 91 92 48 98 57 115 46 99 24 84 19 Q60 41 34 19Z',
 Scarf:'M36 12 Q60 25 80 14 L88 32 71 44 91 85 71 93 54 54 41 96 24 88 40 41 29 29Z',
 Cap:'M18 68 Q18 25 55 23 Q90 21 94 64 L113 73 Q91 83 63 72Z',
 Bag:'M28 39 H93 L100 90 H21Z M43 39 V31 Q43 9 61 10 Q79 10 79 32 V39',
 Bottle:'M48 12 H72 V27 Q84 32 84 42 V88 Q62 97 37 88 V42 Q37 32 48 27Z',
 Wallet:'M18 34 87 22 87 36 102 36 102 83 18 83Z M78 49 H102 V65 H78Z',
 Pencil:'M21 72 83 12 99 28 36 88 15 94Z M21 72 36 88 M75 20 91 36',
 Folder:'M12 32 H49 L58 42 H106 V86 H12Z M12 49 H106',
 Notebook:'M30 17 H91 V92 H30Z M40 18 V92 M48 36 H77 M48 45 H70',
 Box:'M18 33 61 17 103 33 103 75 60 94 18 75Z M18 33 60 51 103 33 M60 51 V94',
 Jar:'M39 18 H82 V29 H39Z M42 30 Q31 39 32 48 V80 Q34 94 60 94 Q88 94 89 80 V48 Q89 39 79 30Z',
 Ribbon:'M60 43 Q28 11 23 32 Q16 61 50 56 L32 81 48 87 61 61 76 88 92 80 72 55 Q106 62 99 31 Q92 13 60 43Z',
 Mug:'M22 34 H78 V68 Q78 90 51 90 Q23 89 22 68Z M79 39 Q110 32 103 55 Q99 68 79 66',
 Key:'M22 43 A19 19 0 1 1 56 56 L91 78 98 72 106 78 94 92 48 64 Q30 68 22 43Z M33 40 A5 5 0 1 0 43 40 A5 5 0 1 0 33 40'
 };
 const scenes=[
 ['Choose clothing · similar fabrics can be hard to distinguish. Check a sleeve before dressing.',[['Shirt','Lavender'],['Scarf','Coral'],['Cap','Blue']]],
 ['Identify a personal item in changing daylight. Request confirmation before moving on.',[['Bag','Teal'],['Bottle','Blue'],['Wallet','Brown']]],
 ['Distinguish color-coded supplies. Keep the reading visible while comparing objects.',[['Pencil','Yellow'],['Folder','Green'],['Notebook','Lavender']]],
 ['Compare two product variants. Point to a specific surface and request its label.',[['Bottle','Orange'],['Jar','Teal'],['Box','Coral']]],
 ['Describe an accessory during conversation. Let the wearer choose when to speak.',[['Ribbon','Pink'],['Scarf','Blue'],['Bag','Lavender']]],
 ['Sort familiar objects. Recall a previous label when returning an item.',[['Mug','Coral'],['Key','Yellow'],['Notebook','Green']]]
 ];
 const descriptions={Lavender:'Muted light purple',Blue:'Cool medium blue',Coral:'Warm reddish orange',Green:'Leaf green',Yellow:'Warm golden yellow',Teal:'Blue-green',Brown:'Warm earthy brown',Pink:'Soft rosy pink',Orange:'Warm amber orange'};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const memory=new Map(),tray=find('.daily-objects'),voice=find('[data-voice]'),pause=find('[data-pause]');
 let scene=0,selected=0,elapsed=0,frame=0,last=0,paused=false,spoken='',previous=-1;
 function objects(){
 tray.replaceChildren(...scenes[scene][1].map(([name,color],i)=>{
 const button=document.createElement('button');button.type='button';button.style.setProperty('--ink',colors[color]);
 button.innerHTML='<svg viewBox="0 0 120 105" aria-hidden="true"><ellipse cx="60" cy="97" rx="45" ry="3" fill="#e1e1e1"/><path d="'+paths[name]+'" fill="var(--ink)" fill-rule="evenodd" stroke="#3e3e3e" stroke-width="2" stroke-linejoin="round"/></svg><span>'+name+'</span><small></small>';
 if(scene===5&&memory.has(name)){button.classList.add('sorted');button.lastChild.textContent=color+' group'}
 button.onclick=()=>start(i,false);return button}));
 }
 function draw(){
 const phase=elapsed<500?0:elapsed<1100?1:elapsed<2100?2:elapsed<2500?3:4;
 if(phase===previous)return;previous=phase;
 if(phase===1&&tray.dataset.pending==='yes'){objects();tray.dataset.pending='';}
 const [name,color]=scenes[scene][1][selected],button=tray.children[selected];
 root.dataset.phase=phase;
 Array.from(tray.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected&&phase>0)));
 find('[data-phase]').textContent=['Scene transition','Identify an object','Scanning illustrated surface','Color recognized','Visual and spoken feedback'][phase];
 const result=find('[data-reading]');result.textContent=phase<3?(phase===0?'':name):color+' · '+colors[color].toUpperCase()+' · '+descriptions[color];
 result.style.borderColor=phase>=3?colors[color]:'transparent';
 if(phase===4){spoken=color;voice.disabled=!window.speechSynthesis;if(scene===5){memory.set(name,color);button.classList.add('sorted');button.lastChild.textContent=color+' group'}}
 }
 function tick(now){if(paused)return;elapsed+=last?now-last:0;last=now;draw();if(elapsed<2550)frame=requestAnimationFrame(tick)}
 function start(i,change){
 cancelAnimationFrame(frame);last=0;selected=i;previous=-1;spoken='';voice.disabled=true;window.speechSynthesis?.cancel();
 const [name,color]=scenes[scene][1][i];elapsed=change?0:500;
 if(!change&&scene===5&&memory.has(name)){elapsed=2550;draw();find('[data-phase]').textContent='Recalled label · this preview';return}
 if(reduced.matches){if(change)objects();tray.dataset.pending='';elapsed=2550}
 draw();if(!paused)frame=requestAnimationFrame(tick)
 }
 function switchScene(input){scene=Number(input.value);root.dataset.home=String(scene===5);find('[data-scene]').textContent=input.parentNode.textContent;find('#task').textContent=scenes[scene][0];tray.dataset.pending='yes';start(0,true)}
 root.querySelectorAll('[name=journey]').forEach(b=>b.onchange=()=>switchScene(b));
 pause.onclick=()=>{paused=!paused;root.classList.toggle('is-paused',paused);pause.textContent=paused?'Continue animation':'Pause animation';cancelAnimationFrame(frame);last=0;if(!paused)frame=requestAnimationFrame(tick)};
 voice.onclick=()=>{if(spoken){const u=new SpeechSynthesisUtterance(spoken);u.lang='en';speechSynthesis.cancel();speechSynthesis.speak(u)}};
 objects();switchScene(find('[name=journey]:checked'));
})();
