(() => {
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" });
  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };

  const style = el("style", { textContent: `
    * { box-sizing: border-box; font: 14px system-ui, sans-serif; }
    button { padding: 9px 14px; border: 0; border-radius: 20px; background: #1f5fbf; color: #fff; cursor: pointer; }
    .open { display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 14px #0004; }
    header { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    header .close { margin-left: auto; background: transparent; color: #1c2430; padding: 4px 8px; }
    button:hover { filter: brightness(1.1); }
    .open { position: fixed; right: 16px; bottom: 90px; z-index: 2147483647; }
    form { position: fixed; right: 16px; bottom: 140px; z-index: 2147483647; width: 320px; max-width: calc(100vw - 32px);
      max-height: calc(100vh - 160px); overflow: auto; padding: 14px; background: #fff; color: #1c2430;
      border: 1px solid #bcc5d0; border-radius: 10px; box-shadow: 0 8px 30px #0004; }
    form[hidden], label[hidden] { display: none; }
    label { display: block; margin-bottom: 10px; }
    input, select, textarea { display: block; width: 100%; margin-top: 4px; padding: 7px; background: #fff; color: #1c2430;
      border: 1px solid #bcc5d0; border-radius: 6px; }
    p { margin: 8px 0 0; }
    .field { margin-bottom: 10px; }
    .suggestions { max-height: 180px; overflow-y: auto; margin: 4px 0 0; padding: 4px; list-style: none; border: 1px solid #bcc5d0; border-radius: 6px; }
    .suggestions[hidden] { display: none; }
    .combo { position: relative; }
    .combo input { padding-right: 44px; }
    .combo .arrow { position: absolute; top: 0; bottom: 0; right: 0; width: 40px; margin: 0; padding: 0; border: 0; border-radius: 0 6px 6px 0; background: transparent; color: #1c2430; cursor: pointer; }
    .combo .suggestions { background: #fff; position: absolute; top: 100%; left: 0; right: 0; z-index: 10; box-shadow: 0 8px 20px #0003; }
    .suggestions li { padding: 7px; border-radius: 4px; cursor: pointer; }
    .suggestions li:hover, .suggestions li[aria-selected="true"] { background: #dce8fb; }
      form { border-radius: 18px; border-color: #d5def0; color: #17213a; }
    header b { font-weight: 700; }
    label, .field { font-weight: 600; }
    label span { font: inherit; }
    input, select, textarea { border: 1.5px solid #d5def0; border-radius: 10px; padding: 9px 10px; font-weight: 400; }
    :is(input, select, textarea):focus { outline: none; border-color: #1f4fbf; box-shadow: 0 0 0 3px #1f4fbf26; }
    button { background: #1f4fbf; font-weight: 600; }
    button:focus-visible { outline: 3px solid #f5a623; outline-offset: 2px; }
    button[type="submit"] { width: 100%; padding: 12px; }
    .combo .arrow, header .close { background: transparent; }
  ` });

  const logo = () => {
    const ns = "http://www.w3.org/2000/svg";
    const make = (tag, attrs) => {
      const n = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      return n;
    };
    const s = make("svg", { viewBox: "0 0 128 128", width: 24, height: 24, "aria-hidden": "true" });
    s.append(...[...LOGO].map(([tag, attrs]) => make(tag, attrs)));
    return s;
  };
  const LOGO = [
    ["rect", {"width": "128", "height": "128", "rx": "28", "fill": "#1f4fbf"}],
    ["path", {"d": "M30 28h68a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H62L38 112V92h-8a12 12 0 0 1-12-12V40a12 12 0 0 1 12-12z", "fill": "#fff"}],
    ["path", {"d": "M64 36Q69 55 88 60Q69 65 64 84Q59 65 40 60Q59 55 64 36z", "fill": "#f5a623"}],
  ];

  const options = list => list.map(([value, text]) => new Option(text, value));
  const fields = {
    type: el("select", {}, ...options(Object.entries(PROMPT_TYPES).map(([k, t]) => [k, t.label]))),
    topic: el("textarea", { rows: 3, required: true }),
    material: el("textarea", { rows: 4, maxLength: 10000, placeholder: "Paste the text here. For a file or photo, leave this empty and attach it in the chat." }),
    course: el("input", { required: true }),
    level: el("select", {}, ...options(["high school", "undergraduate", "postgraduate"].map(v => [v, v]))),
    format: el("select", {}, ...options(["step-by-step explanation", "bullet-point summary", "table", "short paragraphs with examples", "code with each step explained", "draft for me to edit"].map(v => [v, v])))
  };
  fields.level.value = "undergraduate";
  const names = { type: "I need help with * (select one)", topic: "Topic or question *", material: "", course: "Course or subject *", level: "Your level *", format: "Answer format *" };

  const courseList = el("ul", { id: "course-list", className: "suggestions" });

  const materialText = el("span");
  const showMaterial = () => {
    const { material } = PROMPT_TYPES[fields.type.value];
    fields.material.parentNode.hidden = !material;
    materialText.textContent = material ? `Paste your ${material} (recommended)` : "";
  };

  const count = el("span");
  const countMaterial = () => {
    const used = fields.material.value.length;
    count.textContent = `${used.toLocaleString("en")} / 10,000 characters` +
      (used >= 10000 ? ". Limit reached: check nothing was cut off, or attach the file in the chat." : "");
  };
  fields.material.addEventListener("input", countMaterial);
  countMaterial();

  const status = el("p", { role: "status" });
  const close = el("button", { type: "button", className: "close", textContent: "✕", ariaLabel: "Close" });
  const form = el("form", { hidden: true },
    el("header", {}, logo(), el("b", {}, "Student Prompt Generator"), close),
    ...Object.entries(fields).map(([k, f]) => k === "course"
      ? el("div", { className: "field" }, names[k], f, courseList)
      : el("label", {}, k === "material" ? materialText : names[k], f, ...(k === "material" ? [count] : []))),
    el("button", { type: "submit", textContent: "Put prompt in chat" }), status);
  // Set up after the box is in the form, so the arrow wraps it in place.
  const getCourse = setupCourseSearch(fields.course, courseList);
  fields.type.addEventListener("change", showMaterial);
  showMaterial();
  const toggle = el("button", { type: "button", className: "open", title: "Student Prompt Generator" }, logo(), "Better prompt");

  // The sites' chat boxes: editable div or textarea. Pick the last visible one.
  const chatBox = () => [...document.querySelectorAll('#prompt-textarea, div[contenteditable="true"], textarea')]
    .filter(n => n.getClientRects().length).pop();
  const read = box => (box.value ?? box.innerText).trim();

  function write(box, text) {
    box.focus();
    if (box.tagName === "TEXTAREA") box.select();
    else getSelection().selectAllChildren(box);
    return document.execCommand("insertText", false, text);
  }

  toggle.addEventListener("click", () => {
    form.hidden = !form.hidden;
    status.textContent = "";
    const box = chatBox();
    // Start from whatever the student already typed in the chat.
    if (!form.hidden && box && read(box)) fields.topic.value = read(box);
  });

  close.addEventListener("click", () => { form.hidden = true; toggle.focus(); });
  form.addEventListener("keydown", e => { if (e.key === "Escape") close.click(); });

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!fields.topic.value.trim()) { status.textContent = "Please enter a topic."; return; }
    if (!getCourse()) { status.textContent = "Please choose or type your course."; return; }
    const data = Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.value]));
    data.course = getCourse();
    const box = chatBox();
    // Never overwrite text typed after the panel opened.
    if (box && read(box) && read(box) !== fields.topic.value.trim() && !confirm("Replace the text in the chat box?")) return;
    if (box && write(box, buildPrompt(data))) form.hidden = true;
    else status.textContent = "Couldn't find the chat box. Click inside it and try again.";
  });

  root.append(style, form, toggle);
  document.body.append(host);
})();
