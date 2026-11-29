// Edit this file to add or improve prompt types.
const PROMPT_TYPES = {
  assignment: {
    label: "Understanding an assignment",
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
    role: "a writing mentor",
    task: "Give feedback on my writing without rewriting it for me.",
    extras: ["Point out unclear arguments.", "Comment on structure and grammar.", "Ask for my draft if I have not pasted it."]
  },
  teach: {
    label: "Do it and teach me",
    role: "an expert teacher",
    task: "Complete this task as a worked solution, and teach me how you did it so I can do it myself.",
    extras: ["Show the full solution step by step.", "Explain why you took each step, in plain language.", "Point out common mistakes.", "Say which parts I should verify, and do not invent facts or sources.", "Then give me a similar practice task and check my attempt."]
  },
  coding: {
    label: "Coding help",
    role: "a programming tutor",
    task: "Help me solve this programming problem.",
    extras: ["Give hints before code.", "Explain the cause of any error.", "Help me test my solution."]
  }
};

function buildPrompt({ type, topic, course, level, progress, format }) {
  const t = PROMPT_TYPES[type];
  const lines = [
    `Act as ${t.role}. I am ${/^[aeiou]/i.test(level) ? "an" : "a"} ${level} student${course ? ` studying ${course}` : ""}.`,
    "",
    `Task: ${t.task}`,
    `Topic: ${topic.trim()}`
  ];
  if (progress.trim()) lines.push(`What I have so far: ${progress.trim()}`);
  lines.push("", "Please:", ...t.extras.map(e => `- ${e}`),
    "", `Answer format: ${format}.`,
    "If any important detail is missing, ask me before answering.");
  return lines.join("\n");
}

if (typeof module !== "undefined") module.exports = { PROMPT_TYPES, buildPrompt };
