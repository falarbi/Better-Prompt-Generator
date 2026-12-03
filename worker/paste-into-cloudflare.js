// Paste this whole file into Cloudflare (Workers > your worker > Edit code). It is index.js + emails.js joined together.

// The two emails we send. Styled to match the site (blue, rounded, friendly).
const SITE = "https://student-prompt-generator.francislarbi1134.workers.dev/";

function shell(inner, site) {
  return `<!doctype html><html><body style="margin:0;padding:24px 12px;background:#eef3ff;font-family:Arial,Helvetica,sans-serif;color:#17213a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:20px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="background:#1f4fbf;padding:18px 24px"><img src="${site}logo.png" width="36" height="36" alt="" style="vertical-align:middle;border-radius:8px"> <span style="color:#ffffff;font-size:17px;font-weight:700;vertical-align:middle;margin-left:8px">Student Prompt Generator</span></td></tr>
<tr><td style="padding:28px 24px 8px;font-size:16px;line-height:1.55">${inner}</td></tr>
<tr><td style="padding:12px 24px 24px;font-size:12px;color:#6b7690">@franslab</td></tr>
</table></td></tr></table></body></html>`;
}

function codeEmail(code, site = SITE) {
  return shell(`
<h1 style="margin:0 0 8px;font-size:22px">Your sign-in code</h1>
<p style="margin:0 0 16px">Enter this code on the site to unlock the app:</p>
<p style="margin:0 0 16px;padding:16px;background:#eef3ff;border-radius:14px;text-align:center;font-size:34px;font-weight:700;letter-spacing:8px;color:#1f4fbf">${code}</p>
<p style="margin:0 0 8px;color:#4a5570;font-size:14px">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p>`, site);
}

function welcomeEmail(site = SITE) {
  return shell(`
<h1 style="margin:0 0 8px;font-size:22px">You're in. Thank you!</h1>
<p style="margin:0 0 16px">Your payment went through. To start:</p>
<p style="margin:0 0 6px"><strong>1.</strong> Open the app and tap <strong>Already paid? Sign in</strong>.</p>
<p style="margin:0 0 20px"><strong>2.</strong> Enter this email address. We'll send you a 6-digit code.</p>
<p style="margin:0 0 20px"><a href="${site}" style="display:inline-block;padding:13px 26px;background:#1f4fbf;color:#ffffff;text-decoration:none;font-weight:700;border-radius:12px">Open the app</a></p>
<p style="margin:0 0 8px;color:#4a5570;font-size:14px">You can sign in on up to 3 devices with the same email.</p>`, site);
}

// Cloudflare Worker: email sign-in for people who paid on Paystack.
// Secrets (set in Cloudflare, never in this file): PAYSTACK_SECRET, BREVO_API_KEY
// Settings (wrangler.toml): ALLOWED_ORIGIN, PRICE_PESEWAS, SENDER_EMAIL, SENDER_NAME, MAX_DEVICES
// Storage: a KV namespace bound as CODES.
//
// Keys in storage:
//   paid:<email>   someone who paid (or a gift you added by hand)
//   ref:<ref>      a Paystack payment we already handled
//   otp:<email>    the 6-digit code we emailed (expires in 10 minutes)
//   wait:<email>   stops a new code being sent more than once a minute
//   sess:<token>   a signed-in device


const ok = (cors, body = { ok: true }, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });
const clean = e => String(e || "").trim().toLowerCase();
const validEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length < 255;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");

async function hmacSha512Hex(secret, body) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
}

async function sendEmail(env, to, subject, html) {
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: env.SENDER_NAME, email: env.SENDER_EMAIL }, to: [{ email: to }], subject, htmlContent: html })
  });
  if (!r.ok) throw new Error("email failed " + r.status);
}

// Paystack tells us someone paid. We note their email.
async function onPayment(request, env) {
  const body = await request.text();
  const sig = request.headers.get("x-paystack-signature") || "";
  if (sig !== await hmacSha512Hex(env.PAYSTACK_SECRET, body)) return new Response("bad signature", { status: 401 });

  const event = JSON.parse(body);
  if (event.event !== "charge.success") return new Response("ignored");
  const ref = event.data.reference;
  if (await env.CODES.get("ref:" + ref)) return new Response("already handled");

  // Ask Paystack directly, so a forged message can never grant access.
  const v = await (await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(ref), {
    headers: { authorization: "Bearer " + env.PAYSTACK_SECRET }
  })).json();
  if (!v.status || v.data.status !== "success") return new Response("not paid", { status: 400 });
  if (v.data.currency !== "GHS" || v.data.amount < Number(env.PRICE_PESEWAS)) return new Response("wrong amount", { status: 400 });

  const email = clean(v.data.customer && v.data.customer.email);
  if (!validEmail(email)) return new Response("no email", { status: 400 });
  await env.CODES.put("paid:" + email, JSON.stringify({ ref, at: Date.now() }));
  await env.CODES.put("ref:" + ref, email);
  try {
    await sendEmail(env, email, "You're in: Student Prompt Generator", welcomeEmail(env.SITE_URL || undefined));
  } catch (e) { console.log("welcome email failed", ref, String(e)); }
  return new Response("ok");
}

// Step 1: the student types their email and asks for a code.
async function requestCode(request, env, cors) {
  let email = "";
  try { email = clean((await request.json()).email); } catch {}
  if (!validEmail(email)) return ok(cors, { ok: false, error: "bad_email" }, 400);
  // Same answer whether or not the email paid, so nobody can check who has paid.
  if (!(await env.CODES.get("paid:" + email)) || (await env.CODES.get("wait:" + email))) return ok(cors);
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  const code = String(n).padStart(6, "0");
  await env.CODES.put("wait:" + email, "1", { expirationTtl: 60 });
  await env.CODES.put("otp:" + email, JSON.stringify({ code, tries: 0 }), { expirationTtl: 600 });
  try {
    await sendEmail(env, email, "Your sign-in code: " + code, codeEmail(code, env.SITE_URL || undefined));
  } catch (e) { console.log("code email failed", String(e)); }
  return ok(cors);
}

// Step 2: they type the code. We give this device a token.
async function verifyCode(request, env, cors) {
  let email = "", code = "";
  try { const j = await request.json(); email = clean(j.email); code = String(j.code || "").replace(/\D/g, ""); } catch {}
  const raw = validEmail(email) && await env.CODES.get("otp:" + email);
  if (!raw) return ok(cors, { ok: false });
  const otp = JSON.parse(raw);
  if (otp.tries >= 5) return ok(cors, { ok: false });
  if (code !== otp.code) {
    otp.tries++;
    await env.CODES.put("otp:" + email, JSON.stringify(otp), { expirationTtl: 600 });
    return ok(cors, { ok: false });
  }
  await env.CODES.delete("otp:" + email);

  // Each email can be signed in on a few devices (default 3). The oldest one is signed out.
  const token = hex(crypto.getRandomValues(new Uint8Array(24)));
  const listKey = "devices:" + email, max = Number(env.MAX_DEVICES) || 3;
  const list = JSON.parse((await env.CODES.get(listKey)) || "[]");
  list.push(token);
  while (list.length > max) await env.CODES.delete("sess:" + list.shift());
  await env.CODES.put(listKey, JSON.stringify(list));
  await env.CODES.put("sess:" + token, email);
  return ok(cors, { ok: true, token });
}

async function checkToken(request, env, cors) {
  let token = "";
  try { token = String((await request.json()).token || ""); } catch {}
  const email = /^[0-9a-f]{48}$/.test(token) && await env.CODES.get("sess:" + token);
  return ok(cors, { ok: !!email && !!(await env.CODES.get("paid:" + email)) });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // ALLOWED_ORIGIN can list several sites separated by commas, e.g. "https://a.pages.dev,https://falarbi.github.io"
    const allowed = String(env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
    const origin = request.headers.get("origin") || "";
    const cors = { "access-control-allow-origin": allowed.includes(origin) ? origin : allowed[0] || "", "vary": "origin", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST, OPTIONS" };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method === "POST") {
      if (url.pathname === "/paystack-webhook") return onPayment(request, env);
      if (url.pathname === "/request-code") return requestCode(request, env, cors);
      if (url.pathname === "/verify") return verifyCode(request, env, cors);
      if (url.pathname === "/check") return checkToken(request, env, cors);
    }
    return new Response("Student Prompt Generator", { status: 200 });
  }
};
