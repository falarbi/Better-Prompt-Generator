// Cloudflare Worker: after a Paystack payment, make an access code and text it to the buyer.
// Secrets (set in Cloudflare, never in this file): PAYSTACK_SECRET, SMS_API_KEY
// Plain settings (wrangler.toml): ALLOWED_ORIGIN, PRICE_PESEWAS, SMS_SENDER
// Storage: a KV namespace bound as CODES.

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const clean = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  const c = [...b].map(x => ALPHABET[x % ALPHABET.length]).join("");
  return c.slice(0, 4) + "-" + c.slice(4);
}

async function hmacSha512Hex(secret, body) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}

// Fill this in once you pick an SMS provider (see worker/README.md).
async function sendSms(env, phone, message) {
  throw new Error("SMS provider not set up yet");
}

function findPhone(data) {
  const fields = (data.metadata && data.metadata.custom_fields) || [];
  const f = fields.find(x => /phone/i.test(`${x.display_name} ${x.variable_name}`));
  return (f && f.value) || (data.customer && data.customer.phone) || "";
}

async function onPayment(request, env) {
  const body = await request.text();
  const sig = request.headers.get("x-paystack-signature") || "";
  if (sig !== await hmacSha512Hex(env.PAYSTACK_SECRET, body)) return new Response("bad signature", { status: 401 });

  const event = JSON.parse(body);
  if (event.event !== "charge.success") return new Response("ignored");
  const ref = event.data.reference;
  if (await env.CODES.get("ref:" + ref)) return new Response("already handled");

  // Ask Paystack directly, so a forged message can never create a code.
  const v = await (await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(ref), {
    headers: { authorization: "Bearer " + env.PAYSTACK_SECRET }
  })).json();
  if (!v.status || v.data.status !== "success") return new Response("not paid", { status: 400 });
  if (v.data.currency !== "GHS" || v.data.amount < Number(env.PRICE_PESEWAS)) return new Response("wrong amount", { status: 400 });

  const code = newCode(), phone = findPhone(v.data);
  await env.CODES.put("code:" + clean(code), JSON.stringify({ ref, phone, at: Date.now() }));
  let sent = false;
  try {
    await sendSms(env, phone, `Student Prompt Generator: your access code is ${code}. Enter it on the site to unlock. Keep it private.`);
    sent = true;
  } catch (e) { console.log("SMS failed for", ref, String(e)); }
  // If the text failed, you can find the code here and send it yourself.
  await env.CODES.put("ref:" + ref, JSON.stringify({ code, phone, sent }));
  return new Response("ok");
}

async function onCheck(request, env, cors) {
  let code = "";
  try { code = clean((await request.json()).code); } catch {}
  const hit = code && await env.CODES.get("code:" + code);
  return new Response(JSON.stringify({ ok: !!hit }), { headers: { ...cors, "content-type": "application/json" } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = { "access-control-allow-origin": env.ALLOWED_ORIGIN, "access-control-allow-headers": "content-type" };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method === "POST" && url.pathname === "/paystack-webhook") return onPayment(request, env);
    if (request.method === "POST" && url.pathname === "/check") return onCheck(request, env, cors);
    return new Response("Student Prompt Generator codes", { status: 200 });
  }
};
