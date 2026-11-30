// How much of the VSL the visitor actually watched, carried into the lead (email + Monday).
// Module-level on purpose: the player and the forms live on the same page, and the
// value must survive React re-renders without threading props through the whole page.

const stats = {
  mounted: false, // a VSL player was rendered on this visit (only the /treats-vsl variant)
  playing: false, // playback reported at least once
  maxSeconds: 0, // furthest point reached in the video
  duration: 0, // full video length (reported by the player)
  sound: false, // the visitor turned the sound on
  ended: false, // reached the end at least once
};

export const markVslMounted = () => {
  stats.mounted = true;
};

export const noteVslProgress = ({ currentTime, duration, playing, muted, ended }) => {
  if (typeof currentTime === 'number' && currentTime > stats.maxSeconds) stats.maxSeconds = currentTime;
  if (typeof duration === 'number' && duration > 0) stats.duration = duration;
  if (playing) stats.playing = true;
  if (muted === false) stats.sound = true;
  if (ended) stats.ended = true;
};

export const getVslStats = () => ({ ...stats });

/**
 * What goes to Monday: `vsl` is a readable line, `vslSeconds` sorts the board.
 * Both are empty when the page had no VSL, so the (/treats) leads stay untouched.
 */
export const describeVsl = () => {
  if (!stats.mounted) return { vsl: '', vslSeconds: '' };
  const seconds = Math.round(stats.maxSeconds);
  if (!stats.playing || seconds === 0) return { vsl: 'לא ראתה (0 שניות)', vslSeconds: 0 };
  const total = Math.round(stats.duration);
  const pct = total ? Math.min(100, Math.round((seconds / total) * 100)) : null;
  const parts = [
    total ? `ראתה ${seconds} שניות מתוך ${total}` : `ראתה ${seconds} שניות`,
    pct !== null ? `(${pct}%)` : '',
    stats.sound ? 'עם סאונד' : 'בלי סאונד',
    stats.ended ? 'עד הסוף' : '',
  ].filter(Boolean);
  return { vsl: parts.join(' '), vslSeconds: seconds };
};

// dev only: lets a browser console read the tracker (window.__vslStats())
if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
  window.__vslStats = () => ({ ...getVslStats(), ...describeVsl() });
}
