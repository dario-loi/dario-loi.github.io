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

StemSep splits a song into separate stems: vocals, drums, bass, guitar, piano, and the rest. The input can be an uploaded file, a link from YouTube or any other site yt-dlp reads, or a Spotify track link, which is matched to a YouTube upload. Four models are available: Demucs v4 and BS-RoFormer with six stems each, a fine-tuned four-stem Demucs, and a BS-RoFormer model for karaoke that splits vocals from the instrumental. Each stem plays in the browser. All of them download together as one zip.

A demo runs on [Hugging Face Spaces](https://huggingface.co/spaces/Neervana/stemsep). Uploads work there, while YouTube and Spotify links often fail, since YouTube blocks downloads from many cloud servers. On your own machine, the Docker image starts it with one command, on an NVIDIA GPU or on the CPU. The `stemsep` command does the same work from a terminal, for scripts and batches of files.
