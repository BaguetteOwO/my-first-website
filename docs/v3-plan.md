# v3: The Paper Theatre. Production plan

Status: built. v1 (live) and v2 stay as they are.
v3 lives on its own branch (`v3`) and its own address (`https://v3.abdulrahman-omnia.pages.dev`).

## 0. What was built differently from this plan

The rest of this file is the plan as it was written. Where the two disagree, this list and the code are right.

| Plan | Built | Why |
|---|---|---|
| Flat three-tone SVG props (section 7) | a lit paper shadow box: layered cut sheets with grain, a pale cut edge and soft shadows, drawn by `scripts/art/` into `art/*.webp` | the flat props had no art direction and were rejected |
| Real 3D with `perspective` (3.3, 8.2) | one scale per plane, worked out from its depth (`camera` in `js/scenes.js`) | same parallax, pictures stay sharp, no flattening traps |
| Pictures 600 KB in total (9) | about 1.9 MB, fetched one scene ahead of the guest | the new drawings weigh more |
| Own JavaScript 45 KB (9) | 56 KB before compression | the cue sheet and the theatre controls are larger than guessed |
| Scene change at most 1400 ms (9), cue times of section 5 | about 0.75 s in full view, 1.1 to 1.5 s with the curtain: the cue sheet is played at `PACE` 0.5, and a change is hurried when the guest already asks for the next | the planned times felt slow in the hand |
| Seal: crest `ع ♥ أ` as text | the same three signs as drawn outlines, in one line, pressed into the wax | as text they sat unevenly and touched |
| The shared title stays between scenes 3 and 4 | it is on both cards | each night is complete by itself |
| Clock heading on the sky | on a hanging cream sign | it could not be read over the moon |
| A heart between the two names in scene 1 | the two children stand between the names; the heart is in the finale | |
| Both names under the figure on a phone | above it, each on the side where that child sits | the flower bank needs the floor |
| `.light`, `.apron` layers | the spotlight belongs to the garden, the envelope is the first scene (`#gate`) | fewer layers |

---

## 1. The idea in one paragraph

The guest is sitting in a stage box. A gold frame and burgundy velvet curtains fill the screen and never leave. Behind them
is a toy theatre made of cut paper: flat painted pieces standing at different depths. Nothing scrolls. Each swipe is a
scene change: pieces slide into the wings, drop in on ropes, or rise from the floor while the camera drifts forward. The
story goes from a closed curtain, to a garden, to night, to the two celebrations, to the ticket window, to a curtain call.

**The feeling, scene by scene:** anticipation, tenderness, wonder, village joy, grandeur, a personal moment, gratitude.

## 2. Rules of the production

1. **One scene on stage.** Every other scene is `display: none`. Two exist together only during a scene change.
2. **The frame never moves.** Curtains, gold frame and floor edge are the fixed world. This is what makes it a theatre.
3. **Everything is paper.** Flat colour, a pale cut edge, one soft shadow. No glossy or realistic objects.
4. **Scenery is 3D, words are not.** All text, buttons and the form sit on a flat layer in front, so they stay sharp,
   selectable, and normal for keyboards and screen readers.
5. **One star per scene.** One thing moves at rest, everything else is still.
6. **No wording is added, removed or changed.** Section 6 says where every existing line goes.
7. **The invitation card is untouched**, and so are the children's faces. The photo may only be cut out, never altered.

## 3. The theatre (permanent parts)

### 3.1 Layers, front to back

| # | Layer | Contents | Moves? |
|---|---|---|---|
| 7 | Controls | music, play/stop the show, programme dots, toast | no |
| 6 | Frame | gold arch, top drape with fringe, crest `ع ♥ أ`, floor edge, footlights | no |
| 5 | Curtain | two velvet halves | open and close |
| 4 | Apron | the envelope and the card (in front of the curtain) | overture only |
| 3 | Script | text, buttons, clocks, form: flat, always sharp | slide and fade |
| 2 | Light | one spotlight, one darkness sheet | opacity and position |
| 1 | Set | the 3D paper scenery of the current scene | yes |

### 3.2 Framing

| | Phone, upright | Desktop and tablet, wide |
|---|---|---|
| Frame | 14 px gold pillars, 64 px drape on top | 6% carved pillars, 13% drape on top |
| Open curtain still visible | 22 px each side | 9% each side |
| Floor edge | 56 px, 5 footlights | 12%, 9 footlights |
| Space for words | 390 x 844 gives about 318 x 640 | 1440 x 900 gives about 900 x 640 |
| Smallest supported | 360 x 560 of visible height | 1024 x 600 |

The page itself never scrolls, so a phone's address bar never slides and the layout cannot jump.

### 3.3 Depth

Perspective is 1000 px. A piece at depth `z` is enlarged by `(1000 - z) / 1000`, so it looks its drawn size at rest.

| Plane | z | Scale | Use |
|---|---|---|---|
| Sky | -900 | 1.90 | painted backdrop |
| Far | -600 | 1.60 | hills, village, far arches |
| Middle | -300 | 1.30 | trees, houses, columns |
| Actors | 0 | 1.00 | the two children, window |
| Front | 120 | 0.88 | rose bushes, lantern rope |

The camera is one movement of the whole set: it starts at `-120` and settles at `0` (arrival), then drifts to `+30` while
the guest reads. Front pieces move more than the sky, which is the whole 3D effect. Every piece is drawn 25% wider than the
opening, so no edge ever shows.

### 3.4 Light

| Scene | Sky colours | Key light | Darkness at rest |
|---|---|---|---|
| Overture | closed wine velvet `#6b1d2b` | warm spot on the envelope | 35% |
| Couple | dawn `#fbe9d7` to `#f3c9bd` | soft, from top right | 0 |
| Clocks | night `#2a1430` to `#6b2740` | moon, top left | 0 |
| Henna | dusk `#5a2138` to `#d9814e` | lantern amber, from above | 0 |
| Wedding | ballroom `#f7ead0` to `#d9b06a` | chandelier, centre | 0 |
| RSVP | theatre lobby `#7a2434`, window `#fff3d6` | light from inside the window | 0 |
| Finale | dawn again, deeper rose | round spot on the two of them | 25% outside the spot |

The colours follow one day: dawn, night, dusk, gold, and back to dawn.

### 3.5 The curtain

- Two halves. Each is velvet folds (repeating gradient) with a gold fringe along the bottom.
- Opening: each half narrows towards its side, so the folds gather as real cloth does. 1500 ms,
  `cubic-bezier(.65,0,.25,1)`. The fringe follows 90 ms later.
- Closing is the same movement, faster: 1100 ms.
- It moves only three times in the whole show: start, finale, and "العودة للدعوة".

## 4. How the guest moves

| Input | Next scene | Previous scene |
|---|---|---|
| Phone | swipe up | swipe down |
| Mouse wheel, trackpad | down | up |
| Keyboard | Down, Page Down, Space | Up, Page Up |
| Dots ("programme") | any scene directly | |
| Arrow cue at the bottom | tap | |

- A scene change lasts at most 1400 ms. One further swipe made during it is remembered; more are ignored.
- A trackpad keeps sending movement after the fingers lift, so a new step needs 250 ms of silence first.
- Anything taller than its space scrolls inside its own panel. A swipe changes scene only if that panel was already at
  its end when the finger went down, so nobody leaves the form by accident.
- **The show plays by itself**, as the tour does now: overture 6 s, couple 7 s, clocks 7 s, henna 9 s, wedding 9 s. It
  stops at the ticket window, waits as long as needed, and goes on 4 s after the reply is sent.
- Any touch, wheel or key gives control to the guest. The button restarts it (its label is already "تشغيل العرض").

## 5. The scenes

Times are milliseconds from the start of the scene change. "In" pieces start off stage.

### Scene 0. Overture: the closed curtain

**Set:** closed curtain. The wine envelope with the gold seal floats in front of it, in a spotlight.
**At rest:** the envelope breathes 8 px up and down.
**Words:** بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ (on the drape), دعوة خاصة (on the envelope), المس الظرف لفتح الدعوة.

| Time | Cue |
|---|---|
| 0 | Tap. Music starts at 0:25 with a 1.8 s fade. House lights dim to 55% (500) |
| 0 | Seal cracks, its halves fall (560) |
| 90 | Flap swings open, lining shows at the half-way point (640) |
| 460 | Card rises out of the pocket (700) |
| 1160 | Card comes forward to full size, envelope falls away (920) |
| 1700 | A few petals and gold flecks around the card |
| 2080 | Still. "انزل لاكتشاف الحكاية" appears |

**Leaving:** the card flies up into the drape (600), then the curtain opens (from 350, 1500). This is the biggest moment of
the show. It is why the card is shown *in front of* the closed curtain instead of on the stage.

### Scene 1. The couple: the rose garden

**Set**

| Plane | Piece |
|---|---|
| Sky | dawn gradient, two paper clouds |
| Far | low hills, a small dome and palm skyline |
| Middle | rose arbour (arch) with climbing painted roses, one tree each side |
| Actors | **the two children as one paper figure**, cut from the photo with a 10 px cream paper border |
| Front | two rose bushes (our painted roses), hiding where the photo ends |

**Star at rest:** the bushes sway 1.5 degrees.
**Words:** بكل الحب ندعوكم لمشاركتنا فرحتنا, then عبدالرحمن with نجل الأستاذ / بليغ حمدي حامد, a heart, and أمنية with
كريمة المرحوم الأستاذ / عصام محمد الفرنساوي. On a phone: names side by side under the figure. Wide: one name each side.

| Time | Cue |
|---|---|
| 350 | Curtain opens (1500). Camera -120 to 0 (1900) |
| 900 | Hills and arbour already standing. Trees slide in from both wings (900) |
| 1200 | The figure rises from the floor and tips upright, like a pop-up book: `rotateX(-80deg)` to 0 (800, slight overshoot) |
| 1500 | Bushes rise in front (600) |
| 1800 | Line of invitation fades in (400) |
| 2000 | Names are written right to left (900), parents follow (400) |

(When reached from a later scene the curtain is already open: start the same list at 900.)

### Scene 2. The clocks: night

**Set**

| Plane | Piece |
|---|---|
| Sky | night gradient, paper moon, 24 cut stars |
| Far | rooftops with a few lit windows |
| Middle | two cloud strips |
| Script layer | **two wooden clock boards hanging on ropes**, with the rolling number wheels |

**Star at rest:** the seconds wheel.
**Words:** The Countdown, نقترب من أجمل يومين, لحظات ونبدأ حكاية جديدة، ونفرح بوجودكم معانا., ليلة الحنة 16 يناير 2027,
ليلة الزفاف 20 يناير 2027, يوم / ساعة / دقيقة / ثانية. Phone: boards one above the other on the same ropes. Wide: side by side.

| Time | Cue |
|---|---|
| 0 | Garden pieces slide to the wings (600), the figure folds down (500) |
| 250 | Night sky rolls down over the dawn sky like a painted cloth (900) |
| 700 | Moon rises (800), stars appear in three groups (300 each) |
| 800 | First board drops on its ropes, bounces once, sways to rest (1000) |
| 950 | Second board, the same (1000) |
| 1000 | Heading fades in (400) |

### Scene 3. Henna night: the village street

**Set**

| Plane | Piece |
|---|---|
| Sky | dusk gradient |
| Far | Upper Egypt skyline: low houses, palms, a pigeon tower |
| Middle | two decorated house fronts, one each side, with patterned bunting across |
| Front | a rope of five paper lanterns |

**Star at rest:** lanterns swing 2 degrees, each a little out of step.
**Words (on a hanging cloth banner):** The Celebration, تفاصيل فرحتنا, ليلة الحنة, السبت 16 يناير 2027,
أمام منزل العريس بأسيوط، ابنوب، الصفصافة، خلف المعهد الديني., مزمار الطبل البلدي, button أضف إلى التقويم.

| Time | Cue |
|---|---|
| 0 | Clock boards are pulled up (600). Moon sets (500) |
| 300 | Dusk sky rolls down (900) |
| 500 | Houses slide in from both wings (900) |
| 900 | Lantern rope drops and swings (900); lanterns light one after another (120 apart) |
| 1000 | Banner unrolls downwards (700), words follow (400) |

### Scene 4. Wedding night: the ballroom

**Set**

| Plane | Piece |
|---|---|
| Sky | gold wall with tall arched windows |
| Far | a row of arches |
| Middle | two columns with rose garlands, drapes between them |
| Front | a large paper chandelier |

**Star at rest:** the chandelier's candles flicker softly (opacity only).
**Words (on a framed board):** The Celebration and تفاصيل فرحتنا stay in place from scene 3, because both nights share that
title. Then ليلة الزفاف, الأربعاء 20 يناير 2027, قاعة كابيتال بالاس، قاعة أوبرا، نادي السكة الحديد، مدينة نصر، القاهرة.,
buttons افتح الموقع على Google Maps and أضف إلى التقويم.

| Time | Cue |
|---|---|
| 0 | Lanterns are pulled up (500), houses part to the wings (800), banner rolls up (400) |
| 300 | Gold wall is revealed behind the houses as they part (no movement of its own) |
| 500 | Columns slide in (800) |
| 700 | Chandelier descends and settles (1000); candles light from the centre outwards (80 apart) |
| 1000 | Board turns over to face us: `rotateY(90deg)` to 0 (600), words follow (300) |

### Scene 5. RSVP: the ticket window

**Set:** wine lobby wall with gold moulding. In the middle, a ticket booth with an arched window lit from inside and a small
striped awning. Rose pots left and right.
**Star at rest:** nothing. The guest is working here, so everything is still and the show's button is hidden.
**Words:** A Little Note From You, أكد حضورك, ردّكم هيساعدنا نجهز كل تفصيلة عشان نفرح بيكم., then the whole form exactly
as it is now, on a paper slip lying on the counter. The slip scrolls inside the window if it is taller than the screen.

| Time | Cue |
|---|---|
| 0 | Chandelier up (500), columns out (700) |
| 250 | Lobby wall slides in from the left as one piece (900) |
| 800 | Window lights up (400) |
| 950 | The slip slides out across the counter towards us (600) |

**After sending:** the slip slides back in (400). The window "stamps" (seal, 600), and a **ticket** slides out (700) with
the guest's name, the nights and number of people they chose, and the existing thank-you line. It uses only words already
on the site. "تعديل الرد" brings the slip back with everything still filled in.
**If sending fails:** the slip stays and shows the same messages as today.

### Scene 6. Finale: the curtain call

**Set:** the garden of scene 1 in deeper rose light, now with garlands. The two children stand centre, in a round spotlight.
**Star at rest:** falling petals (the only other scene that has them, and nothing lies underneath).
**Words:** عبدالرحمن ♥ أمنية, وبدأت أجمل حكاية ♥, اللهم اجعلها بداية عمر مليانة حب وسعادة وراحة بال., buttons شارك الدعوة
and العودة للدعوة, and بكل الحب · 2027 on the floor edge.

| Time | Cue |
|---|---|
| 0 | Curtain closes over the lobby (1100). Sets change behind it, unseen |
| 1150 | Curtain opens again (1300). The figure is already standing |
| 1700 | Spotlight narrows onto them (700), petals begin |
| 2000 | Names are written (900), words follow (400), buttons last (300) |

**"العودة للدعوة":** curtain closes, the card comes back down in front of it. Music keeps playing.

## 6. Where every existing line goes

All wording is listed under its scene above. Also kept: the form's labels, placeholders, errors and four thank-you lines
(scene 5), the share messages, and the labels of the music and show buttons. Nothing is left over and nothing is new.

## 7. Props to make

| Prop | How | For |
|---|---|---|
| Gold frame, drape, crest, floor, footlights | SVG, drawn in code | all |
| Curtain halves, fringe | CSS gradients, one SVG edge | all |
| Envelope, seal, card | existing (v2 envelope, unchanged card) | 0 |
| **Paper figure of the two children** | traced outline over the photo, 10 px cream edge | 1, 6 |
| Roses: bush, arbour, garland, pot | the four painted rose cuttings from v2 | 1, 4, 5, 6 |
| Hills, dome and palm skyline, trees, clouds | SVG | 1, 6 |
| Moon, stars, rooftops | SVG | 2 |
| Clock boards and ropes | CSS, existing number wheels | 2 |
| Village houses, pigeon tower, bunting, lanterns | SVG | 3 |
| Windows, arches, columns, chandelier | SVG | 4 |
| Lobby wall, booth, awning, slip, ticket | SVG and CSS | 5 |

**Drawing style for every SVG:** three flat tones per object (light, body, shade), a 3 px pale edge, rounded corners, one
shadow shape drawn in, no outlines, no gradients except skies. Roses stay the only painted element: they are the
jewellery, the paper is the dress.

## 8. Code structure

| File | Job | New? |
|---|---|---|
| `index.html` | theatre shell and seven `<section class="scene">` | rewritten |
| `css/theatre.css` | tokens, frame, curtain, layers, controls | new |
| `css/scenes.css` | one block per scene | new |
| `css/form.css` | slip, ticket, fields | from v2 |
| `js/director.js` | which scene is on, scene changes, queue | new |
| `js/cues.js` | plays a cue list | new |
| `js/input.js` | swipe, wheel, keys to next / previous | new |
| `js/scenes.js` | the cue lists of section 5, as data | new |
| `js/showtime.js` | the show playing by itself, pausing at the form | replaces `slideshow.js` |
| `js/curtain.js`, `js/envelope.js` | curtain; opening of the envelope | new; adapted |
| `js/countdown.js`, `petals.js`, `music.js`, `calendar.js`, `phone.js` | as they are | kept |
| `js/rsvp.js` | same form logic, plus filling in the ticket | small change |
| `functions/`, `google-sheets/` | RSVP and song | untouched |
| `art/*.svg`, `art/*.webp` | props | new and from v2 |

Removed: `js/stack.js`, `js/slideshow.js` and all sticky stacking.

### 8.1 Shell

```html
<body class="act-closed">
  <div class="house">
    <div class="set" id="set" aria-hidden="true">      <!-- 3D scenery, decorative -->
      <div class="world" data-scene="couple" hidden>
        <img class="piece sky"  src="art/couple-sky.svg"   alt="">
        <img class="piece far"  src="art/couple-hills.svg" alt="">
        <img class="piece mid l" src="art/tree.svg" alt=""> ...
      </div>
    </div>
    <div class="light"></div>
    <main class="script">                              <!-- real content, flat -->
      <section class="scene" id="couple" data-title="العروسان" hidden> ... </section>
    </main>
    <div class="curtain"><i class="half right"></i><i class="half left"></i></div>
    <div class="apron"> envelope and card </div>
    <div class="frame" aria-hidden="true"></div>
  </div>
</body>
```

### 8.2 Depth

```css
.house { position: fixed; inset: 0; overflow: hidden; background: var(--wine-deep); }
.set   { position: absolute; inset: 0; perspective: 1000px; perspective-origin: 50% 55%; }
.world { position: absolute; inset: 0; transform-style: preserve-3d; }
.piece { position: absolute; transform: translateZ(var(--z)) scale(calc((1000 - var(--d)) / 1000)); }
.sky { --z: -900px; --d: -900; }
.far { --z: -600px; --d: -600; }
.mid { --z: -300px; --d: -300; }
```

**Never** put `opacity`, `filter`, `overflow` or `clip-path` on `.world`: each of them flattens its 3D. Darkness comes from
`.light`, in front of the set. Moving a piece uses the separate `translate` and `rotate` properties, so its depth stays.

### 8.3 Cue player

```js
// A cue: [element, keyframes, start, duration, easing]
export function play(cues, { reduced }) {
  const runs = cues.map(([el, frames, at, ms, easing = 'cubic-bezier(.2,.7,.1,1)']) =>
    el.animate(frames, { delay: reduced ? 0 : at, duration: reduced ? 1 : ms, easing, fill: 'both' }));
  return Promise.all(runs.map((run) => run.finished));
}
```

Finished cues are cancelled when their scene leaves, so nothing from an old scene can keep running.

### 8.4 Director

```js
export function createDirector(scenes, { play, onChange }) {
  let at = 0, busy = false, wanted = null;
  async function goTo(n) {
    if (!scenes[n] || (n === at && !busy)) return;
    if (busy) { wanted = n; return; }            // remember one request, the latest
    busy = true;
    const from = scenes[at], to = scenes[n];
    try {
      await to.ready();                          // its pictures are decoded first, with a 2.5 s limit
      to.show();
      await Promise.all([play(from.exit(to)), play(to.enter(from))]);
      from.hide();                               // display: none, cues cancelled
      at = n;
      onChange(n);
    } finally { busy = false; }
    if (wanted !== null) { const next = wanted; wanted = null; goTo(next); }
  }
  return { goTo, next: () => goTo(at + 1), back: () => goTo(at - 1), get at() { return at; } };
}
```

### 8.5 Special cases

- **Reduced motion:** no camera, no flying pieces. Scenes change with a 250 ms fade of the light layer.
- **No JavaScript:** sections shown one under another as a normal page, with the card on top.
- **Phone keyboard:** the focused field scrolls to the upper third of the slip.
- **Phone on its side:** wide framing with a smaller drape. The figure and the words sit side by side.
- **Screen readers:** after each change, focus moves to the new scene's heading. Scenery is hidden from them.
- **Slow connection:** scene *n + 1* loads while scene *n* is on. If pictures are late, the words still appear on time.

## 9. Limits it must stay within

| | Limit |
|---|---|
| Pieces moving at the same time | 7 |
| Pictures in total, without card and song | 600 KB |
| Own JavaScript | 45 KB |
| Animated properties | transform, translate, rotate, opacity |
| Longest scene change | 1400 ms. The two curtain moments are longer: about 3 s each |
| Things moving at rest | 1 per scene, 0 at the form |

## 10. Build order

Each step ends online at the v3 address, and you decide whether the next one starts.

| Step | Contents | You should be able to say |
|---|---|---|
| 1 | Theatre, curtain, envelope, garden with the paper figure, swipe between them | "It feels like a theatre" |
| 2 | Night with the clocks, henna street, ballroom | "Each place has its own mood" |
| 3 | Ticket window, form, ticket, Google Sheet | "A reply arrives in my sheet" |
| 4 | Finale, show playing by itself, reduced motion, small phones | "I would send this to guests" |

Step 1 starts with the riskiest prop: the paper figure. If its edge does not look like a clean paper cut-out, the garden
uses the photo in an oval paper frame instead.

## 11. Risks

| Risk | Answer |
|---|---|
| Code-drawn scenery looks childish | three-tone style, few large shapes, roses for richness; judged by you after step 1 |
| 3D is slow on old phones | at most 7 moving pieces; if a change drops below 45 frames a second, the camera move is switched off |
| Guests do not realise they can swipe | arrow cue, programme dots, and the show plays by itself |
| Form inside a window on a small phone | the slip scrolls by itself and leaving needs a fresh swipe |
| Test replies reach the real sheet | v3 uses the same sheet as v2, so test rows must be deleted |

## 12. Decisions I made, which you can overrule

1. The card is read in front of the **closed** curtain, then the curtain opens. (In my first pitch it opened before.)
2. Swipe is **vertical**, because people already expect that on an invitation.
3. The two nights are **two separate scenes**, no longer two cards side by side.
4. No extra sound effects. Only your song.
5. The finale **closes the curtain on the ticket window and reopens** on the two children, as a real curtain call.
