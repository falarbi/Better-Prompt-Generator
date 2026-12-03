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
    stuckText: $("stuck").value.trim(), rush: $("rush").checked
  };
  try { localStorage.setItem("formProfile", JSON.stringify({ programme: lastData.programme, course: lastData.course, level: lastData.level, detail: lastData.detail })); } catch {}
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
  const ok = await copyText($("output").value, `Copied. Paste it into ${b.textContent}.`);
  if (!win && ok) $("status").textContent = `Copied. Your browser blocked the new tab, so open ${b.textContent} yourself and paste.`;
});

// Ready-made next messages for after the AI answers.
const FOLLOWUPS = [
  ["Explain it more simply", "Explain that again in simpler words, as if I'm new to it. Use one everyday example."],
  ["Give me an example", "Give me a worked example, then a similar one for me to try on my own."],
  ["Quiz me on this", "Quiz me on this with 5 questions, one at a time. Wait for my answer each time and tell me what I got wrong."],
  ["What could come up in the exam?", "What parts of this are most likely to come up in an exam? Give me the questions an examiner might ask."],
  ["Summarise it in 5 lines", "Summarise all of that in 5 short lines I can revise from."],
  ["Check my understanding", "Let me explain this back to you in my own words. Tell me what I got right and what I missed."]
];
for (const [label, text] of FOLLOWUPS) {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: label });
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
    b.textContent = r.data.topic.trim().replace(/\s+/g, " ").slice(0, 70) || "Untitled";
    b.dataset.i = i;
    li.append(b);
    return li;
  }));
}
function saveRecent() {
  const list = readRecent().filter(r => r.data.topic !== lastData.topic);
  list.unshift({ data: lastData });
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8))); } catch {}
  drawRecent();
}
$("recent-list").addEventListener("click", e => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  lastData = readRecent()[b.dataset.i].data;
  render();
  $("status").textContent = "";
  $("result").hidden = false;
  $("result").scrollIntoView({ behavior: "smooth" });
});
$("recent-clear").addEventListener("click", () => {
  try { localStorage.removeItem(RECENT_KEY); } catch {}
  drawRecent();
});
drawRecent();
