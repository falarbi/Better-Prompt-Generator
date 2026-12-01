// Usage: node make-codes.js 20   -> prints codes to SEND to buyers, and hashes to PASTE into config.js
const { createHash, randomBytes } = require("crypto");
const n = +process.argv[2] || 10, alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const codes = Array.from({ length: n }, () => {
  const b = randomBytes(8);
  return [...b].map(x => alphabet[x % alphabet.length]).join("").replace(/(....)(....)/, "$1-$2");
});
console.log("CODES (give one to each buyer, keep this list private):\n" + codes.join("\n"));
console.log("\nHASHES (paste into config.js):\n" + JSON.stringify(codes.map(c => createHash("sha256").update(c.replace("-", "")).digest("hex")), null, 2));
