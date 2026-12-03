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

export function codeEmail(code, site = SITE) {
  return shell(`
<h1 style="margin:0 0 8px;font-size:22px">Your sign-in code</h1>
<p style="margin:0 0 16px">Enter this code on the site to unlock the app:</p>
<p style="margin:0 0 16px;padding:16px;background:#eef3ff;border-radius:14px;text-align:center;font-size:34px;font-weight:700;letter-spacing:8px;color:#1f4fbf">${code}</p>
<p style="margin:0 0 8px;color:#4a5570;font-size:14px">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p>`, site);
}

export function welcomeEmail(site = SITE) {
  return shell(`
<h1 style="margin:0 0 8px;font-size:22px">You're in. Thank you!</h1>
<p style="margin:0 0 16px">Your payment went through. To start:</p>
<p style="margin:0 0 6px"><strong>1.</strong> Open the app and tap <strong>Already paid? Sign in</strong>.</p>
<p style="margin:0 0 20px"><strong>2.</strong> Enter this email address. We'll send you a 6-digit code.</p>
<p style="margin:0 0 20px"><a href="${site}" style="display:inline-block;padding:13px 26px;background:#1f4fbf;color:#ffffff;text-decoration:none;font-weight:700;border-radius:12px">Open the app</a></p>
<p style="margin:0 0 8px;color:#4a5570;font-size:14px">You can sign in on up to 3 devices with the same email.</p>`, site);
}
