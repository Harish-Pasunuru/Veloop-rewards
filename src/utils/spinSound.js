export function playSpinSound() {
  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return;

  try {
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      180,
      ctx.currentTime
    );

    gain.gain.setValueAtTime(0, ctx.currentTime);

    gain.gain.linearRampToValueAtTime(
      0.025,
      ctx.currentTime + 0.1
    );

    gain.gain.linearRampToValueAtTime(
      0,
      ctx.currentTime + 2.5
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + 2.5);

    oscillator.onended = () => ctx.close();

    return () => {
      if (ctx.state !== "closed") ctx.close();
    };
  } catch {
    // Audio unavailable.
  }
}