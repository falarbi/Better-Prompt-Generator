const $ = id => document.getElementById(id);

for (const [key, t] of Object.entries(PROMPT_TYPES)) {
  $("type").add(new Option(t.label, key));
}

const getCourse = setupCoursePicker($("course"), $("own-course"), $("course-toggle"));

$("form").addEventListener("submit", e => {
  e.preventDefault();
  if (!$("topic").value.trim()) { $("topic").value = ""; $("form").reportValidity(); return; }
  const data = Object.fromEntries(
    ["type", "topic", "level", "format"].map(id => [id, $(id).value])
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
