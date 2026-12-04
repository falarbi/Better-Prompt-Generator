const $ = id => document.getElementById(id);

const TASK_ICONS = {
  assignment: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
  research: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  exam: '<path d="M4 6l8-3 8 3-8 3zM7 10.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5"/>',
  writing: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  teach: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  coding: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M5 18l5-5 3 3 3-3 3 3"/>',
  summary: '<path d="M5 7h14M5 12h14M5 17h9"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  plan: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  presentation: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
  report: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
  application: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 13h16"/>'
};

for (const [key, t] of Object.entries(PROMPT_TYPES)) {
  $("type").add(new Option(t.label, key));

  const radio = Object.assign(document.createElement("input"), { type: "radio", name: "task", value: key, checked: key === $("type").value });
  radio.addEventListener("change", () => {
    $("type").value = key;
    $("type").dispatchEvent(new Event("change"));
  });
  const chip = document.createElement("label");
  if (t.more) chip.className = "extra";
  const face = document.createElement("span");
  face.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${TASK_ICONS[key] || ""}</svg>`;
  face.append(t.label);
  chip.append(radio, face);
  $("chips").append(chip);
}

function setMore(open) {
  $("chips").classList.toggle("collapsed", !open);
  $("more-tasks").textContent = open ? "Fewer tasks" : "More tasks";
  $("more-tasks").setAttribute("aria-expanded", open);
}
$("more-tasks").addEventListener("click", () => setMore($("chips").classList.contains("collapsed")));
const openIfExtra = () => { if (PROMPT_TYPES[$("type").value].more) setMore(true); };

const getCourse = setupCourseSearch($("course"), $("course-list"));

function showMaterial() {
  const { material, hint, topic, topicLabel } = PROMPT_TYPES[$("type").value];
  $("topic-field").hidden = topic === "none";
  $("topic").required = topic !== "none" && topic !== "optional";
  $("topic-label").replaceChildren(topicLabel || "Topic or question", ...(topic === "optional"
    ? [" ", Object.assign(document.createElement("small"), { className: "opt", textContent: "optional" })]
    : topic === "none" ? [] : [" *"]));
  $("task-hint").hidden = !hint;
  $("task-hint").textContent = hint || "";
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
if (profile.level) $("level").value = profile.level;
if (profile.detail) document.querySelector(`input[name="detail"][value="${profile.detail}"]`).checked = true;

let lastData = null, fromRecent = false;
const render = () => {
  $("output").value = buildCoachPrompt({ ...lastData, ghana: $("ghana").checked });
  $("attach-note").hidden = !PROMPT_TYPES[lastData.type].attach;
};
$("ghana").addEventListener("change", () => { if (lastData) render(); });

$("form").addEventListener("submit", e => {
  e.preventDefault();
  if ($("topic").required && !$("topic").value.trim()) { $("topic").value = ""; $("form").reportValidity(); return; }
  if (!getCourse()) { $("course").value = ""; $("form").reportValidity(); return; }
  lastData = {
    type: $("type").value, topic: PROMPT_TYPES[$("type").value].topic === "none" ? "" : $("topic").value, material: $("material").value,
    programme: getCourse(), course: $("coursename").value.trim(),
    level: $("level").value, format: $("format").value,
    detail: document.querySelector('input[name="detail"]:checked').value,
    stuckText: $("stuck").value.trim(), rush: $("rush").checked
  };
  try { localStorage.setItem("formProfile", JSON.stringify({ programme: lastData.programme, level: lastData.level, detail: lastData.detail })); } catch {}
  fromRecent = false;
  render();
  saveRecent();
  $("status").textContent = "";
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth" });
});

async function copyText(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = done;
    return true;
  } catch {
    $("output").select();
    $("status").textContent = "Press Ctrl+C (or Cmd+C) to copy.";
    return false;
  }
}

$("copy").addEventListener("click", () => copyText($("output").value, "Copied. Paste it into your AI chat."));

// Copy the prompt, then open the AI in a new tab so the student only has to paste.
$("ai-row").addEventListener("click", async e => {
  const b = e.target.closest("button[data-url]");
  if (!b) return;
  const win = window.open(b.dataset.url, "_blank");
  if (win) win.opener = null;
  const ok = await copyText($("output").value, `Copied. Paste it into ${b.dataset.name}.`);
  if (!win && ok) $("status").textContent = `Copied. Your browser blocked the new tab, so open ${b.dataset.name} yourself and paste.`;
});

// Ready-made next messages for after the AI answers.
const ICONS = {
  simple: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  example: '<path d="M5 4h11l3 3v13H5zM9 12h6M9 16h6"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  exam: '<path d="M4 6l8-3 8 3-8 3zM7 10.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5"/>',
  sum: '<path d="M5 7h14M5 12h14M5 17h9"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>'
};
const FOLLOWUPS = [
  ["Explain it more simply", "Explain that again in simpler words, as if I'm new to it. Use one everyday example.", "simple"],
  ["Give me an example", "Give me a worked example, then a similar one for me to try on my own.", "example"],
  ["Quiz me on this", "Quiz me on this with 5 questions, one at a time. Wait for my answer each time and tell me what I got wrong.", "quiz"],
  ["What could come up in the exam?", "What parts of this are most likely to come up in an exam? Give me the questions an examiner might ask.", "exam"],
  ["Summarise it in 5 lines", "Summarise all of that in 5 short lines I can revise from.", "sum"],
  ["Check my understanding", "Let me explain this back to you in my own words. Tell me what I got right and what I missed.", "check"]
];
for (const [label, text, icon] of FOLLOWUPS) {
  const b = Object.assign(document.createElement("button"), { type: "button" });
  b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</svg>`;
  b.append(label);
  b.addEventListener("click", () => copyText(text, `Copied. Paste it into your AI chat.`));
  $("followups").append(b);
}

// Recent prompts stay on this device only.
const RECENT_KEY = "recentPrompts";
const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; } };
function drawRecent() {
  const list = readRecent();
  $("recent").hidden = !list.length;
  $("recent-list").replaceChildren(...list.map((r, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.type = "button";
    const label = (r.data.topic || r.data.material || "").trim().replace(/\s+/g, " ").slice(0, 70);
    b.textContent = label || (PROMPT_TYPES[r.data.type] || {}).label || "Untitled";
    b.dataset.i = i;
    li.append(b);
    return li;
  }));
}
function saveRecent() {
  const list = readRecent().filter(r => JSON.stringify(r.data) !== JSON.stringify(lastData));
  list.unshift({ data: lastData });
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8))); } catch {}
  drawRecent();
}
function fillForm(d) {
  const radio = document.querySelector(`input[name="task"][value="${d.type}"]`);
  if (radio) { radio.checked = true; radio.dispatchEvent(new Event("change")); openIfExtra(); }
  $("topic").value = d.topic || "";
  $("material").value = d.material || ""; countMaterial();
  $("course").value = d.programme || "";
  $("coursename").value = d.course || "";
  $("level").value = d.level || "undergraduate";
  $("format").value = d.format || $("format").value;
  const det = document.querySelector(`input[name="detail"][value="${d.detail}"]`);
  if (det) det.checked = true;
  $("stuck").value = d.stuckText || "";
  $("rush").checked = !!d.rush;
}
function closeResult() { $("result").hidden = true; fromRecent = false; $("status").textContent = ""; }

$("recent-list").addEventListener("click", e => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  lastData = readRecent()[b.dataset.i].data;
  fillForm(lastData);
  fromRecent = true;
  render();
  $("status").textContent = "";
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth" });
});
// Closing "Recent prompts" also hides a prompt that was only opened from it.
$("recent").addEventListener("toggle", () => { if (!$("recent").open && fromRecent) closeResult(); });

// Start over clears what was typed (the remembered programme, level and detail stay).
$("reset").addEventListener("click", () => {
  for (const id of ["topic", "material", "stuck"]) $(id).value = "";
  $("rush").checked = false;
  countMaterial();
  lastData = null;
  closeResult();
  $("recent").open = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
  $("topic").focus({ preventScroll: true });
});
$("recent-clear").addEventListener("click", () => {
  try { localStorage.removeItem(RECENT_KEY); } catch {}
  drawRecent();
});
drawRecent();
