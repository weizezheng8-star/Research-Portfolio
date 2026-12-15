const study=document.querySelector('.sm-analytics');
const districts=study.querySelector('[data-districts]');
const original=[...districts.children];
study.addEventListener('change',({target})=>{
 if(target.matches('[data-count]'))study.querySelectorAll('.sm-dot').forEach((dot,i)=>dot.style.opacity=i<Number(target.value)?1:.12);
 if(target.matches('[data-node]'))study.querySelectorAll('[data-edge]').forEach(edge=>edge.style.opacity=!target.value||edge.dataset.edge===target.value?1:.12);
 if(target.matches('[data-order]'))districts.append(...(target.selectedIndex?[...original].sort((a,b)=>b.dataset.value-a.dataset.value):original));
});
