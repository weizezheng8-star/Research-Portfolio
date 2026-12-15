const buttons = [...document.querySelectorAll('.peach-controls button')];
function selectView(selected) {
  for (const button of buttons) {
    const active=button===selected;
    button.setAttribute('aria-pressed',String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden=!active;
  }
}
for (const button of buttons) button.addEventListener('click',()=>selectView(button));
selectView(buttons[0]);
for (const [index,button] of buttons.entries()) {
  button.addEventListener('keydown', event => {
    const target = {ArrowLeft:(index+buttons.length-1)%buttons.length,ArrowRight:(index+1)%buttons.length,Home:0,End:buttons.length-1}[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectView(buttons[target]);
    buttons[target].focus();
  });
}
