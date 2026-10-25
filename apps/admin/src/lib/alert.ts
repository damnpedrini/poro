import { Platform, Vibration } from 'react-native';

/** Alerta de pedido novo: bipe no navegador, vibração no celular. */
export function playAlert() {
  if (Platform.OS !== 'web') {
    Vibration.vibrate([0, 300, 150, 300]);
    return;
  }
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.25].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.2);
    });
    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch {
    // Navegadores podem bloquear áudio antes da primeira interação do usuário.
  }
}
