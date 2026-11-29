const $ = id => document.getElementById(id);

for (const [key, t] of Object.entries(PROMPT_TYPES)) {
  $("type").add(new Option(t.label, key));
}

const getCourse = setupCourseSearch($("course"), $("course-list"));

$("image").addEventListener("imagechange", e => { $("topic").required = !e.detail; });
const hasImage = setupImage({ input: $("image"), canvas: $("preview"), copy: $("copy-image"), remove: $("remove-image"), status: $("image-status") });

$("form").addEventListener("submit", e => {
  e.preventDefault();
  if (!hasImage() && !$("topic").value.trim()) { $("topic").value = ""; $("form").reportValidity(); return; }
  const data = Object.fromEntries(
    ["type", "topic", "level", "format"].map(id => [id, $(id).value])
  );
  data.course = getCourse();
  data.image = hasImage();
  $("output").value = buildPrompt(data);
  $("status").textContent = data.image ? "After pasting the prompt, use Copy image above and paste that too." : "";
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
