(()=>{
const byId=id=>document.getElementById(id);
const lengthInput=byId('length-mm'),breadthInput=byId('breadth-mm');
const presets=[[150,65],[180,85],[210,105]];
const radios=document.querySelectorAll('[name=fit]');
function render(){
 const l=lengthInput.valueAsNumber,w=breadthInput.valueAsNumber;
 for(const b of radios){const [x,y]=presets[b.value];b.checked=x===l&&y===w}
 const ok=Number.isFinite(l+w)&&lengthInput.validity.valid&&breadthInput.validity.valid;
 for(const [id,value,y,label] of [['len',l,28,'Hand length'],['wid',w,70,'Palm breadth']]){
 byId(id+'-label').textContent=ok?label+' · '+value+' mm':'';
 }
 byId('fit-result').textContent=ok?'Male reference: P = 6.137 + 0.535 × '+l+' = '+(6.137+.535*l).toFixed(1)+' mm.\nFemale reference: P = 4.116 + 0.537 × '+l+' = '+(4.116+.537*l).toFixed(1)+' mm.':'Enter a hand length of 150–210 mm and a palm breadth of 65–105 mm.';
}
for(const b of radios)b.onchange=()=>{[lengthInput.value,breadthInput.value]=presets[b.value];render()};
lengthInput.oninput=breadthInput.oninput=render;render();
})();