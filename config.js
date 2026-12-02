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
    "3c4fbd3e78ada16336e572fc0bee03ffa1fcb2addf3fcb7c0f8b0ca2514be556",
    "7dcc592dab8e57fbd8903317d0e12749e4ae526879f2ec03b2b34d911b10eaa9",
    "bdcfe9d5368eea68f27309ead124950117dc8254a067dd01556d4fe3be35626b",
    "8214eb21c53beabd04007e3953fb6063dba2938bc063cb2c4a5a5b2734c9ee22",
    "af744dc52f8d9c834c069e0959e0c19763670153a315921dbb18021837fa363c",
    "fe51eb6461d4e5359e920d2b2ff17c67551220043aac91228e2c695d398e1721",
    "ec3a749944f9d6e9a5064c4c76dbc02ada22a5d6bfafdc566a8c776955ebc82a",
    "5ac904733978fc9d5d703abd37aa00718c403f1720566967e2511e1548f70bbc",
    "75fafb983c8c9c7d1d4d2aa9d312c3eef68cf1aa971adf16275f5ad6d13fbd8e",
    "8bf042524171b4462811eafdff04d9608063160c1b376e6d63c1fd176f230004",
    "46267a23e17e418581be18c428969bbdaac3c96455e035057509c0897b80d535"
  ]
};
