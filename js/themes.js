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
})();