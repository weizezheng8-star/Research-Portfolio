const scenarios=[
 ['Discover','Resident browses independently','Community activities','Find a relevant invitation','Listings available'],
 ['Accompany','Resident chooses guidance and may stop','Route to meeting room · stop','Reach the activity at a chosen pace','Trip in progress'],
 ['Connect','Robot yields the encounter to residents','Meet at the entrance','Start a conversation with another person','Arrival and handoff'],
 ['Return','Resident ends the visit; staff can assist','End visit · return to dock','Leave the service on the resident’s terms','Docking proposed']
];
const descriptions={
parts:['The inclined screen presents invitations and choices. Voice and touch would need comparative testing.','The padded loop provides a place to rest a hand. Load-bearing support has not been validated.','A reachable surface could hold small belongings. Clearance and reach need testing.','The wheeled base proposes movement between shared spaces. Component logic is documented below.'],
service:['Residents choose whether to browse, join or decline.','StrollMate presents listings and proposed guidance; residents control the encounter.','Staff maintain listings, coordinate meeting points and respond to help requests.','Other residents can accept an invitation and meet in person.','The docking station provides a proposed return and servicing point.']
};
const tasks=[['Browse activities','Reading group · community lounge','View meeting point','Meet at the lounge entrance.'],['Companion invitation','Invite a familiar resident to the reading group.','Preview invitation','Invitation preview ready. The recipient can decline.'],['Trip guidance','Destination · community lounge','Show next step','Follow the corridor to the lounge entrance.'],['Staff assistance','Ask the community team for help finding an activity.','Preview request','Help request preview ready. No message was sent.']];
for(const widget of document.querySelectorAll('.stroll [data-widget]')){
 const kind=widget.dataset.widget,out=widget.querySelector('.sm-readout'),buttons=[...widget.querySelectorAll('[data-index]')];
 function choose(i){
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.index)===i)));
 if(kind==='scenario'){const [name,relation,screen,goal,state]=scenarios[i];widget.querySelector('[data-marker]').setAttribute('transform','translate('+i*105+' 0)');out.innerHTML='<h3>'+name+'</h3><p>'+relation+'</p><p>Screen · '+screen+'<br>Goal · '+goal+'<br>Service · '+state+'</p>'}
 else if(kind==='ui'){const [title,body,action,result]=tasks[i];widget.querySelector('[data-menu]').hidden=true;widget.querySelector('[data-back]').hidden=false;out.innerHTML='<h3>'+title+'</h3><p>'+body+'</p><button>'+action+'</button>';const next=out.querySelector('button');next.focus();next.onclick=()=>{out.textContent=result;widget.querySelector('[data-back]').focus()};widget.querySelector('[data-back]').onclick=()=>{widget.querySelector('[data-menu]').hidden=false;widget.querySelector('[data-back]').hidden=true;out.textContent='Choose a task to begin.';buttons[i].focus()}}
 else out.textContent=descriptions[kind][i]
 }
 buttons.forEach(b=>{b.onclick=()=>choose(Number(b.dataset.index));if(b.tagName.toLowerCase()==='g')b.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();b.onclick()}}});if(kind!=='ui')choose(0)
}
const designLinks=[...document.querySelectorAll('.stroll [data-design-part]')];
if(designLinks.length){
 const statements=[
  'Trust · Showing who organizes an activity and who can help is a design response to uncertainty.',
  'Risk · The proposed contact point and ways to stop are candidates for safety and accessibility evaluation.',
  'Social influence · Shared activities give residents a reason to meet. The tray supports the proposed visit.',
  'Facilitating conditions · Staff help and docking are service requirements for the proposed mobile base.'
 ];
 const relation=document.createElement('p');
 relation.setAttribute('aria-live','polite');
 relation.className='sm-evidence-detail';
 designLinks.at(-1).parentElement.after(relation);
 const parts=[...document.querySelectorAll('#design-evolution [data-index]')];
 parts.forEach((part,i)=>part.addEventListener('click',()=>{
   relation.textContent=statements[i];
   designLinks.forEach((link,k)=>k===i?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
 }));
 designLinks.forEach((link,i)=>link.addEventListener('click',event=>{event.preventDefault();parts[i]?.click();}));
 parts[0]?.click();
}
