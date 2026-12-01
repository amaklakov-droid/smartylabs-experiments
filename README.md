# Smarty Labs experiments

Reproducible experiments behind posts on the [Smarty Labs blog](https://smartylabs.io/blog).

When a post makes a claim we tested ourselves, the code and the evidence live here. That way
anyone can check the result or run the experiment again.

## What you'll find in each folder

Each experiment is a self-contained folder named `YYYY-MM-<topic>`. It holds:

- `README.md`: the question, what we did, what happened and what the evidence does and doesn't
  show;
- the code we ran, with pinned dependency versions;
- the evidence (transaction hashes, captured responses) and, where possible, a script that re-checks
  it from public data.

## Experiments

| Folder | Question | Blog post |
|---|---|---|
| [`2026-11-x402-or-mpp`](./2026-11-x402-or-mpp) | Can one API route accept both x402 and MPP payments? | [x402 or MPP? You Probably Don't Have to Choose](https://smartylabs.io/blog/x402-or-mpp-you-dont-have-to-choose) |

## Ground rules

- **Testnets only.** Nothing here moves real money.
- **No secrets.** Private keys and API keys are never committed. Each folder ships an
  `.env.example`; copy it to `.env` and fill in throwaway values.
- **Dated and versioned.** Libraries in this space change fast. Each experiment records the date it
  ran and the exact package versions, so a different result today may simply mean a newer release.
- **Evidence over claims.** If something didn't work or wasn't tested, the folder says so.

## License

[MIT](./LICENSE). Use the code freely, including commercially.
