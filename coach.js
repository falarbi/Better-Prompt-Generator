// The study coach: asks one question at a time, then builds the prompt.
(() => {
  const $ = id => document.getElementById(id);
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const profile = store.get("coachProfile") || {};
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const answers = {};
  let index = 0;
  let finished = false;

  const pick = (list, seed) => list[[...String(seed)].reduce((n, c) => n + c.charCodeAt(0), 0) % list.length];
  const opts = (...labels) => labels.map(l => ({ value: l, label: l }));
  const withLast = (id, list) => profile[id] && !list.some(o => o.value === profile[id])
    ? [{ value: profile[id], label: profile[id], sub: "Same as last time" }, ...list] : list;

  const FORMATS = [
    { value: "step-by-step explanation", label: "Step by step" },
    { value: "bullet-point summary", label: "Bullet points" },
    { value: "table", label: "Table" },
    { value: "short paragraphs with examples", label: "Short paragraphs with examples" },
    { value: "code with each step explained", label: "Code, each step explained" },
    { value: "draft for me to edit", label: "A draft for me to edit" }
  ];
  const STUCK = {
    assignment: ["I don't understand the question", "I don't know where to start", "I'm short on time", "I already have a draft"],
    research: ["I don't know where to begin", "My topic is too broad", "I can't find good sources", "I'm not sure my idea is original"],
    exam: ["I don't understand the basics", "I keep forgetting it", "I'm short on time", "I struggle with the problems"],
    writing: ["My argument isn't clear", "My structure is messy", "My grammar needs work", "I'm over or under the word limit"],
    teach: ["I tried and got stuck", "I don't know the method", "I just need a worked example"],
    coding: ["I get an error", "It runs but the answer is wrong", "I don't know where to start", "I don't understand the concept"]
  };
  const EXTRA = {
    assignment: { ask: "When is it due?", options: opts("today", "this week", "in about two weeks", "later this term") },
    research: { ask: "What is this research for?", options: opts("an essay", "a presentation", "a project or thesis", "my own curiosity") },
    exam: { ask: "When is your exam?", options: opts("tomorrow", "this week", "in a couple of weeks", "a month or more away") },
    writing: { ask: "What kind of writing is it?", options: opts("essay", "report", "lab report", "reflection") },
    teach: { ask: "Is there anything you want me to focus on?", text: true, placeholder: "e.g. the method, not just the answer" },
    coding: { ask: "Which programming language?", options: opts("Python", "JavaScript", "Java", "C or C++", "MATLAB"), other: "Another language" }
  };

  // Each step: id, ask(), kind, plus how the coach answers back.
  const STEPS = {
    type: {
      kind: "chips",
      ask: () => profile.programme ? "Welcome back! What are you working on today?" : "Hi! I'm your study coach. What are you working on today?",
      options: () => Object.entries(PROMPT_TYPES).map(([value, t]) => ({ value, label: t.label })),
      show: v => PROMPT_TYPES[v].label,
      react: () => "Good choice."
    },
    programme: {
      kind: "combo", optional: true,
      ask: () => "Which programme are you in?",
      options: () => withLast("programme", []),
      react: v => `${v}, nice.`
    },
    course: {
      kind: "text", optional: true,
      ask: () => "Which course is this for?",
      placeholder: "e.g. Contract Law",
      options: () => (profile.courses || []).map(c => ({ value: c, label: c, sub: "Used before" })),
      react: v => `Got it, ${v}.`
    },
    year: {
      kind: "chips", optional: true,
      ask: () => "What year are you in?",
      options: () => withLast("year", opts("Year 1", "Year 2", "Year 3", "Year 4", "Postgraduate", "High school")),
      react: v => `${v}, noted.`
    },
    detail: {
      kind: "chips",
      ask: () => "How much do you already know about this?",
      options: () => withLast("detail", [
        { value: "beginner", label: "Beginner", sub: "I'm new to it" },
        { value: "intermediate", label: "Intermediate", sub: "I know the basics" },
        { value: "advanced", label: "Advanced", sub: "I want depth" }
      ]).map(o => o.sub === "Same as last time" ? { ...o, label: o.value[0].toUpperCase() + o.value.slice(1) } : o),
      show: v => v[0].toUpperCase() + v.slice(1),
      react: v => v === "beginner" ? "No problem, I'll keep it simple." : v === "advanced" ? "Great, I'll go deep." : "Okay, I'll build on the basics."
    },
    topic: {
      kind: "long", required: true,
      ask: a => a.type === "coding" ? "What are you trying to build or fix?" : a.type === "writing" ? "What is your writing about?" : "What is the topic or question?",
      placeholder: "e.g. How offer and acceptance works in a contract",
      react: () => "Thanks, that helps."
    },
    material: {
      kind: "long", optional: true, max: 10000,
      ask: a => `Paste your ${PROMPT_TYPES[a.type].material} here, or skip and attach it in your AI chat.`,
      placeholder: "Paste the text here",
      react: () => "Perfect."
    },
    stuck: {
      kind: "multi", optional: true,
      ask: a => pick(["What's the hardest part for you?", "Where do you feel stuck?"], a.topic || ""),
      options: a => opts(...STUCK[a.type]),
      show: v => (v.list || []).concat(v.text ? [v.text] : []).join(", "),
      react: () => "Thanks for telling me, that really helps."
    },
    extra: {
      kind: "chips", optional: true,
      ask: a => EXTRA[a.type].ask,
      options: a => EXTRA[a.type].options || [],
      react: () => "Got it."
    },
    format: {
      kind: "chips",
      ask: () => "Last one: how should the answer look?",
      options: a => {
        const first = a.type === "coding" ? "code with each step explained" : "step-by-step explanation";
        return [...FORMATS].sort((x, y) => (y.value === first) - (x.value === first));
      },
      show: v => (FORMATS.find(f => f.value === v) || {}).label || v,
      react: () => "That's everything I need."
    }
  };

  const stepList = () => {
    const ids = ["type", "programme", "course", "year", "detail", "topic"];
    if (answers.type && PROMPT_TYPES[answers.type].material) ids.push("material");
    ids.push("stuck", "extra", "format");
    return ids;
  };

  const text = (tag, cls, content) => Object.assign(document.createElement(tag), { className: cls || "", textContent: content ?? "" });
  const shown = (id, v) => {
    const s = STEPS[id];
    if (v === undefined || v === null || v === "" || (v.list && !v.list.length && !v.text)) return null;
    const out = s.show ? s.show(v) : v;
    return out.length > 140 ? out.slice(0, 140) + "…" : out;
  };

  function render(focus = true) {
    const ids = stepList();
    const thread = $("thread");
    thread.replaceChildren();
    for (let i = 0; i <= Math.min(index, ids.length - 1); i++) {
      const id = ids[i], s = STEPS[id];
      const prev = i > 0 ? ids[i - 1] : null;
      let lead = "";
      if (prev) {
        const pv = answers[prev];
        lead = shown(prev, pv) !== null ? STEPS[prev].react(pv, answers) + " " : "Okay, we'll skip that one. ";
      }
      const coach = text("div", "msg coach", lead + s.ask(answers));
      if (i === index && !reduceMotion) coach.classList.add("pop");
      thread.append(coach);
      if (i < index) {
        const label = shown(id, answers[id]);
        const mine = text("button", "msg me" + (label === null ? " skipped" : ""), label === null ? "Skipped" : label);
        mine.type = "button";
        mine.title = "Tap to change this answer";
        mine.addEventListener("click", () => { finished = false; index = i; render(); });
        thread.append(mine);
      }
    }
    if (index >= ids.length) { thread.append(text("div", "msg coach pop", "Here's your prompt. Copy it and paste it into ChatGPT, Claude or Gemini.")); showResult(); }
    else showPanel(ids[index], focus);
    if (focus) requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" }));
  }

  function advance(id, value) {
    if (value === "" || value === undefined || value === null) delete answers[id]; else answers[id] = value;
    if (id === "type") { delete answers.extra; delete answers.stuck; }
    index = stepList().indexOf(id) + 1;
    render();
  }

  function nav(panel, id, optional, onNext) {
    const row = text("div", "nav");
    if (index > 0) {
      const back = text("button", "ghost", "Back"); back.type = "button";
      back.addEventListener("click", () => { index--; render(); });
      row.append(back);
    }
    if (optional) {
      const skip = text("button", "ghost", "Skip"); skip.type = "button";
      skip.addEventListener("click", () => advance(id, null));
      row.append(skip);
    }
    if (onNext) {
      const next = text("button", "next", "Next"); next.type = "submit";
      row.append(next);
    }
    panel.append(row);
  }

  function showPanel(id, focus) {
    const s = STEPS[id], panel = $("panel");
    panel.replaceChildren();
    const form = document.createElement("form");
    form.className = "card";
    form.noValidate = true;
    panel.append(form);
    const options = s.options ? s.options(answers) : [];
    const current = answers[id];
    let first = null;
    const kind = id === "extra" && EXTRA[answers.type].text ? "text" : s.kind;
    const placeholder = s.placeholder || (id === "extra" && EXTRA[answers.type].placeholder) || "";

    const chipRow = (list, onPick, selected) => {
      const row = text("div", "choices");
      list.forEach(o => {
        const b = text("button", "choice" + (selected && selected(o.value) ? " on" : ""));
        b.type = "button";
        b.append(text("span", "", o.label));
        if (o.sub) b.append(text("small", "", o.sub));
        b.addEventListener("click", () => onPick(o.value, b));
        row.append(b);
      });
      return row;
    };

    if (kind === "chips") {
      let list = options;
      if (id === "extra" && EXTRA[answers.type].other) list = [...list, { value: "__other", label: EXTRA[answers.type].other }];
      form.append(chipRow(list, v => {
        if (v === "__other") {
          const box = form.querySelector(".other") || (() => { const i = document.createElement("input"); i.className = "other"; i.placeholder = "Type it here"; i.setAttribute("aria-label", "Another language"); form.insertBefore(i, form.querySelector(".nav")); return i; })();
          box.focus();
          box.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); if (box.value.trim()) advance(id, box.value.trim()); } };
          return;
        }
        advance(id, v);
      }, v => v === current));
      nav(form, id, s.optional, false);
      if (id === "extra" && EXTRA[answers.type].other) form.addEventListener("submit", e => { e.preventDefault(); const o = form.querySelector(".other"); if (o && o.value.trim()) advance(id, o.value.trim()); });
    } else if (kind === "multi") {
      const chosen = new Set(current ? current.list : []);
      form.append(chipRow(options, (v, b) => { chosen.has(v) ? chosen.delete(v) : chosen.add(v); b.classList.toggle("on"); b.setAttribute("aria-pressed", String(chosen.has(v))); }, v => chosen.has(v)));
      form.querySelectorAll(".choice").forEach(b => b.setAttribute("aria-pressed", String(b.classList.contains("on"))));
      const more = document.createElement("input");
      more.placeholder = "Anything else? (optional)"; more.value = current ? current.text || "" : ""; more.setAttribute("aria-label", "Anything else");
      form.append(more);
      nav(form, id, false, true);
      form.addEventListener("submit", e => { e.preventDefault(); advance(id, chosen.size || more.value.trim() ? { list: [...chosen], text: more.value.trim() } : null); });
    } else if (kind === "text") {
      if (options.length) form.append(chipRow(options, v => advance(id, v)));
      const input = document.createElement("input");
      input.placeholder = placeholder; input.value = current || ""; input.autocomplete = "off"; input.setAttribute("aria-label", s.ask(answers));
      form.append(input); first = input;
      nav(form, id, s.optional, true);
      form.addEventListener("submit", e => { e.preventDefault(); advance(id, input.value.trim()); });
    } else if (kind === "long") {
      const area = document.createElement("textarea");
      area.rows = s.max ? 5 : 3; area.placeholder = s.placeholder || ""; area.value = current || ""; area.setAttribute("aria-label", s.ask(answers));
      if (s.max) area.maxLength = s.max;
      form.append(area); first = area;
      let count = null;
      if (s.max) {
        count = text("small", "count");
        const upd = () => { count.textContent = `${area.value.length.toLocaleString("en")} / ${s.max.toLocaleString("en")} characters` + (area.value.length >= s.max ? ". Limit reached: attach the file in your AI chat instead." : ""); };
        area.addEventListener("input", upd); upd(); form.append(count);
      }
      const warn = text("p", "warn"); warn.setAttribute("role", "alert"); form.append(warn);
      nav(form, id, s.optional, true);
      area.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) form.requestSubmit(); });
      form.addEventListener("submit", e => {
        e.preventDefault();
        if (s.required && !area.value.trim()) { warn.textContent = "Tell me a little about it so I can help."; area.focus(); return; }
        advance(id, area.value.trim());
      });
    } else if (kind === "combo") {
      if (options.length) form.append(chipRow(options, v => advance(id, v)));
      const field = document.createElement("div");
      const input = document.createElement("input"), list = document.createElement("ul");
      list.id = "programme-list"; list.className = "suggestions"; list.hidden = true;
      field.append(input, list); form.append(field);
      setupCourseSearch(input, list);
      input.setAttribute("aria-label", "Programme"); input.value = current || "";
      nav(form, id, s.optional, true);
      form.addEventListener("submit", e => { e.preventDefault(); advance(id, input.value.trim()); });
    }
    if (focus && first) first.focus({ preventScroll: true });
  }

  function showResult() {
    const panel = $("panel");
    panel.replaceChildren();
    if (!finished) {
      finished = true;
      const courses = [answers.course, ...(profile.courses || [])].filter((c, i, a) => c && a.indexOf(c) === i).slice(0, 5);
      store.set("coachProfile", Object.assign(profile, { programme: answers.programme || profile.programme, year: answers.year || profile.year, detail: answers.detail || profile.detail, courses }));
    }
    const wrap = text("div", "result");
    const bubble = text("div", "bubble");
    const out = document.createElement("textarea");
    out.id = "output"; out.rows = 14; out.setAttribute("aria-label", "Your prompt");
    bubble.append(out);
    const ghana = document.createElement("label");
    ghana.className = "toggle";
    const box = document.createElement("input"); box.type = "checkbox"; box.checked = true;
    ghana.append(box, text("span", "", "Use examples from Ghana and British spelling"));
    const make = () => { out.value = buildCoachPrompt({ ...answers, stuck: answers.stuck && answers.stuck.list, stuckText: answers.stuck && answers.stuck.text, ghana: box.checked }); };
    box.addEventListener("change", make); make();
    const copy = text("button", "next big", "Copy prompt"); copy.type = "button";
    const status = text("span", "status"); status.setAttribute("role", "status");
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(out.value); status.textContent = "Copied! Now paste it into your AI chat."; }
      catch { out.select(); status.textContent = "Press Ctrl+C (or Cmd+C) to copy."; }
    });
    const row = text("div", "nav");
    const back = text("button", "ghost", "Back"); back.type = "button";
    back.addEventListener("click", () => { finished = false; index = stepList().length - 1; render(); });
    const again = text("button", "ghost", "Start over"); again.type = "button";
    again.addEventListener("click", () => { Object.keys(answers).forEach(k => delete answers[k]); finished = false; index = 0; render(); });
    row.append(back, again);
    wrap.append(bubble, ghana, copy, status, row);
    panel.append(wrap);
  }

  render(false);
})();
