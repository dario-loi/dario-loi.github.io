---
title: "On note-taking"
description: "How I take notes in lectures: pen and paper for math, Markdown and pandoc for theory."
date: 2024-03-13
tags: ["Notes", "Study"]
draft: true
---

## Note-taking

### First steps

As an undergraduate, I spent far too long working out how to take notes. It started with simple pen-and-paper, but soon moved onto LaTeX. I got so good with it that I was capable of taking complex notes in real-time (resulting in a book-like document for the Operating Systems course that is still around, and can be found [here](https://github.com/Sapienza-ACSAI/Systems-And-Networking-U1/blob/main/notes_dario/sys_I.pdf)). 

I was proud of my notes, but I soon realized that I was putting way more effort into configuring my note-taking system than actually taking notes, let alone taking the time to review them! This made me search for a solution that was less structured, and more focused on the content.

### Obsidian

I then started using [Obsidian](https://obsidian.md/), which yeah, is way more easy-going than LaTeX, but it also comes with a lot of advice on how notes should be taken. 

Lately, youtube, reddit and the internet in general have been full of video essays about how Obsidian will change your life, how it acts effectively as a second brain, and how it will make you a better person, and so on.

This kind of [cultish](https://en.wikipedia.org/wiki/Cargo_cult_programming) behavior is the *antithesis* of productivity, and it's unfortunately something that happens too often when a bunch of software engineers all get together around the new shiny thing. In practice, My notes ended up scattered, unstructured, and hyperlinked, because that is how Obsidian is built to be used. It gets you to follow its formula and makes you think that by doing so you're building something extraordinary when really all that is happening is that you're losing a coherent view of the material.

Obsidian fits some use cases.

### Plain notes

After having finished my bachelor, and being faced with challenging masters degree courses (like Robotics), I realized that for serious courses, plain notes are enough. Notes are a way to remember what was taught in class that morning, or what you talked about in a meeting with your colleagues, or what scattered ideas are currently sitting in your brain as you're coding your next project.

Notes are for remembering what was taught. Plain notes do that.

### My setup now

I went back to pen and paper for math-heavy courses. Sketching that fast on a screen needs an expensive tablet. There is also actual [research](https://doi.org/10.3389/fpsyg.2023.1219945) that suggests that physically writing things down helps you remember them better.

For more theoretical courses, I just use simple markdown files, I split course units in chapters (which are separate `.md` files) and then stitch them together in a LaTeX-looking PDF using `pandoc`. With a simple `Makefile` I can compile the notes in a matter of seconds, and the setup is so simple that I don't get caught up on adding magical plug-ins or themes to my note-taking system.

If you're a student like me, I suggest you take my advice, write your notes on paper, use clay tablets for all I care! but do not think that what's stopping you from achieving more in your studies is a fancier, more complex note-taking system. Spend your time reviewing notes. 
