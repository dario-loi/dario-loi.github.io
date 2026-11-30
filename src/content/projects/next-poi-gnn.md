---
title: "Next-POI recommendation"
description: "A transformer-based hierarchical graph neural network for next point-of-interest recommendation, built in PyTorch Lightning for my M.S."
date: 2024-09-18
context: "M.S. project, Sapienza University of Rome"
tags: ["PyTorch Lightning", "Graph neural networks", "Recommendation"]
cover: ./next-poi-gnn.webp
coverAlt: "The model as a diagram. Seven inputs enter an embedding layer: the last visited place, the user, and the place at five coarser levels labeled G@2 to G@6. A block labeled GRN follows, with an attention box inside that also takes two small graphs. A feed-forward layer then outputs the next place at each level."
links:
  - { label: "Code", href: "https://github.com/dario-loi/foursquare", icon: code }
  - { label: "Report", href: "https://github.com/dario-loi/foursquare/blob/master/report/report.pdf", icon: paper }
---

This M.S. project is a transformer-based hierarchical graph neural network that predicts the next point of interest a user will visit. It is trained and tested on check-in sequences from the New York Foursquare dataset. The code is written in PyTorch Lightning.

It improves on prior methods by 2.3% top-1 and 13.7% top-20 accuracy. The repository holds the end-to-end training and evaluation code and the written report.
