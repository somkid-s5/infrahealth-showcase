# InfraHealth — Public Showcase

**Try the Windows infrastructure health-check experience in your browser**

![InfraHealth showcase cover](assets/readme/cover.svg)

[Live showcase](https://somkid-s5.github.io/infrahealth-showcase/) · [Interactive demo](https://somkid-s5.github.io/infrahealth-showcase/#demo) · [Thai documentation](README.th.md)

## Overview

The public website for InfraHealth presents the desktop application's read-only check workflows through an interactive demo, screenshots, short videos and installation documentation. It is a static demonstration site, not the desktop check engine.

The current release metadata identifies **v1.1.4 Public Preview** for Windows x64. The installer is unsigned and clean-machine installation has not yet been verified.

## Features

- Browser-based demo of three sample checks.
- Overview of memory, Active Directory, Oracle, hardware, SSH, SFTP and HTTP check families.
- Installation and first-run guidance.
- Short clips and a 52-second product walkthrough.
- Release metadata maintained in [release.json](release.json).

## Product screenshots

| Morning round | Systems | History |
| :---: | :---: | :---: |
| [![Dashboard](media/dashboard.webp)](media/dashboard-clip.mp4) | [![Systems](media/systems.webp)](media/systems-clip.mp4) | [![History](media/history.webp)](media/history-clip.mp4) |

The cover uses the current public landing page. All application media uses demonstration data. The installed app starts with an empty configuration.


<!-- readme-gallery:start -->
## Live website screenshots

Captured from the public website by the repository screenshot workflow.

### Public showcase

![Public showcase](assets/readme/screenshots/home.png)

<!-- readme-gallery:end -->

## Tech stack

Static HTML, CSS and JavaScript, GitHub Pages, Python/Pillow and imageio-ffmpeg for media generation.

## Getting started

[Download the public preview](https://github.com/somkid-s5/infrahealth/releases/tag/v1.1.4-preview) and follow the [Windows quick-start guide](docs/quick-start.html). Use read-only credentials appropriate to the target, and verify SSH/SFTP host fingerprints.

## Local development

```bash
python -m http.server 8080
```

Open http://localhost:8080. Relative paths support hosting beneath a GitHub Pages subdirectory.

To regenerate media from the existing sample screenshots, install Pillow and imageio-ffmpeg and run:

```bash
python scripts/render-media.py
```

## Related projects

[InfraHealth desktop application](https://github.com/somkid-s5/infrahealth) · [Engineering portfolio](https://www.smart-th.com)
