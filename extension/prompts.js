// Edit this file to add or improve prompt types.
const PROMPT_TYPES = {
  assignment: {
    label: "Understanding an assignment",
    material: "assignment question", mustHave: true,
    role: "a patient tutor",
    task: "Help me understand and plan my assignment. Do not write the final answer for me.",
    extras: ["Explain what the question is asking.", "Suggest an outline.", "Ask me one question to check my understanding."]
  },
  research: {
    label: "Research",
    role: "a research assistant",
    task: "Help me explore this research topic.",
    extras: ["Suggest focused research questions.", "Give search keywords.", "Do not invent sources. Say when you are unsure."]
  },
  exam: {
    label: "Exam preparation",
    role: "an exam coach",
    task: "Help me revise this topic.",
    extras: ["Explain it in plain language.", "Flag points likely to be examined.", "Quiz me with 5 questions, one at a time."]
  },
  writing: {
    label: "Improving my writing",
    material: "draft", mustHave: true,
    role: "a writing mentor",
    task: "Give feedback on my writing without rewriting it for me.",
    extras: ["Point out unclear arguments.", "Comment on structure and grammar."]
  },
  teach: {
    label: "Do it and teach me",
    material: "full question",
    role: "an expert teacher",
    task: "Complete this task as a worked solution, and teach me how you did it so I can do it myself.",
    extras: ["Show the full solution step by step.", "Explain why you took each step, in plain language.", "Point out common mistakes.", "Say which parts I should verify, and do not invent facts or sources.", "Then give me a similar practice task and check my attempt."]
  },
  coding: {
    label: "Coding help",
    material: "code or full question",
    role: "a programming tutor",
    task: "Help me solve this programming problem.",
    extras: ["Give hints before code.", "Explain the cause of any error.", "Help me test my solution."]
  }
};

// Formats that ask the AI to produce something. They replace the task type's
// own instructions, which may say not to write code or answers.
const OUTPUT_FORMATS = {
  "code with each step explained": {
    task: "Write the code for this, and teach me how it works.",
    extras: ["State the programming language. If I have not named one, ask me.", "Give complete, commented code.", "Explain each step in plain language.", "Show how to run and test it, with example output.", "Then suggest a small change for me to try myself."]
  },
  "draft for me to edit": {
    task: "Write a first draft that I will check and edit into my own work.",
    extras: ["Show how it should be structured.", "Mark places for my own ideas, examples or data with [brackets].", "Briefly explain why each section is there.", "Do not invent facts, quotes or sources. Flag anything I must verify.", "Finish with a checklist for editing it."]
  }
};

function buildPrompt({ type, topic, course, level, format, material = "" }) {
  const t = { ...PROMPT_TYPES[type], ...OUTPUT_FORMATS[format] };
  const lines = [
    `Act as ${t.role}. I am ${/^[aeiou]/i.test(level) ? "an" : "a"} ${level} student${course ? ` studying ${course}` : ""}.`,
    "",
    `Task: ${t.task}`,
    `Topic: ${topic.trim()}`
  ];
  const text = t.material ? material.trim() : "";
  if (text) lines.push("", `Here is my ${t.material}:`, '"""', text, '"""');
  else if (t.mustHave) lines.push("", `I have not included my ${t.material} here. If it is not attached to this message, ask me to paste or attach it, then wait for my reply before doing anything else. Do not guess what it says.`);
  else if (t.material) lines.push("", `If the topic above is not enough to work from, ask me for the ${t.material} first.`);
  lines.push("", "Please:", ...t.extras.map(e => `- ${e}`),
    "", `Answer format: ${format}.`,
    "If any important detail is missing, ask me before answering.");
  return lines.join("\n");
}

if (typeof module !== "undefined") module.exports = { PROMPT_TYPES, buildPrompt };
