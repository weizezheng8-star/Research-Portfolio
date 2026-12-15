(() => {
  const panel = document.querySelector('.ct-calc');
  const references = JSON.parse(panel.dataset.references);
  const {provisional, normalize, grayBalance, calibrate} = window.ColorTouchCalibration;
  const sample = panel.querySelector('[data-sample]');
  const mode = panel.querySelector('[data-mode]');
  const fields = [...panel.querySelectorAll('[data-gain]')];
  const output = panel.querySelector('[data-calculation]');
  const gray = normalize(references.Gray,references.Black,references.White).normalized;
  const balance = grayBalance(gray);
  const tuple = (a,digits=2) => '('+a.map(x=>x.toFixed(digits)).join(', ')+')';
  function render() {
    const gains = fields.map(input=>input.valueAsNumber);
    const raw = references[sample.value];
    try {
      const {delta,unbounded,normalized,scaled,final} = calibrate(raw,gains,references);
      const divisors = references.White.map((v,i)=>v-references.Black[i]);
      output.innerHTML = [
        ['Black Reference Subtraction',tuple(raw,0)+' − '+tuple(references.Black,0)+' = '+tuple(delta,0)],
        ['Black–White Normalization',tuple(delta,0)+' ÷ '+tuple(divisors,0)+' × 255 = '+tuple(unbounded)+'; clipped to [0, 255]: '+tuple(normalized)],
        ['Gray Balance Compensation','Normalized gray '+tuple(gray)+'. T = ('+gray.map(x=>x.toFixed(2)).join(' + ')+') / 3 ≈ '+balance.target.toFixed(2)+'. Automatic K = T ÷ normalized gray ≈ '+tuple(balance.gains,5)+'. Applied K = '+tuple(gains,5)+'.'],
        ['Final RGB',tuple(normalized)+' × K ≈ '+tuple(scaled)+'; clipped: '+tuple(final)+'. Raw input: '+tuple(raw,0)+'.']
      ].map(([name,value])=>'<div><b>'+name+'</b><p>'+value+'</p></div>').join('');
    } catch(error) { output.textContent=error.message; }
  }
  mode.addEventListener('change',()=>{
    const preset=mode.value==='automatic'?balance.gains:provisional;
    fields.forEach((field,i)=>field.value=preset[i]);
    render();
  });
  panel.addEventListener('input',render);
  render();
})();
