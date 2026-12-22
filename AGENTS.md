# creatureworks

Realistic creatures, real and invented, built in code, with their motion and their sound. `GUIDE.md` is how one is made, from a few words to the viewer. Read the whole of it before you begin, and keep to its order.

- **What there is to it:** `creatures/<name>/` each creature, all of it that is its own: what it is (`creature.jsonc`), its body, coat and skin; a creature is added by adding its folder and by nothing else, and `tools/creatures.sh` checks the folders. `lib/` what other apps include (it imports nothing from the rest but what a creature says of itself, `creature.jsonc` and `skin.bk`; the rest may import from it), `bodies/` what bodies are made with, and the bodies of families, `acts/` what they do, `motion/` what makes motion of it, `sound/` what they sound like, `judge/` the measuring tools, `tools/` the shell scripts, `viewer/` the app they are seen in. The head of each file says what it does and what it takes.
- **Shell:** Git Bash, for every command (`bash tools/make.sh ...`). `tools/env.sh` says how programs are run; `bash tools/run.sh` runs a tool that has no `.sh`.
- **Find the tool first:** `bash tools/what.sh [words]` lists every tool there is by what it does. After any change to a body, a coat or a skin: `bash tools/near.sh <name>` (it from near by, all round, in seconds) and `bash tools/faults.sh <name>`. When a spot looks wrong, ask what it is (`bash tools/near.sh <name> <stop> <across> <down>`) before you change anything.
- **Look at your pictures.** Open each picture that a stage makes and say what is wrong with it before you go on. A judge that passes says that nothing measured is wrong, not that it is good.
- **Nothing is downloaded or copied:** no models, no motion capture, no picture in what ships. A new creature is not an old one changed a little.
- **Never loosen a judge** to make something pass.
- **The machine is shared.** Never start, stop or kill `bro.exe`, or any process that is not your own. One GPU job at a time. No window is opened: pictures come from headless runs.
- **Stay in this folder.** `../bro` and `../broworkshop` are read, not changed. If the engine stands in your way, say so in your report.
- **What is made is not kept in git** (`film/`, `maps/` but the `_read.json`s, `viewer/worn/`, `viewer/gone/`).
