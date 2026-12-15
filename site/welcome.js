(() => {
  const dialog = document.querySelector('.welcome');
  if (!dialog?.showModal || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // A portfolio visit can span several static pages, including local file previews.
  try {
    if (sessionStorage.getItem('zezheng-welcome-seen')) return;
    sessionStorage.setItem('zezheng-welcome-seen', '1');
  } catch { /* Storage can be disabled on file URLs. */ }

  dialog.showModal();
  const timer = setTimeout(dismiss, 1700);
  function dismiss() {
    if (dialog.classList.contains('leaving')) return;
    clearTimeout(timer);
    dialog.classList.add('leaving');
    setTimeout(() => dialog.close(), 450);
  }
  dialog.querySelector('button').addEventListener('click', dismiss);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
})();
