const steps = {
  dashboard: ["หน้าภาพรวมการตรวจรอบเช้า", "ดูผลตรวจรอบล่าสุดและหาชุดตรวจที่ต้องติดตาม"],
  systems: ["หน้าระบบพร้อมผลตรวจหน่วยความจำจำลอง", "เปิดหน้าระบบเพื่อดูเป้าหมายและผลตรวจของแต่ละรายการ"],
  history: ["รายการตรวจย้อนหลังในหน้าประวัติ", "เปิดผลตรวจรอบก่อนเพื่อเทียบกับผลล่าสุด"],
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const image = document.querySelector("#demo-image");
const caption = document.querySelector("#demo-caption");
const controls = [...document.querySelectorAll("[data-step]")];
let currentScreen = 0;

function showScreen(index) {
  if (index === currentScreen) return;
  currentScreen = index;
  const step = controls[index].dataset.step;
  image.src = new URL(`./media/${step}.webp`, document.baseURI);
  [image.alt, caption.textContent] = steps[step];
  for (const button of controls) {
    button.setAttribute("aria-pressed", String(button === controls[index]));
  }
}

image.addEventListener("load", () => {
  if (image.closest(".walkthrough").getBoundingClientRect().top >= window.innerHeight) return;
  image.classList.add("preview-change");
});
image.addEventListener("animationend", () => image.classList.remove("preview-change"));

for (const [index, button] of controls.entries()) {
  button.addEventListener("click", () => showScreen(index));
  button.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const next = (index + direction + controls.length) % controls.length;
    showScreen(next);
    controls[next].focus();
  });
}

const dialog = document.querySelector("#screen-dialog");
const expandedImage = document.querySelector("#expanded-image");
document.querySelector("#expand-screen").addEventListener("click", () => {
  expandedImage.src = image.src;
  expandedImage.alt = image.alt;
  dialog.showModal();
});

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      delete target.dataset.pending;
      target.dataset.shown = "";
      observer.unobserve(target);
    }
  });
  for (const region of document.querySelectorAll("[data-reveal]")) {
    if (region.getBoundingClientRect().top < window.innerHeight) continue;
    region.dataset.pending = "";
    observer.observe(region);
  }
}

if (!reducedMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  for (const region of document.querySelectorAll("[data-spotlight]")) {
    region.addEventListener("pointermove", (event) => {
      const bounds = region.getBoundingClientRect();
      region.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
      region.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
      region.dataset.lit = "";
    });
    region.addEventListener("pointerleave", () => { delete region.dataset.lit; });
  }
}

const runButton = document.querySelector("#sample-run");
const runStatus = document.querySelector("#sample-status");
const runProgress = document.querySelector("#sample-progress");
const runResults = document.querySelector("#sample-results");
const sampleTargets = [
  { name: "หน่วยความจำ Linux", state: "ปกติ", detail: "พร้อมใช้งาน 40%" },
  { name: "หน่วยความจำ Windows", state: "เฝ้าระวัง", warning: true, detail: "ใช้งาน 82% · เกินเกณฑ์เฝ้าระวัง 80%" },
  { name: "สถานะ HTTP", state: "ปกติ", detail: "HTTP 200" },
];

runButton.addEventListener("click", async () => {
  runButton.disabled = true;
  runResults.replaceChildren();
  runResults.hidden = false;
  runProgress.max = sampleTargets.length;
  runProgress.value = 0;
  runProgress.hidden = false;
  runStatus.textContent = "กำลังตรวจเป้าหมายจำลอง…";

  for (const target of sampleTargets) {
    if (!reducedMotion.matches) {
      await new Promise((resolve) => setTimeout(resolve, 480));
    }
    const row = document.createElement("li");
    const name = document.createElement("strong");
    const result = document.createElement("span");
    const detail = document.createElement("small");
    const dot = document.createElement("i");

    name.textContent = target.name;
    dot.className = "signal-dot";
    dot.setAttribute("aria-hidden", "true");
    result.className = target.warning ? "result-status status-warning" : "result-status status-ok";
    result.append(dot, target.state);
    detail.textContent = target.detail;
    row.append(name, result, detail);
    runResults.append(row);
    runProgress.value += 1;
  }
  const warnings = sampleTargets.filter((target) => target.warning).length;
  runStatus.textContent = `ตรวจตัวอย่างเสร็จแล้ว ปกติ ${sampleTargets.length - warnings} รายการ เฝ้าระวัง ${warnings} รายการ`;
  runButton.disabled = false;
});

async function updateReleaseLink() {
  if (window.location.protocol === "file:") return;
  try {
    const response = await fetch(new URL("./release.json?version=1.1.3", document.baseURI), { cache: "no-store" });
    if (response.ok) {
      const release = await response.json();
      if (release.download) {
        const url = new URL(release.download);
        if (url.protocol === "https:" && url.hostname === "github.com" && url.pathname.includes("/releases/download/")) {
          const link = document.querySelector("#release-link");
          link.href = url.href;
          link.textContent = "ดาวน์โหลดตัวติดตั้ง Windows ↓";
          document.querySelector("#release-status").textContent = `รุ่นทดลอง ${release.version} · Windows x64 · ยังไม่มีลายเซ็นดิจิทัล และยังไม่ได้ทดสอบติดตั้งบน Windows เครื่องใหม่`;
        }
      }
    }
  } catch {
    // ใช้ลิงก์คู่มือติดตั้งในกรณีที่ยังเปิดข้อมูลรุ่นไม่ได้
  }
}

updateReleaseLink();
