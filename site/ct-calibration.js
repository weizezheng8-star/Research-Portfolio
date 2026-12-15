(function (api) {
// The three record types have different acquisition contexts.
api.provisional = Object.freeze([0.964,0.974,1.068]);
function clamp(value) { return Math.min(255,Math.max(0,value)); }
function normalize(raw, black, white) {
  const delta = raw.map((x,i) => x-black[i]);
  const unbounded = delta.map((x,i) => {
    const span = white[i]-black[i];
    if (span === 0) throw new RangeError('Black and white references must differ in each channel.');
    return 255*x/span;
  });
  return {delta, unbounded, normalized:unbounded.map(clamp)};
}
function grayBalance(gray) {
  if (gray.some(value => value <= 0)) throw new RangeError('Gray reference must be positive after normalization.');
  const target = gray.reduce((sum,x) => sum+x,0)/gray.length;
  return {target, gains:gray.map(x => target/x)};
}
function calibrate(raw,gains,references) {
  if (gains.length!==3 || gains.some(x=>!Number.isFinite(x)||x<0)) throw new RangeError('Enter three finite, non-negative gains.');
  const stages = normalize(raw,references.Black,references.White);
  const scaled = stages.normalized.map((x,i)=>x*gains[i]);
  return {...stages,scaled,final:scaled.map(clamp)};
}
Object.assign(api,{normalize,grayBalance,calibrate});
})(typeof module === 'object' && module.exports ? module.exports : (window.ColorTouchCalibration = {}));
