(() => {
 const root = document.querySelector('.ct')
 if (!root || !window.HTMLDialogElement) return
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const easing = 'cubic-bezier(.2,.8,.2,1)'
 const play = (el,frames,duration) => {
   if (!reduced.matches) return el.animate(frames,{duration,easing})
 }
 const photos = [...root.querySelectorAll('figure img')]
 for (const img of photos) {
   const link = document.createElement('a')
   link.href = img.src
   link.setAttribute('aria-label','Enlarge '+img.alt)
   img.replaceWith(link)
   link.append(img)
 }
 const links = [...root.querySelectorAll('figure a:has(img), .engineering a')]
 const dialog = document.createElement('dialog')
 dialog.className='ct-view'
 dialog.setAttribute('aria-label','Image detail')
 dialog.innerHTML='<div><img alt=""><footer><button aria-label="Previous image">←</button><span aria-live="polite"></span><button aria-label="Next image">→</button></footer><button class="dismiss" aria-label="Close detail">×</button></div>'
 document.body.append(dialog)
 const panel=dialog.firstElementChild, picture=panel.querySelector('img')
 const [prev,next,close]=panel.querySelectorAll('button')
 let origin,index,busy=false
 function display(i){
   index=(i+links.length)%links.length
   const link=links[index]
   picture.src=link.href
   picture.alt=link.querySelector('img')?.alt || link.getAttribute('aria-label')
   panel.querySelector('span').textContent=(index+1)+' / '+links.length+'　'+picture.alt.replace(/^Open /,'')
 }
 function pose(){
   const a=origin.getBoundingClientRect(),b=panel.getBoundingClientRect()
   return 'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+Math.min(a.width/b.width,a.height/b.height)+') rotate(-4deg)'
 }
 function move(step){
   if(busy)return
   display(index+step)
   play(picture,[{opacity:.25,transform:'translateX('+step*36+'px) rotate(2deg)'},{opacity:1,transform:'none'}],320)
 }
 async function dismiss(){
   if(busy)return
   busy=true
   panel.getAnimations().forEach(a=>a.cancel())
   dialog.classList.add('leaving')
   await play(panel,[{transform:'none'},{transform:pose(),opacity:0}],280)?.finished
   dialog.close()
   dialog.classList.remove('leaving')
   origin.focus({preventScroll:true})
   busy=false
 }
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 close.onclick=dismiss
 dialog.onclick=e=>{if(e.target===dialog)dismiss()}
 dialog.oncancel=e=>{e.preventDefault();dismiss()}
 dialog.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
 }
 links.forEach((link,i)=>{
   link.classList.add('ct-lift')
   link.setAttribute('aria-haspopup','dialog')
   link.onclick=e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
     e.preventDefault()
     origin=link
     display(i)
     dialog.showModal()
     close.focus({preventScroll:true})
     play(panel,[{transform:pose(),opacity:.4},{transform:'none',opacity:1}],490)
   }
 })
 if (reduced.matches) return
 play(root.querySelector('header figure'),[{transform:'scale(.83) translateY(6%)',opacity:.2},{transform:'none',opacity:1}],850)
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(!entry.isIntersecting)continue
     const el=entry.target
     observer.unobserve(el)
     if(el.matches('.plate')){
       play(el,[{transform:'scale(.87) rotate(-9deg)'},{transform:'none'}],850)
     }else if(el.matches('.tree')){
       for(const bar of el.querySelectorAll('i'))play(bar,[{transform:'scaleX(0)'},{transform:'none'}],640)
     }else{
       play(el,[{opacity:.25,transform:'translateY(24px)'},{opacity:1,transform:'none'}],540)
     }
   }
 },{threshold:.08})
 root.querySelectorAll('.head,.plate,.tree,section figure:has(img),.engineering,.pair').forEach(el=>observer.observe(el))
})()
