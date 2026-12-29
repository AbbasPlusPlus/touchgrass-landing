/**
 * Watches how fast frames really arrive. When they keep coming late it takes the next step
 * towards drawing less. If even the last step leaves a slideshow (a computer with no working
 * graphics chip, say), it answers false: a still picture is better.
 */
export function keepPace(steps: (() => void)[]) {
  let seen = 0;
  let late = 0;
  let since = 0;
  let last = 0;
  let next = 0;
  let hopeless = 0;

  return () => {
    const now = performance.now();
    // First frame, or back from a pause: start counting afresh.
    if (!last || now - last > 2500) {
      last = since = now;
      seen = late = 0;
      return true;
    }
    if (now - last > 24) late++;
    last = now;
    seen++;
    if (seen < 90 && (seen < 5 || now - since < 1500)) return true;

    const average = (now - since) / seen;
    const struggling = late > seen / 2;
    seen = late = 0;
    since = now;
    // Pages stutter while they load, so one bad spell proves nothing. Four in a row do.
    hopeless = average > 110 ? hopeless + 1 : 0;
    if (hopeless >= 4 && next >= steps.length) return false;
    if (struggling && next < steps.length) steps[next++]();
    return true;
  };
}
