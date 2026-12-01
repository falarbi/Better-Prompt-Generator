# Code sender (Cloudflare Worker)

When a student pays on Paystack, this makes an access code and texts it to them.

## One-time setup (about 15 minutes)
1. Install Node, then in this folder: `npx wrangler login`
2. `npx wrangler kv namespace create CODES` and paste the printed id into `wrangler.toml`.
3. `npx wrangler secret put PAYSTACK_SECRET` and paste your Paystack **secret** key when asked (it is hidden and stays in Cloudflare).
4. `npx wrangler secret put SMS_API_KEY` for your SMS provider (once chosen).
5. `npx wrangler deploy` and copy the address it prints.
6. Paystack dashboard > Settings > API Keys & Webhooks > Live Webhook URL: `<that address>/paystack-webhook`
7. Put the same address in `config.js` as `api`.

If a text fails to send, the code is saved under `ref:<reference>` in the CODES store, so you can send it by hand.
