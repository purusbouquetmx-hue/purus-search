// audio.js — ambiente por tema + micro-sonidos sintéticos (sin archivos)
(function () {
  'use strict';

  // ---------- configuración ----------
  const TRACKS = {
    material:   'sonidos/material.mp3',
    onirico:    'sonidos/onirico.mp3',
    thalassia:  'sonidos/thalassia.mp3',
    umbraflora: 'sonidos/umbraflora.mp3',
  };

  const VOLUME = 0.35;
  const FADE_MS = 900;
  const STORAGE_KEY = 'purus-audio-enabled';

  let current = null;
  let unlocked = false;
  let enabled = localStorage.getItem(STORAGE_KEY) === '1';

  // ---------- Web Audio API para UI sounds ----------
  let audioCtx = null;

  function getAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(freq, duration, volume, type = 'sine') {
    try {
      const ctx = getAudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // silencioso
    }
  }

  function playUI(name) {
    if (!enabled) return;
    switch (name) {
      case 'click':
        playTone(880, 0.05, 0.06);
        break;
      case 'tick':
        playTone(1200, 0.02, 0.03);
        break;
      case 'whoosh':
        playTone(600, 0.12, 0.04);
        setTimeout(() => playTone(400, 0.12, 0.03), 60);
        break;
      case 'chime':
        playTone(880, 0.10, 0.04);
        setTimeout(() => playTone(1320, 0.16, 0.03), 90);
        break;
      case 'pop':
        playTone(660, 0.05, 0.05, 'triangle');
        break;
    }
  }

  // expone globalmente para app.js
  window.purusUI = playUI;

  // ---------- ambiente por tema (opcional) ----------
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') || 'material';
  }

  function fade(el, from, to, ms, onDone) {
    const start = performance.now();
    function step(now) {
      const k = Math.min((now - start) / ms, 1);
      el.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(step);
      else if (onDone) onDone();
    }
    requestAnimationFrame(step);
  }

  function playTheme(name) {
    if (!enabled) return;
    const src = TRACKS[name];
    if (!src) return;

    if (current && current.dataset.theme === name && !current.paused) return;

    if (current && !current.paused) {
      const old = current;
      fade(old, old.volume, 0, FADE_MS, () => {
        old.pause();
        old.currentTime = 0;
      });
    }

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0;
    audio.dataset.theme = name;

    audio
      .play()
      .then(() => {
        fade(audio, 0, VOLUME, FADE_MS);
        current = audio;
      })
      .catch(() => {
        // sin archivo → silencio, sin error visible
      });
  }

  function stopAudio() {
    if (current && !current.paused) {
      const old = current;
      fade(old, old.volume, 0, FADE_MS, () => {
        old.pause();
        old.currentTime = 0;
      });
    }
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
    if (enabled && current && current.paused) {
      current.play().then(() => fade(current, 0, VOLUME, FADE_MS)).catch(() => {});
    }
  }
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);

  const observer = new MutationObserver(() => {
    playTheme(currentTheme());
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  // ---------- botón 🔊 / 🔇 ----------
  function createToggle() {
    const btn = document.createElement('button');
    btn.id = 'audio-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Activar o desactivar sonido');
    btn.style.cssText = `
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 100;
      width: 2.4rem;
      height: 2.4rem;
      border-radius: 50%;
      border: 1px solid color-mix(in srgb, var(--card-border) 70%, white 10%);
      background: color-mix(in srgb, var(--search-bg) 62%, transparent);
      backdrop-filter: blur(14px) saturate(1.4);
      -webkit-backdrop-filter: blur(14px) saturate(1.4);
      color: var(--text);
      cursor: pointer;
      font-size: 1rem;
      transition: transform 0.2s ease;
    `;
    btn.addEventListener('mouseenter', () => btn.style.transform = 'scale(1.08)');
    btn.addEventListener('mouseleave', () => btn.style.transform = 'scale(1)');

    btn.addEventListener('click', () => {
      enabled = !enabled;
      localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
      updateToggleUI(btn);
      if (enabled) {
        playTheme(currentTheme());
        // pequeño beep de confirmación al activar
        playUI('click');
      } else {
        stopAudio();
      }
    });

    document.body.appendChild(btn);
    return btn;
  }

  function updateToggleUI(btn) {
    if (!btn) return;
    btn.textContent = enabled ? '🔊' : '🔇';
    btn.title = enabled ? 'Silenciar sonido' : 'Activar sonido';
  }

  const toggleBtn = createToggle();
  updateToggleUI(toggleBtn);

  if (enabled) playTheme(currentTheme());
})();
