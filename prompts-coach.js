// Turns the coach's answers into a prompt that reads like a student talking.
const COACH_HELP = {
  assignment: {
    ask: "I'd like to understand an assignment so I can do it myself. Please don't write the answer for me.",
    help: ["Explain what the question is really asking.", "Suggest a simple outline I can follow.", "Check my understanding by asking me one question at the end."]
  },
  research: {
    ask: "I'm researching a topic and I'd like help exploring it.",
    help: ["Suggest a few focused research questions.", "Give me search keywords to try.", "Don't invent sources. If you're not sure, say so."]
  },
  exam: {
    ask: "I'm revising for an exam and I'd like help with this topic.",
    help: ["Explain it in plain language.", "Point out what is likely to come up in the exam.", "Quiz me with 5 questions, one at a time, and wait for my answer each time."]
  },
  writing: {
    ask: "I'd like feedback on something I've written, without you rewriting it for me.",
    help: ["Point out anything unclear in my argument.", "Comment on my structure and grammar.", "Suggest changes and let me make them myself."]
  },
  teach: {
    ask: "I'd like you to complete this and teach me how you did it, so I can do it myself next time.",
    help: ["Show the full solution step by step.", "Explain why you took each step, in plain language.", "Point out common mistakes.", "Tell me which parts I should double-check, and don't invent facts or sources.", "Then give me a similar practice task and check my attempt."]
  },
  coding: {
    ask: "I need help with a programming problem.",
    help: ["Give me hints before showing any code.", "Explain what caused any error.", "Help me test my solution."]
  }
};

const COACH_FORMATS = {
  "code with each step explained": {
    ask: "Please write the code for this and teach me how it works.",
    help: ["Use the programming language I mentioned. If I haven't named one, ask me first.", "Give complete, commented code.", "Explain each step in plain language.", "Show me how to run and test it, with example output.", "Then suggest a small change for me to try myself."]
  },
  "draft for me to edit": {
    ask: "Please write a first draft that I will check and edit into my own work.",
    help: ["Show how it should be structured.", "Mark places for my own ideas, examples or data with [brackets].", "Briefly explain why each section is there.", "Don't invent facts, quotes or sources, and flag anything I must verify.", "Finish with a checklist for editing it."]
  }
};

const COACH_DETAIL = {
  beginner: "I'm new to this topic, so please use plain language and explain any technical terms.",
  intermediate: "I know the basics, so focus on how the ideas connect and where students usually slip up.",
  advanced: "I have a strong background here, so go deep, be precise and use proper terminology."
};

const COACH_EXTRA = {
  assignment: v => `It's due ${v}.`,
  exam: v => `My exam is ${v}.`,
  research: v => `This is for ${v}.`,
  writing: v => `It's ${/^[aeiou]/i.test(v) ? "an" : "a"} ${v}.`,
  teach: v => `Please focus on this: ${v}`,
  coding: v => `I'm working in ${v}.`
};

const COACH_FORMAT_WORDS = {
  "step-by-step explanation": "a step-by-step explanation",
  "bullet-point summary": "a bullet-point summary",
  "table": "a table",
  "short paragraphs with examples": "short paragraphs with examples",
  "code with each step explained": "code, with each step explained",
  "draft for me to edit": "a draft for me to edit"
};

// Image help lives here (not in prompts.js) so only this form gets it.
PROMPT_TYPES.image = {
  label: "Explaining an image",
  attach: "image",
  hint: "Attach your picture, diagram, graph or screenshot in the AI chat, then paste this prompt with it. Say below what it shows and what you want to know."
};
COACH_HELP.image = {
  ask: "I'm sharing an image (a diagram, graph, table, screenshot or photo of notes) and I'd like help understanding it.",
  help: ["First describe what you can see, so I know you've read it correctly.", "Explain what it shows, step by step, in plain language.", "Name any labels, parts, symbols, axes or units, and say what each one means.", "If any part is blurry, cut off or unclear, say so instead of guessing.", "Then ask me one question to check I've understood."]
};

// More student tasks (this form only). Shown under "More tasks".
Object.assign(PROMPT_TYPES, {
  summary: { label: "Summarising my notes", material: "notes", mustHave: true, more: true },
  quiz: { label: "Practice questions", more: true },
  plan: { label: "Study plan", more: true },
  presentation: { label: "Presentation or group project", more: true },
  report: { label: "Lab or project report", material: "draft, results or notes", more: true },
  application: { label: "CV, cover letter or application", material: "draft or the advert", more: true }
});
Object.assign(COACH_HELP, {
  summary: {
    ask: "I'd like to revise from my notes, so please help me summarise them.",
    help: ["Give me a short summary of the main ideas.", "List the key terms with simple definitions.", "Flag the points most likely to be examined.", "Show how the ideas connect.", "Only use what is in my notes. If you add anything, say so clearly."]
  },
  quiz: {
    ask: "I'd like to practise this topic with exam-style questions.",
    help: ["Ask me one question at a time, starting easy and getting harder.", "Wait for my answer before showing the correct one.", "Mark my answer, explain what I missed and how an examiner would mark it.", "After 10 questions, tell me which parts I should revise.", "Don't invent facts. If you're not sure, say so."]
  },
  plan: {
    ask: "I'd like a realistic study plan that I can actually follow.",
    help: ["Ask me how many days or weeks I have and how many hours a day I can study.", "Break the topic into small parts and put them in order of importance.", "Build in revision, breaks and a catch-up day.", "Give me a simple timetable I can copy.", "Tell me how to check my progress each week."]
  },
  presentation: {
    ask: "I'm preparing a presentation or group project and I'd like help planning it, without you doing all of it for me.",
    help: ["Suggest a clear structure with a slide-by-slide outline.", "Give me a few short points to say on each slide.", "Suggest where a picture, chart or example would help.", "Tell me questions the audience or my lecturer might ask.", "Don't invent facts or sources, and flag anything I must check."]
  },
  report: {
    ask: "I'm writing a lab, project or final-year report and I'd like help with its structure and content.",
    help: ["Show the usual sections and what goes in each one.", "Check that my method, results and discussion fit together.", "Point out gaps or weak spots.", "Tell me what my lecturer is likely to look for.", "Don't invent data, results or references."]
  },
  application: {
    ask: "I'm preparing a CV, cover letter, scholarship or National Service application and I'd like help making it strong and honest.",
    help: ["Ask me for anything you need about my skills and experience.", "Suggest a clear structure.", "Show me how to match it to what the employer or scholarship wants.", "Give feedback on my wording and let me rewrite it myself.", "Don't invent experience, qualifications or achievements."]
  }
});

// Tasks where the student's own text or file is the starting point, so no separate topic is needed.
for (const k of ["assignment", "writing", "summary", "application"]) PROMPT_TYPES[k].topic = "none";
PROMPT_TYPES.image.topic = "optional";
PROMPT_TYPES.image.topicLabel = "What does the image show?";

function buildCoachPrompt(s) {
  const t = PROMPT_TYPES[s.type];
  const h = { ...COACH_HELP[s.type], ...COACH_FORMATS[s.format] };
  const who = { "high school": "a high school student", undergraduate: "an undergraduate student", postgraduate: "a postgraduate student" }[s.level] || "a student";
  const out = [`Hi! I'm ${who}${s.programme ? ` doing ${s.programme}` : ""}${s.course ? `${s.programme ? ", studying" : " studying"} ${s.course}` : ""}.`];
  if (s.detail) out.push(COACH_DETAIL[s.detail]);
  if (s.rush) out.push("I'm short on time, so keep it brief and start with the most important points.");
  out.push("", h.ask);
  const topic = t.topic === "none" ? "" : String(s.topic || "").trim();
  if (topic) out.push("", `Here's what I need help with: ${topic}`);
  if (s.extra && COACH_EXTRA[s.type]) out.push(COACH_EXTRA[s.type](String(s.extra).trim()));
  const stuck = [...(s.stuck || []), ...(s.stuckText ? [s.stuckText.trim()] : [])].filter(Boolean);
  if (stuck.length) out.push(`What I find hardest: ${stuck.join("; ")}.`);
  const text = t.material ? String(s.material || "").trim() : "";
  if (text) out.push("", `Here ${/(notes|results)$/.test(t.material) ? "are" : "is"} my ${t.material}:`, '"""', text, '"""');
  else if (t.attach) out.push("", `If you can't see an ${t.attach} in this message, please tell me and wait for me to attach it. Don't guess what it shows.`);
  else if (t.mustHave) out.push("", `I haven't pasted my ${t.material} here. If it isn't attached to this message, please ask me for it and wait for my reply before doing anything else. Don't guess what it says.`);
  else if (t.material) out.push("", `If what I've written above isn't enough to work from, please ask me for the ${t.material} first.`);
  out.push("", "Here's how I'd like you to help:", ...h.help.map(e => `- ${e}`));
  out.push("", `Please give your answer as ${COACH_FORMAT_WORDS[s.format] || s.format}.`);
  out.push("Help me learn this properly. If you're not sure about something, say so instead of guessing, and don't make up facts, quotes or sources.");
  if (s.ghana) out.push("Where it helps, use examples from Ghana and British spelling.");
  out.push("If anything important is missing, ask me before you answer.");
  return out.join("\n");
}

if (typeof module !== "undefined") module.exports = { buildCoachPrompt };
