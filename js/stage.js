// The stagehands: they show, play and hide scenes for the director. At rest exactly one scene exists on the page.

const PICTURES_MS = 500;       // pictures later than this must not hold up the show
const CARD_HEAD_START = 120;   // the card is already flying when the curtain begins to open
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function createStage(scenes, { player, curtain, reduced }) {
  // Pictures are loading="lazy", so a hidden scene costs nothing. This fetches them and waits until they can be painted.
  // A picture marked data-only="finale" is fetched for that scene alone.
  const pictures = ({ world, id }) => [...(world?.querySelectorAll('img') ?? [])]
    .filter((img) => (img.dataset.only ?? id) === id)
    .map((img) => { img.loading = 'eager'; return img.decode().catch(() => {}); });
  const ready = (scene) => Promise.race([Promise.all(pictures(scene)), wait(PICTURES_MS)]);

  function show(scene) {
    const { world, words, under, id } = scene;
    if (world) {
      world.classList.toggle('is-under', !!under);
      world.classList.toggle('is-over', !under);
      world.classList.toggle('is-finale', id === 'finale');
      world.hidden = false;
    }
    words.hidden = false;
    (words.matches('.scroller') ? words : words.querySelector('.scroller'))?.scrollTo(0, 0);
  }

  function settle({ world }) { world?.classList.remove('is-under', 'is-over'); }

  function hide(scene) {
    if (scene.world) scene.world.hidden = true;
    scene.words.hidden = true;
    player.clear(scene);       // after hiding, so nobody sees the pieces jump back to their places
  }

  async function change(a, b) {
    const old = scenes[a], next = scenes[b];
    if (a === 0) {                                              // the curtain is still closed
      const leaving = player.play(old, old.exit({}));
      await ready(next);
      show(next);
      await Promise.all([
        leaving,
        wait(reduced ? 0 : CARD_HEAD_START).then(() => Promise.all([curtain.open(), player.play(next, next.enter({ live: false }))])),
      ]);
      hide(old);
    } else if (old.curtain || next.curtain) {                   // the sets are changed behind the curtain
      await Promise.all([curtain.close(), player.play(old, old.exit({}))]);
      hide(old);
      await ready(next);
      show(next);
      await Promise.all([b === 0 ? null : curtain.open(), player.play(next, next.enter({ live: false }))]);
    } else {                                                    // in full view
      // The old scene answers at once, even if pictures are still on their way. Only a scene that is taken away from in
      // front of the next one has to wait until there is something behind it.
      const reveal = !!next.under;
      if (reveal) await ready(next);
      const leaving = player.play(old, old.exit({ reveal }));
      if (!reveal) await ready(next);
      show(next);
      await Promise.all([leaving, player.play(next, next.enter({ live: true }))]);
      hide(old);
    }
    settle(next);
    if (scenes[b + 1]) ready(scenes[b + 1]);                    // have the following scene ready to paint while this one is read
  }

  // With a mouse, the scenery leans a little towards the pointer: near pieces more than far ones.
  if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const planes = [...new Set(scenes.flatMap(({ world }) => (world ? [...world.querySelectorAll('.plane')] : [])))]
      .map((el) => ({ el, near: 1000 / (1000 + Number(el.dataset.depth)) }));
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      for (const { el, near } of planes) {
        if (!el.parentNode.hidden) el.style.translate = `${(-x * 15 * near).toFixed(2)}px ${(-y * 6 * near).toFixed(2)}px`;
      }
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.003 ? requestAnimationFrame(step) : 0;
    };
    addEventListener('pointermove', (e) => {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
  }

  async function prepareAll() {
    for (const scene of scenes) await Promise.all(pictures(scene));
  }

  function hurry(on) {
    player.hurry(on);
    curtain.hurry(on);
  }

  return { change, hurry, prepareAll };
}
