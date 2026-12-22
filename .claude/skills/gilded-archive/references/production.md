# Run the template

Resolve paths relative to the folder containing SKILL.md. Use a new writable episode directory. Work on the copied project, leaving skill assets untouched. Node 22.12+ or Node 24, npm, Chrome or Chromium with WebGL2, and FFmpeg with ffprobe, libx264, AAC and libass are needed for local rendering. The reference captions use Impact. Check font availability before finalizing. Use an available bold condensed font and inspect wrapping if Impact is unavailable.

From the skill directory run these commands, substituting a fresh absolute path. The parent directory must exist.

```sh
node scripts/new-project.mjs "PATH_TO_NEW_EPISODE"
cd "PATH_TO_NEW_EPISODE"
npm ci --ignore-scripts --no-audit --no-fund
```

The renderer includes bundled Three.js modules and uses puppeteer-core. If browser discovery fails set CHROME_PATH to the installed executable. Do not disable browser sandboxing. If the environment cannot execute local rendering, prepare the editable project and explain which render step remains. Do not claim an export without an output file.

## Reproduce or adapt

For the original example copy the original 40.829375-second narration into the episode as voice.mp3. No recording is bundled. Without it, preview and silent rendering default to the original timing. With new audio, put the user's actual recording at voice.mp3, converting with FFmpeg if necessary. Preserve spoken speed.

- scene.js contains the hall, sea, god(), giant rig, pose(), perform(), frame(), the camera path and checkFit(). For another episode revise all timed actions, stage visibility, camera keys and transitions. Fit the last key beyond the duration. Replace story-specific geometry, counts and contacts. Keep the root, torso, head, arm, hand, cape and leg controls separate.
- render.mjs samples the recording duration at 30 fps. Preview seconds can be supplied as arguments. The sample checks beard geometry against costume and arm meshes on visible Zeus and Poseidon at every frame. Extend checkFit for new cast and contact pairs. This is a targeted test, not a full physics simulation.
- finish.mjs contains the cue text with phrase starts and a final end marker, gold word accents and synthesized score. Replace these to match the episode. Adjust the audio buffer length, event times and caption timestamps for longer pieces. The included timestamp functions assume a short under one minute. Keep captions readable, clear of bottom controls and away from action. The script overwrites Captions.ass, Captions.srt and ElevenLabs.txt in the working copy.
- encode.mjs creates a clean narration cut, captioned mix and contact sheet. Work in a new folder for each approved revision because render and encode replace their own output files.

## Run and verify

```sh
node render.mjs 1 4.93 10.6 11.3 19.5 25.5 31.6 34 40
node render.mjs full
node encode.mjs
```

Adjust preview times to the new recording. Review test JPEGs before full export. Inspect opening, middle and landing of each major move plus frames around each transition. Check QA.jpg, render short intervals densely for fast motion, and compare the two tracks with ffprobe. The example has 1,225 frames over 40.833 seconds and 40.829 seconds of voice. Check peak levels and intelligibility. Report any test you could not run.

Deliver CinemaFlow.mp4 with captions, voice and score, Clean.mp4 with narration, Captions.srt and editable project as requested. Use a clearly named new directory when testing alternate looks.
