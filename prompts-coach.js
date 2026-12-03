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

function buildCoachPrompt(s) {
  const t = PROMPT_TYPES[s.type];
  const h = { ...COACH_HELP[s.type], ...COACH_FORMATS[s.format] };
  const who = { "high school": "a high school student", undergraduate: "an undergraduate student", postgraduate: "a postgraduate student" }[s.level] || "a student";
  const out = [`Hi! I'm ${who}${s.programme ? ` doing ${s.programme}` : ""}${s.course ? `${s.programme ? ", studying" : " studying"} ${s.course}` : ""}.`];
  if (s.detail) out.push(COACH_DETAIL[s.detail]);
  if (s.rush) out.push("I'm short on time, so keep it brief and start with the most important points.");
  out.push("", h.ask, "", `Here's what I need help with: ${String(s.topic || "").trim()}`);
  if (s.extra && COACH_EXTRA[s.type]) out.push(COACH_EXTRA[s.type](String(s.extra).trim()));
  const stuck = [...(s.stuck || []), ...(s.stuckText ? [s.stuckText.trim()] : [])].filter(Boolean);
  if (stuck.length) out.push(`What I find hardest: ${stuck.join("; ")}.`);
  const text = t.material ? String(s.material || "").trim() : "";
  if (text) out.push("", `Here's my ${t.material}:`, '"""', text, '"""');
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
