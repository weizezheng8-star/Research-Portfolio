(()=>{
const byId = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', {willReadFrequently:true});
const picker = document.querySelector('input[type=file]');
const speech = window.speechSynthesis;
const point={x:240,y:120};
function position(x,y){
 point.x=Math.max(5,Math.min(475,Math.round(x)));point.y=Math.max(5,Math.min(235,Math.round(y)));
 const marker=canvas.parentElement.querySelector('i');marker.style.left=point.x/4.8+'%';marker.style.top=point.y/2.4+'%';
}
canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect();position((e.clientX-r.left)*480/r.width,(e.clientY-r.top)*240/r.height)};
canvas.onkeydown=e=>{const d={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(d){e.preventDefault();position(point.x+d[0],point.y+d[1])}};
let current = '';
let request = 0;
async function preview(url, sample, label = 'Local image') {
  const version = ++request;
  const photo = new Image();
  photo.src = url;
  try {
    await photo.decode();
    if (version !== request) return;
    if (sample) ctx.drawImage(photo,290,196,650,366,0,0,480,240);
    else {
      const scale = Math.max(480/photo.width,240/photo.height);
      ctx.drawImage(photo,(480-photo.width*scale)/2,(240-photo.height*scale)/2,photo.width*scale,photo.height*scale);
    }
    speech?.cancel();
    current = '';
    byId('name').textContent = 'Ready to scan';
    byId('values').textContent = 'Sample the center of the preview.';
    byId('source').textContent = sample ? 'Desktop sample' : label;
    byId('scan').disabled = false;
    byId('speak').disabled = true;
    byId('stop').disabled = true;
    byId('status').textContent = '';
  } catch { byId('status').textContent = 'Image unavailable. Choose a JPG or PNG.'; }
  finally { if (url.startsWith("blob:")) URL.revokeObjectURL(url); }
}
byId('import').onclick = () => picker.click();
picker.onchange = () => { if (picker.files[0]) preview(URL.createObjectURL(picker.files[0]),false); picker.value=''; };
const palette = {Coral:[238,106,79],Orange:[232,139,41],Red:[193,52,56],Yellow:[232,205,69],Green:[64,142,84],Teal:[59,148,151],Blue:[66,106,182],Lavender:[180,152,207],Violet:[112,73,161],Pink:[219,144,173],Brown:[130,91,63],Black:[35,35,39],Gray:[133,136,139],White:[241,241,237]};
byId('scan').onclick = () => {
  let data;
  try { data = ctx.getImageData(point.x-5,point.y-5,10,10).data; }
  catch { byId('status').textContent='Open a local image to sample its pixels in this browser.'; return; }
  const rgb = [0,1,2].map(channel => {
    let sum=0;
    for(let i=channel;i<data.length;i+=4) sum+=data[i];
    return Math.round(sum/(data.length/4));
  });
  const distance = color => color.reduce((sum,v,i)=>sum+(v-rgb[i])**2,0);
  current = Object.keys(palette).reduce((a,b)=>distance(palette[a])<distance(palette[b])?a:b);
  const hex = '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
  byId('name').textContent=current;
  byId('values').textContent=hex+' · RGB '+rgb.join(', ');
  document.querySelector('.art').style.setProperty('--sample',hex);
  const history=byId('history');
  if (!history.querySelector('i')) history.replaceChildren();
  const row=document.createElement('li'), chip=document.createElement('i');
  chip.style.background=hex; row.append(chip,current+' · '+hex); history.prepend(row);
  if(history.children.length>5) history.lastElementChild.remove();
  byId('speak').disabled=!speech;
  byId('status').textContent='Approximate color: '+current+'.'+(speech?'':' Speech unavailable in this browser.');
};
byId('speak').onclick=()=>{
  speech.cancel();
  const utterance=new SpeechSynthesisUtterance(current);
  utterance.lang='en'; byId('stop').disabled=false;
  utterance.onend=()=>{byId('stop').disabled=true;};
  utterance.onerror=event=>{
    byId('stop').disabled=true;
    if (!['canceled','interrupted'].includes(event.error)) byId('status').textContent='Audio unavailable. Your color reading is displayed above.';
  };
  speech.speak(utterance);
};
byId('stop').onclick=()=>{speech.cancel();byId('stop').disabled=true;};
if(document.querySelector('.native-lab')){
 const sample=document.querySelector('script[data-fabric]').dataset.fabric;
 byId('fabric').onclick=()=>preview(sample,false,'Fabric sample');byId('fabric').click();
}else preview(window.desktopSample,true);
if(window.parent!==window){
 document.body.classList.add('pocket-embedded');
 const sections=document.querySelectorAll('main>section');
 const step=(label,section)=>{const h=document.createElement('h2');h.className='step';h.textContent=label;section.prepend(h);};
 step('Select a sample',sections[1]);step('Read the color',sections[0]);step('Play the label',sections[2]);
 sections[0].append(byId('scan'));sections[1].querySelector('.actions').prepend(byId('import'));
 const example=byId('fabric');example.hidden=false;
 example.onclick=()=>preview(example.querySelector('img').src,false,'Fabric sample');
 const main=document.querySelector('main');main.prepend(sections[1],sections[0],sections[2],sections[3]);
 new ResizeObserver(()=>parent.postMessage({type:'pocket-height',height:Math.ceil(main.getBoundingClientRect().height)},'*')).observe(main);
}

})();
