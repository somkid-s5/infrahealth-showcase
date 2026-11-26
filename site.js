const steps = {
  dashboard: ["หน้าภาพรวมการตรวจรอบเช้า", "ดูผลตรวจรอบล่าสุดและหาชุดตรวจที่ต้องติดตาม"],
  systems: ["หน้าระบบพร้อมผลตรวจหน่วยความจำจำลอง", "เปิดหน้าระบบเพื่อดูเป้าหมายและผลตรวจของแต่ละรายการ"],
  history: ["รายการตรวจย้อนหลังในหน้าประวัติ", "เปิดผลตรวจรอบก่อนเพื่อเทียบกับผลล่าสุด"],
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
  { name: "หน่วยความจำ Linux", state: "ปกติ", detail: "พร้อมใช้งาน 40%" },
  { name: "หน่วยความจำ Windows", state: "เฝ้าระวัง", warning: true, detail: "ใช้งาน 82% · เกินเกณฑ์เฝ้าระวัง 80%" },
  { name: "สถานะ HTTP", state: "ปกติ", detail: "HTTP 200" },
];

runButton.addEventListener("click", async () => {
  runButton.disabled = true;
  runResults.replaceChildren();
  runResults.hidden = true;
  runStatus.textContent = "กำลังตรวจเป้าหมายจำลอง…";
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await new Promise((resolve) => setTimeout(resolve, 550));
  }
  for (const target of sampleTargets) {
    const row = document.createElement("li");
    const name = document.createElement("strong");
    const detail = document.createElement("span");
    name.textContent = target.name;
    detail.textContent = `${target.state} · ${target.detail}`;
    if (target.warning) detail.className = "sample-warning";
    row.append(name, detail);
    runResults.append(row);
  }
  runResults.hidden = false;
  runStatus.textContent = "ตรวจตัวอย่างเสร็จแล้ว ปกติ 2 รายการ เฝ้าระวัง 1 รายการ";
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
          link.textContent = "ดาวน์โหลดตัวติดตั้ง Windows ↓";
          document.querySelector("#release-status").textContent = `รุ่น ${release.version} · Windows x64`;
        }
      }
    }
  } catch {
    // ยังเปิดคู่มือติดตั้งได้เมื่อเปิดเว็บจากไฟล์ในเครื่อง
  }
}

updateReleaseLink();
