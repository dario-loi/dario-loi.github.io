---
title: "StemSep"
description: "A web app and command line tool that splits a song into vocals, drums, bass, guitar, piano, and other stems. A demo runs on Hugging Face Spaces."
date: 2025-04-05
context: "Open source, Apache 2.0"
tags: ["Python", "Audio", "Gradio"]
featured: true
stars: 23
links:
  - { label: "Live demo", href: "https://huggingface.co/spaces/Neervana/stemsep", icon: external }
  - { label: "Code", href: "https://github.com/dario-loi/stemsep", icon: code }
  - { label: "Docker image", href: "https://hub.docker.com/r/darioloi/stemsep", icon: download }
cover: ./stemsep.webp
coverAlt: "The StemSep web interface: upload, link, and model inputs on the left, with six stem players and the original track on the right."
---

StemSep splits a song into separate stems: vocals, drums, bass, guitar, piano, and the rest. You can upload a file, paste a YouTube (or other yt-dlp) link, or pass a Spotify track link, which it matches to a YouTube upload. Four models are available: Demucs v4 and BS-RoFormer with six stems each, a fine-tuned four-stem Demucs, and a karaoke BS-RoFormer model that separates vocals from the instrumental. You can play each stem right in the browser or download all of them together as a single zip file.

A demo runs on [Hugging Face Spaces](https://huggingface.co/spaces/Neervana/stemsep). Uploads work there, while YouTube and Spotify links often fail because YouTube blocks downloads from cloud servers. Locally, the Docker image runs on either CPU or NVIDIA GPU with a single command, and the `stemsep` CLI handles batch jobs and scripts from the terminal.
