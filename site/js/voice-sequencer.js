export function createVoiceClipSequencer(options = {}) {
  const resetAfterMs = Math.max(0, Number(options.resetAfterMs) || 1400);
  const buildSteps = Math.max(1, Math.floor(Number(options.buildSteps) || 5));
  const random = typeof options.random === "function" ? options.random : Math.random;

  let burstCount = 0;
  let lastAt = null;
  let lastBuffer = null;

  function reset() {
    burstCount = 0;
    lastAt = null;
    lastBuffer = null;
  }

  function next(buffers, now = 0) {
    const ordered = Array.isArray(buffers)
      ? buffers
          .filter(buffer => buffer && Number.isFinite(buffer.duration) && buffer.duration > 0)
          .slice()
          .sort((a, b) => a.duration - b.duration)
      : [];

    if (!ordered.length) {
      reset();
      return null;
    }

    const timestamp = Number.isFinite(now) ? now : 0;
    if (lastAt === null || timestamp < lastAt || timestamp - lastAt > resetAfterMs) {
      burstCount = 0;
    }

    burstCount += 1;
    lastAt = timestamp;

    const stages = Math.min(buildSteps, ordered.length);
    let index;

    if (burstCount <= buildSteps || ordered.length === 1) {
      const stage = Math.min(burstCount, stages);
      index = stages <= 1
        ? 0
        : Math.round((stage - 1) * (ordered.length - 1) / (stages - 1));
    } else {
      const longTierStart = Math.min(
        ordered.length - 1,
        Math.floor((ordered.length - 1) * 0.7)
      );
      const tier = ordered.slice(longTierStart);
      const value = Number(random());
      let offset = Math.floor(
        Math.min(0.999999, Math.max(0, Number.isFinite(value) ? value : 0)) * tier.length
      );

      if (tier.length > 1 && tier[offset] === lastBuffer) {
        offset = (offset + 1) % tier.length;
      }
      index = longTierStart + offset;
    }

    const buffer = ordered[index];
    lastBuffer = buffer;
    return {
      buffer,
      duration: buffer.duration,
      burstCount,
      stage: Math.min(burstCount, stages),
      index,
      stages
    };
  }

  return { next, reset };
}
