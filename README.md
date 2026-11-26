<p align="center">
  <img src="media/social-preview.png" alt="InfraHealth Public Edition · a Windows console for infrastructure health checks" width="100%">
</p>

# InfraHealth Public Edition

Run on-demand, read-only infrastructure checks from one Windows console. Add your own targets, launch a **Morning Run**, then review findings and export the results.

**Windows 10 and 11 · x64 · Local run history**

| Explore | Get started |
| --- | --- |
| [Product showcase](index.html) | [Windows setup guide](docs/quick-start.html) |
| [Watch the 52-second walkthrough](media/walkthrough.mp4) | [Supported checks](#checks) |

The Windows installer will be linked from the showcase download section when the release is published.

## Checks

| Check | What you can review |
| --- | --- |
| Server Memory | Windows and Linux memory pressure and available memory |
| Active Directory | Domain controller availability and replication health |
| Oracle Database | Listener, database, tablespaces and optional host filesystem usage |
| Hardware | Management-controller health and visible component evidence |
| Service Checks | WebLogic runtime, SSH host and filesystem, SFTP file arrival, and HTTP API health, each as its own target |

## Preview

| Morning Run | Systems | History |
| --- | --- | --- |
| [![Morning Run dashboard](media/dashboard.webp)](media/dashboard-clip.mp4) | [![Systems workspace](media/systems.webp)](media/systems-clip.mp4) | [![Run history](media/history.webp)](media/history-clip.mp4) |

The screenshots, clips, and browser walkthrough use simulated targets. The showcase also lets you run three sample checks and review their results. The downloadable app opens with an empty configuration.

## First run

1. Install InfraHealth Public Edition and open **Configuration**.
2. Add a target and a read-only credential profile if the checker needs one.
3. Test the connection. Confirm the host fingerprint for SSH or SFTP targets.
4. Run the target to see its results, or open the dashboard and start a **Morning Run** for all enabled targets.

## Maintain this showcase

Serve the repo with a local static server, for example `python -m http.server 8080` from its root. The site uses relative paths for project hosting. Update `release.json` with the GitHub Releases installer URL when it is available.

The media renderer uses Python, Pillow, and imageio-ffmpeg. Run `python scripts/render-media.py` to rebuild the social card, tour, captions, and clips from the simulated screenshots.
