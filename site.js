const steps = {
  dashboard: ["Morning Run dashboard", "See the latest run and identify checks that need attention."],
  systems: ["Systems workspace showing simulated memory checks", "Open a system workspace to review targets and their results."],
  history: ["Previous infrastructure health runs in History", "Review a previous run and compare its results with the current run."],
};

const image = document.querySelector("#demo-image");
const caption = document.querySelector("#demo-caption");
const controls = [...document.querySelectorAll("[data-step]")];
for (const control of controls) {
  control.addEventListener("click", () => {
    const step = control.dataset.step;
    image.src = new URL(`./media/${step}.webp`, document.baseURI);
    [image.alt, caption.textContent] = steps[step];
    for (const sibling of controls) {
      sibling.setAttribute("aria-pressed", String(sibling === control));
    }
  });
}

async function updateReleaseLink() {
  try {
    const response = await fetch(new URL("./release.json", document.baseURI));
    if (response.ok) {
      const release = await response.json();
      if (release.download) {
        const url = new URL(release.download);
        if (url.protocol === "https:" && url.hostname === "github.com" && url.pathname.includes("/releases/download/")) {
          const link = document.querySelector("#release-link");
          link.href = url.href;
          link.textContent = "Download Windows installer ↓";
          document.querySelector("#release-status").textContent = `Version ${release.version} · Windows x64`;
        }
      }
    }
  } catch {
    // The installation guide is also usable when the site is opened from disk.
  }
}

updateReleaseLink();
