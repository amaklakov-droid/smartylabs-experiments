# One API route, both x402 and MPP

**Question:** can a single HTTP endpoint accept payments over both x402 and the Machine Payments
Protocol (MPP), and what does that take?

**Blog post:** [x402 or MPP? You Probably Don't Have to Choose](https://smartylabs.io/blog/x402-or-mpp-you-dont-have-to-choose)

**Run on:** November 23, 2026, on Base Sepolia and Tempo testnet (Moderato).

**Versions:** `mppx` 0.21.1, `@x402/*` 2.32.0, `viem` 2.58.4, `express` 5.3.0, Node.js 25.

## Result

Yes. We paid one route three ways (x402, MPP on Base, MPP on Tempo) from a test wallet, and every
payment settled on-chain. Each payment moved 0.01 USDC or OUSD from our test buyer to our test
seller.

| # | Protocol | How it was paid | Server | Network | Transaction |
|---|---|---|---|---|---|
| 1 | x402 `exact` | standard x402 client, no MPP code | wrapped x402 server | Base Sepolia | [`0xdec49fcd…be90`](https://sepolia.basescan.org/tx/0xdec49fcd45007a3390acfee1e1731827152c26ddec2c41fc252e8d2ad2e8be90) |
| 2 | x402 `exact` | standard x402 client, no MPP code | native `mppx` server | Base Sepolia | [`0x680c1952…3e08`](https://sepolia.basescan.org/tx/0x680c1952cde7c971f455907b6cbb3997a1658292b3d7fb959145f17502f73e08) |
| 3 | MPP `evm.charge` | `mppx` client | wrapped x402 server | Base Sepolia | [`0xb2cc6d8d…8151`](https://sepolia.basescan.org/tx/0xb2cc6d8d2235b1eb375b89e35540c49cadcbad1b0a7b4f3b5d4fd2e3fec68151) |
| 4 | MPP `evm.charge` | `mppx` client | native `mppx` server | Base Sepolia | [`0x8cc95bf4…0250`](https://sepolia.basescan.org/tx/0x8cc95bf42de6b1f2aaec7336e914d4e4b6c44a798880460d8698dff28a270250) |
| 5 | MPP `tempo.charge` | `mppx` client | native `mppx` server | Tempo testnet | [`0xa7bb6088…6fbe`](https://explore.testnet.tempo.xyz/tx/0xa7bb6088a72a297d7b9dd534528c0e8c466f5094cde20a0634b0ca02b3e66fbe) |

Addresses:

- Buyer (test wallet): [`0xC9150E9451A8Ce82D9224A8f2cb42e01cD833Dd5`](https://sepolia.basescan.org/address/0xC9150E9451A8Ce82D9224A8f2cb42e01cD833Dd5)
- Seller (test wallet): [`0x6a1DD1E394976f17d05dA93c564F0c094d2991d2`](https://sepolia.basescan.org/address/0x6a1DD1E394976f17d05dA93c564F0c094d2991d2)

The same transactions are in [`evidence.json`](./evidence.json). If Basescan shows you a bot check,
[Blockscout](https://base-sepolia.blockscout.com/tx/0xdec49fcd45007a3390acfee1e1731827152c26ddec2c41fc252e8d2ad2e8be90)
shows the same data.

## What we found

1. **The one-line wrapper adds MPP on the same chain only.**
   - `server-x402-wrapped.mjs` keeps an existing x402 server and swaps one import for
     `mppx/x402/express`. Its 402 response then carries both an x402 offer and an MPP `evm.charge`
     offer, both for USDC on Base Sepolia.
   - The MPP guide at the time said the wrapper also offers payment on Tempo. In `mppx` 0.21.1 it
     doesn't. The source comments that a Tempo transaction is not an EIP-3009 payload.
   - A wallet that pays only on Tempo cannot pay the wrapped endpoint.
2. **Native `mppx` serves three offers from one route in about 20 lines.**
   `server-mppx-native.mjs` offers OUSD on Tempo, USDC on Base over MPP, and the same USDC offer over
   x402 through the public x402.org facilitator.
3. **On Base, MPP adds no new party to the payment.** All four Base Sepolia transactions (1–4) were
   sent by the same address, `0xd407e409E34E0b9afb99EcCeb609bDbcD5e7f1bf`, which paid the gas. Our
   servers never sent a transaction. The MPP offer on Base is verified and settled through the
   x402 facilitator, just like the x402 offer.
4. **On Tempo, the buyer sends the transaction itself.** Transaction 5 was sent by the buyer wallet.
   The network fee was charged in OUSD (0.000178) to a separate fee address, alongside the 0.01 payment
   to the seller.

## What this evidence shows, and what it doesn't

- **It shows** that five payments settled on public testnets, from our buyer to our seller, at the
  listed times. Anyone can check this without trusting us: run `npm run verify` or open the links.
- **It doesn't show which protocol carried a payment on Base.** On-chain, x402 `exact` and MPP
  `evm.charge` look identical: both settle a USDC transfer authorized with EIP-3009 and relayed by
  the facilitator. The protocol is visible only in the HTTP exchange. The receipts our clients
  received are in [`receipts/`](./receipts):
  - x402 returns a `PAYMENT-RESPONSE` header;
  - MPP returns a `Payment-Receipt` header with `method: "evm"`.

  We did not save the receipt for transaction 5; the transaction itself is on-chain.
- **It is not commerce.** Buyer and seller are both our own test wallets. This tests the mechanism,
  not demand.

## Check it yourself

No keys are needed to re-check the transactions:

```bash
npm install
npm run verify
```

`verify-onchain.mjs` reads `evidence.json`, fetches each transaction from public RPC endpoints, and
confirms that it succeeded and moved exactly 0.01 from the buyer to the seller.

## Run it yourself

1. **Prepare the keys.** Run `cp .env.example .env` and fill in throwaway testnet values: a seller
   address, a fresh buyer private key, and 32+ random bytes for `MPP_SECRET_KEY`.
2. **Fund the buyer.**
   - For Base Sepolia, get test USDC from the [Circle faucet](https://faucet.circle.com/). No ETH is
     needed, because the facilitator pays gas.
   - For Tempo, `pay-mpp-tempo.mjs` funds the buyer from the testnet faucet by itself.
3. **Start the servers**, each in its own terminal:

   ```bash
   npm run server:wrapped   # http://localhost:4402/api/data
   npm run server:native    # http://localhost:4403/api/data
   ```
4. **Pay**, then check the new transactions in a block explorer:

   ```bash
   npm run pay:x402 -- http://localhost:4402/api/data http://localhost:4403/api/data
   npm run pay:mpp-base -- http://localhost:4402/api/data http://localhost:4403/api/data
   npm run pay:mpp-tempo -- http://localhost:4403/api/data
   ```

To see the offers without paying, run `curl -i http://localhost:4403/api/data`. The 402 response
carries a `PAYMENT-REQUIRED` header (x402) and a `WWW-Authenticate: Payment` header with one challenge
per MPP offer.

## Notes for production

These come from `mppx` itself, not from our tests:

- **Replay protection.** `mppx` keeps replay protection in memory by default. With more than one
  server instance you need a shared store (Redis, Upstash, Cloudflare).
- **Error formats.** x402 and MPP report errors in different formats: x402 uses its own JSON, MPP
  uses RFC 9457 Problem Details. Clients that handle both should expect both.

## Files

| File | What it does |
|---|---|
| `server-x402-wrapped.mjs` | An x402 server (`exact`, USDC on Base Sepolia) wrapped with `mppx/x402/express` (port 4402) |
| `server-mppx-native.mjs` | Native `mppx`: MPP on Tempo, MPP on Base, and x402 on Base, on one route (port 4403) |
| `pay-x402.mjs` | A standard x402 client (`@x402/fetch`) with no MPP code |
| `pay-mpp-base.mjs` | An `mppx` client paying over MPP `evm.charge` on Base Sepolia |
| `pay-mpp-tempo.mjs` | Funds the buyer from the Tempo testnet faucet, then pays over MPP `tempo.charge` |
| `verify-onchain.mjs` | Re-checks every transaction in `evidence.json` from public RPC |
| `evidence.json` | Machine-readable list of the five transactions |
| `receipts/` | Payment receipts our clients received for transactions 1–4 |
