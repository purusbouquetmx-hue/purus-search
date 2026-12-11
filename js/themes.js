// themes.js — cambio de plano/tema
(function () {
  const saved = localStorage.getItem('purus-theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  }

  document.querySelectorAll('.plan-selector button').forEach((btn) => {
    const markActive = () => {
      document.querySelectorAll('.plan-selector button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    };
    if (btn.dataset.plan === (saved || 'material')) markActive();

    btn.addEventListener('click', () => {
      document.documentElement.setAttribute('data-theme', btn.dataset.plan);
      localStorage.setItem('purus-theme', btn.dataset.plan);
      markActive();
    });
  });
btn.addEventListener('click', () => {
  const prevTheme = document.documentElement.getAttribute('data-theme');
  const nextTheme = btn.dataset.plan;

  document.documentElement.setAttribute('data-theme', nextTheme);
  localStorage.setItem('purus-theme', nextTheme);
  markActive();

  // Si entra o sale de starfield, recargar para que three-bg.js se reinicie
  if (prevTheme === 'starfield' || nextTheme === 'starfield') {
    setTimeout(() => location.reload(), 150);
  }
});
})();
