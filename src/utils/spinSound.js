
export function playSpinSound() {
  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) {
    console.warn("Web Audio API is not supported.");
    return;
  }

  try {
    const ctx = new AudioContext();

    console.log("Audio context:", ctx.state);

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    let stopped = false;

    function cleanup() {
      if (stopped) return;

      stopped = true;

      oscillator.disconnect();
      gain.disconnect();

      if (ctx.state !== "closed") {
        ctx.close().catch(error => {
          console.error("Audio cleanup error:", error);
        });
      }
    }

    oscillator.type = "sine";
    oscillator.frequency.value = 180;

    gain.gain.setValueAtTime(
      0,
      ctx.currentTime
    );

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

    oscillator.onended = cleanup;

    oscillator.start();
    oscillator.stop(ctx.currentTime + 2.5);

    return cleanup;

  } catch (error) {
    console.error("Audio error:", error);
    return undefined;
  }
}
