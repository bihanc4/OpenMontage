# CinemaFlow direction

## Appearance

Start from the bundled scene.js. Compare at matched poses with Hera.png and QA.jpg. Keep the original 12 by 12 diffuse variation, subtle bevels, ambient contact shading, environmental reflections, shadows and selective depth of field. Preserve the random seed and order of random calls when matching an existing cut. Avoid extra film grain. If a user requests cleaner color, test a small reduction in texture variation on a still before flattening the materials. Keep the approved look when changing only the camera.

Build identity into geometry. Zeus has white layered hair, a tapered beard, blue eyes, a white drape and lightning. Hera wears purple with peacock details and a jeweled crown. Poseidon carries a trident and wears sea-green armor and coral. Athena has a crested helmet, spear and owl shield. Thetis has turquoise hair, shells and moving water. Briareus uses layered crowned heads and staggered hands. These are examples for recurring roles. Use supplied art for new roles. Keep silhouettes distinct when reduced to phone size.

## Movement

- Give each character an objective. Let eyes lead a head turn, let shoulders follow, rotate the hips and move the center of mass over the support foot. Offset these by a few frames. Animate separate brows, lids, pupils and mouth. Use blinks at changes of thought. Keep subtle breathing secondary.
- Show the whole action in a medium or wide frame. During a strike, load the back leg, accelerate the prop, plant the front foot, let the torso follow, settle cloth and hair last. A planted foot stays fixed in world coordinates. Parent the weapon to the hand and verify grip alignment. For a release, detach at the evaluated world transform and let gravity and contact control the object.
- Use clear physical verbs. In the sample Zeus steps and raises lightning, Hera tightens a chain, Poseidon drives down a trident, Athena braces behind a shield, Thetis lifts water, and the giant prepares a blow but sits. Make these actions legible with muted sound. Avoid a row of standing figures turning their heads.
- Check beard against collar, clasp, wrists and props at maximum lean. Check knees against skirts, loose hair against shoulders, weapon tips against the floor and handoffs on either side of release. Use separate skirt and torso pivots and a neck pivot that carries the chin forward. Check inter-character intersections visually.

## Camera

Use the world-space keys in frame(). Each row gives seconds, camera XYZ and target XYZ. Keep times sorted with an end key beyond the last sampled time. Use a single perspective camera. Build depth with foreground edges, the acting plane and a distant landmark.

Start a move early enough to arrive on the stressed word. A typical accent lasts 0.7 to 1.5 seconds with at least 0.4 seconds to read the result. Vary pacing with the performance. Push toward a chain or expression, pull back to reveal scale, track a step or transfer attention with a whip in the direction of the gaze. Lock all channels through important contact. Use short roll only for force. Match motion direction and brightness through concealed joins. Reserve strong blur for peak velocity.

Sample landmarks in seconds

| Interval | Camera intent |
|---|---|
| 0–4.16 | Low approach to Zeus, face push and rising reveal |
| 4.16–9.46 | Travel between three gods, then reveal the group |
| 9.46–17.56 | Dive into the chain, return to Zeus and settle on his reaction |
| 17.56–23.8 | Descend through water, follow the gesture upward |
| 23.8–29 | Rise to the faces and pull out for the arms |
| 29–35.51 | Reaction, fist detail, then wide hold as the giant sits |
| 35.51–40.83 | Track the reactions and reveal the dropped chain |

The example hides seven stage changes. For each new join coordinate the stage switches, repeated key times, whips list, blur windows and window.frame blend times. Match the travel direction across the join. Inspect frames at offsets −10, −2, 0, +2, +10. Do not carry these seven times into unrelated stories.
