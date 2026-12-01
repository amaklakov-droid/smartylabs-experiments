// Re-checks every transaction in evidence.json against public RPC endpoints.
// No keys needed. Prints status, block time, gas payer and the token transfers in each transaction.
import { readFileSync } from 'node:fs'
import { createPublicClient, decodeEventLog, erc20Abi, formatUnits, http } from 'viem'
import { baseSepolia, tempoModerato } from 'viem/chains'

const clients = {
  84532: createPublicClient({ chain: baseSepolia, transport: http('https://sepolia.base.org') }),
  42431: createPublicClient({ chain: tempoModerato, transport: http('https://rpc.moderato.tempo.xyz') }),
}
const { transactions, buyer, seller } = JSON.parse(readFileSync(new URL('./evidence.json', import.meta.url)))

let ok = true
for (const t of transactions) {
  const client = clients[t.chain_id]
  const receipt = await client.getTransactionReceipt({ hash: t.tx })
  const block = await client.getBlock({ blockNumber: receipt.blockNumber })
  const transfers = receipt.logs
    .map((log) => {
      try {
        const e = decodeEventLog({ abi: erc20Abi, data: log.data, topics: log.topics })
        return e.eventName === 'Transfer' ? e.args : null
      } catch {
        return null
      }
    })
    .filter(Boolean)
  const payment = transfers.find(
    (x) => x.from.toLowerCase() === buyer.toLowerCase() && x.to.toLowerCase() === seller.toLowerCase(),
  )
  const pass = receipt.status === 'success' && payment && formatUnits(payment.value, 6) === t.amount
  ok &&= Boolean(pass)
  console.log(
    `#${t.id} ${t.protocol} ${t.scheme} on ${t.network}: ${pass ? 'OK' : 'MISMATCH'}`,
    `| ${new Date(Number(block.timestamp) * 1000).toISOString()}`,
    `| gas paid by ${receipt.from}`,
    `| ${transfers.map((x) => `${x.from} -> ${x.to} ${formatUnits(x.value, 6)}`).join('; ')}`,
  )
}
process.exit(ok ? 0 : 1)
