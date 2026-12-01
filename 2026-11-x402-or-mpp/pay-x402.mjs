// A standard x402 client (no mppx code). Pays every URL given on the command line.
// Needs USDC on Base Sepolia in the buyer wallet (Circle faucet). No ETH needed: the facilitator pays gas.
import { x402Client } from '@x402/core/client'
import { ExactEvmScheme } from '@x402/evm/exact/client'
import { wrapFetchWithPayment } from '@x402/fetch'
import { privateKeyToAccount } from 'viem/accounts'

const account = privateKeyToAccount(process.env.CLIENT_PRIVATE_KEY)
const client = new x402Client()
client.register('eip155:*', new ExactEvmScheme(account))
const pay = wrapFetchWithPayment(fetch, client)

for (const url of process.argv.slice(2)) {
  const res = await pay(url)
  console.log(url, res.status, await res.text())
  const header = res.headers.get('payment-response')
  if (header) console.log('PAYMENT-RESPONSE:', Buffer.from(header, 'base64').toString())
}
