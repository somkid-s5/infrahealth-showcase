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

const runButton = document.querySelector("#sample-run");
const runStatus = document.querySelector("#sample-status");
const runResults = document.querySelector("#sample-results");
const sampleTargets = [
  { name: "Linux memory", state: "Healthy", detail: "40% available" },
  { name: "Windows memory", state: "Warning", detail: "82% used · warning above 80%" },
  { name: "HTTP status", state: "Healthy", detail: "HTTP 200" },
];

runButton.addEventListener("click", async () => {
  runButton.disabled = true;
  runResults.replaceChildren();
  runResults.hidden = true;
  runStatus.textContent = "Running simulated checks…";
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await new Promise((resolve) => setTimeout(resolve, 550));
  }
  for (const target of sampleTargets) {
    const row = document.createElement("li");
    const name = document.createElement("strong");
    const detail = document.createElement("span");
    name.textContent = target.name;
    detail.textContent = `${target.state} · ${target.detail}`;
    if (target.state === "Warning") detail.className = "sample-warning";
    row.append(name, detail);
    runResults.append(row);
  }
  runResults.hidden = false;
  runStatus.textContent = "Sample run complete. Two healthy checks and one warning.";
  runButton.disabled = false;
});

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
