// Funds the buyer from the Tempo testnet faucet, then pays the native server over MPP tempo.charge (OUSD).
import { createClient, http } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { waitForTransactionReceipt } from 'viem/actions'
import { tempoModerato } from 'viem/chains'
import { Actions } from 'viem/tempo'
import { Fetch, tempo } from 'mppx/client'

const url = process.argv[2] ?? 'http://localhost:4403/api/data'
const account = privateKeyToAccount(process.env.CLIENT_PRIVATE_KEY)

const chain = createClient({ chain: tempoModerato, transport: http('https://rpc.moderato.tempo.xyz') })
const hashes = await Actions.faucet.fund(chain, { account })
await Promise.all(hashes.map((hash) => waitForTransactionReceipt(chain, { hash })))
console.log('funded from the Tempo testnet faucet:', hashes)

const pay = Fetch.from({
  acceptPaymentPolicy: { origins: [new URL(url).origin] },
  methods: [tempo.charge({ account })],
})
const res = await pay(url)
console.log(url, res.status, await res.text())
const receipt = res.headers.get('payment-receipt')
if (receipt) console.log('Payment-Receipt:', Buffer.from(receipt, 'base64url').toString())
