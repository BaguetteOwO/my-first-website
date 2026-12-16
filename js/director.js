// Decides which scene is on. It knows nothing about pictures: `change(from, to)` does the visible work.
// One scene change at a time. A request made during a change is remembered (only the latest), the change under way is
// hurried along, and the request is played as soon as it is done.

export function createDirector(count, { change, hurry = () => {}, onStart = () => {}, onChange = () => {} }) {
  let at = 0;
  let going = null;            // the scene we are on the way to, or null when nothing is moving
  let wanted = null;

  async function goTo(n) {
    if (!Number.isInteger(n) || n < 0 || n >= count) return;
    if (going !== null) {
      wanted = n;
      if (n !== going) hurry(true);
      return;
    }
    if (n === at) return;
    going = n;
    onStart(n);
    try {
      await change(at, n);
    } finally {
      at = n;
      going = null;
      hurry(false);
    }
    onChange(n);
    const then = wanted;
    wanted = null;
    if (then !== null) await goTo(then);
  }

  // During a change, "next" means the one after the scene we are on the way to.
  const base = () => going ?? at;
  return {
    goTo,
    next: () => goTo(base() + 1),
    back: () => goTo(base() - 1),
    get at() { return at; },
    get moving() { return going !== null; },
  };
}
