// Optional question image. It stays on the device: it is previewed here and
// copied to the clipboard so the student can paste it into the AI chat.
function setupImage({ input, canvas, copy, remove, status }) {
  let ready = false;
  let latest = 0;
  const topic = () => {
    canvas.hidden = copy.hidden = remove.hidden = !ready;
    input.dispatchEvent(new CustomEvent("imagechange", { detail: ready }));
  };
  const clear = () => { latest++; ready = false; input.value = ""; status.textContent = ""; topic(); };

  input.accept = "image/*";
  input.addEventListener("change", async () => {
    const file = input.files[0];
    const mine = ++latest;
    ready = false;
    status.textContent = "";
    topic();
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file);
      if (mine !== latest) return;
      const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      ready = true;
      topic();
    } catch {
      if (mine !== latest) return;
      input.value = "";
      status.textContent = "Couldn't open that image. Try a PNG or JPG.";
    }
  });
  copy.addEventListener("click", async () => {
    try {
      const png = new Promise((ok, fail) => canvas.toBlob(b => (b ? ok(b) : fail()), "image/png"));
      await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
      status.textContent = "Image copied. Paste it into the chat (Ctrl+V or Cmd+V).";
    } catch {
      status.textContent = "Couldn't copy. Attach the image in the chat yourself.";
    }
  });
  remove.addEventListener("click", clear);
  topic();
  return () => ready;
}
