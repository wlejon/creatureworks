# creatureworks

Creatures built in code, with how they move, act and sound, and the tools an agent makes them with. An agent cannot see motion or hear: every motion and every sound is measured by a judge, and stills are looked at for shape, colour and light.

- [GUIDE.md](GUIDE.md): how a creature is made, from a few words to the viewer
- [AGENTS.md](AGENTS.md): what holds for any agent that works here
- [lib/README.md](lib/README.md): the creatures in any bro app's own world, alive and going where it sends them

What there is: `lib/` what other apps include; `bodies/` their shape and coat; `acts/` what they do; `motion/` what makes motion of it; `sound/` what they sound like; `pictures/` what the image model is asked; `judge/` the measuring tools; `tools/` the shell scripts; `viewer/` the app they are seen in; `tests/` the library's tests.

The viewer, from this folder:

    ../bro/build/Release/bro.exe . -- <creature>

It needs [bro](https://github.com/wlejon/bro) (built) and [broworkshop](https://github.com/wlejon/broworkshop) checked out beside this folder, Git Bash, `ffmpeg`, and, to make a new creature's pictures, the weights of Qwen-Image 2.1 (`../brodiffusion/weights/qwen-image-2.1`) and DSINE (`../brovisionml/weights/dsine`) with a 24 GB GPU.

What is made (skins, motion worked out, pictures) is not in git. The finished skins are in the dataset [wlejon/bro-assets](https://huggingface.co/datasets/wlejon/bro-assets).
