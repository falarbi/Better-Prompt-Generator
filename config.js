// Edit these, then push. Nothing here is secret.
window.PAY = {
  // THE SWITCH: false = everyone uses the app free (lock screen hidden). Set to true when payments are ready.
  enabled: false,
  // Your Paystack Payment Page link (looks like https://paystack.shop/pay/your-name)
  link: "https://paystack.shop/pay/1y7xm7ntea",
  listPrice: "GH₵ 25",   // the "full price" shown crossed out
  price: "GH₵ 10",       // the launch price students pay
  // Address of your Cloudflare Worker (see worker/README.md). Signs paid students in by email.
  api: "https://prompt-codes.francislarbi1134.workers.dev",
  // Gift codes you hand out for free (stored as SHA-256 hashes, so the codes themselves aren't visible here)
  hashes: [
    "0bdd259e857c51f8a436ee0ea4acd43663bc3529a58d8e3394373ccbd7348022",
    "fdb24a865e97e545afe6a2288d9b5c98182fcfef1867883c2b8c7f22f0942599",
    "da78e82c6efe702f1ea34ea2873a635b32288a0fc8f40b6c26e1b53e4948ff13",
    "95c13aecc3f211e449228eeb8656bd2074bf06dabcea6acd3a408cda0049f2b9",
    "3c4fbd3e78ada16336e572fc0bee03ffa1fcb2addf3fcb7c0f8b0ca2514be556"
  ]
};
