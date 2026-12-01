const $ = id => document.getElementById(id);

for (const [key, t] of Object.entries(PROMPT_TYPES)) {
  $("type").add(new Option(t.label, key));
}

const getCourse = setupCourseSearch($("course"), $("course-list"));

function showMaterial() {
  const { material } = PROMPT_TYPES[$("type").value];
  $("material-field").hidden = !material;
  $("material-label").textContent = material ? `Paste your ${material} (recommended)` : "";
}
$("type").addEventListener("change", showMaterial);
showMaterial();

$("form").addEventListener("submit", e => {
  e.preventDefault();
  if (!$("topic").value.trim()) { $("topic").value = ""; $("form").reportValidity(); return; }
  const data = Object.fromEntries(
    ["type", "topic", "material", "level", "format"].map(id => [id, $(id).value])
  );
  data.course = getCourse();
  $("output").value = buildPrompt(data);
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
