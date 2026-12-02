# Sign-in server (Cloudflare Worker)

When a student pays on Paystack, this remembers their email. Later they type that email on the site, get a 6-digit code by email, and unlock the app. Each paid email works on up to 3 devices.

## One-time setup (about 20 minutes)
1. **Brevo (email sender):** make a free account at brevo.com, verify the sender email you'll send from, and create an API key (SMTP & API > API keys).
2. In this folder: `npx wrangler login`
3. `npx wrangler kv namespace create CODES` and paste the printed id into `wrangler.toml`. Also set `SENDER_EMAIL` there to the email you verified in Brevo.
4. `npx wrangler secret put PAYSTACK_SECRET` and paste your Paystack **secret** key when asked (hidden, stays in Cloudflare).
5. `npx wrangler secret put BREVO_API_KEY` and paste the Brevo key.
6. `npx wrangler deploy` and copy the address it prints.
7. Paystack dashboard > Settings > API Keys & Webhooks > Live Webhook URL: `<that address>/paystack-webhook`
8. Put the same address in `config.js` as `api`.

## Give someone free access
`npx wrangler kv key put --binding=CODES "paid:friend@example.com" "{\"gift\":true}"`
They then sign in with that email like anyone else. Remove with `kv key delete`.

## Switch someone off
`npx wrangler kv key delete --binding=CODES "paid:someone@example.com"` (their devices are signed out on next visit).

## Easier way: no installs, all in the Cloudflare website
1. dash.cloudflare.com > Workers & Pages > Create > Workers > start from "Hello World" > name it `prompt-codes` > Deploy.
2. Click **Edit code**, delete everything, paste all of `paste-into-cloudflare.js`, click **Deploy**.
3. Workers & Pages > Storage & Databases > KV > Create a namespace named `CODES`.
4. Your worker > Settings > Bindings > Add > KV namespace: variable name `CODES`, pick the namespace.
5. Settings > Variables and Secrets: add text variables ALLOWED_ORIGIN = `https://falarbi.github.io`, PRICE_PESEWAS = `1000`, SENDER_EMAIL = your verified sender, SENDER_NAME = `Student Prompt Generator`, MAX_DEVICES = `3`. Add **secrets** PAYSTACK_SECRET and BREVO_API_KEY.
6. Copy the worker address (ends in `.workers.dev`), then do steps 7 and 8 from the list above.
