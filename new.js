const $ = id => document.getElementById(id);

for (const [key, t] of Object.entries(PROMPT_TYPES)) {
  $("type").add(new Option(t.label, key));

  const radio = Object.assign(document.createElement("input"), { type: "radio", name: "task", value: key, checked: key === $("type").value });
  radio.addEventListener("change", () => {
    $("type").value = key;
    $("type").dispatchEvent(new Event("change"));
  });
  const chip = document.createElement("label");
  chip.append(radio, Object.assign(document.createElement("span"), { textContent: t.label }));
  $("chips").append(chip);
}

const getCourse = setupCourseSearch($("course"), $("course-list"));

function showMaterial() {
  const { material } = PROMPT_TYPES[$("type").value];
  $("material-field").hidden = !material;
  $("material-label").textContent = material ? `Paste your ${material}` : "";
}
$("type").addEventListener("change", showMaterial);
showMaterial();

function countMaterial() {
  const used = $("material").value.length, max = $("material").maxLength;
  $("material-count").textContent = `${used.toLocaleString("en")} / ${max.toLocaleString("en")} characters` +
    (used >= max ? ". Limit reached: check nothing was cut off, or attach the file in the AI chat." : "");
}
$("material").addEventListener("input", countMaterial);
countMaterial();

const profile = (() => { try { return JSON.parse(localStorage.getItem("formProfile")) || {}; } catch { return {}; } })();
if (profile.programme) $("course").value = profile.programme;
if (profile.course) $("coursename").value = profile.course;
if (profile.level) $("level").value = profile.level;
if (profile.detail) document.querySelector(`input[name="detail"][value="${profile.detail}"]`).checked = true;

let lastData = null;
const render = () => { $("output").value = buildCoachPrompt({ ...lastData, ghana: $("ghana").checked }); };
$("ghana").addEventListener("change", () => { if (lastData) render(); });

$("form").addEventListener("submit", e => {
  e.preventDefault();
  if (!$("topic").value.trim()) { $("topic").value = ""; $("form").reportValidity(); return; }
  if (!getCourse()) { $("course").value = ""; $("form").reportValidity(); return; }
  lastData = {
    type: $("type").value, topic: $("topic").value, material: $("material").value,
    programme: getCourse(), course: $("coursename").value.trim(),
    level: $("level").value, format: $("format").value,
    detail: document.querySelector('input[name="detail"]:checked').value,
    stuckText: $("stuck").value.trim()
  };
  try { localStorage.setItem("formProfile", JSON.stringify({ programme: lastData.programme, course: lastData.course, level: lastData.level, detail: lastData.detail })); } catch {}
  render();
  $("status").textContent = "";
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth" });
});

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("output").value);
    $("status").textContent = "Copied!";
  } catch {
    $("output").select();
    $("status").textContent = "Press Ctrl+C (or Cmd+C) to copy.";
  }
});
