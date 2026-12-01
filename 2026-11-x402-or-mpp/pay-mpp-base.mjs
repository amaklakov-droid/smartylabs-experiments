// An mppx client paying over MPP evm.charge (USDC on Base Sepolia). MPP only, no x402 fallback.
import { privateKeyToAccount } from 'viem/accounts'
import { Mppx, evm } from 'mppx/client'

const account = privateKeyToAccount(process.env.CLIENT_PRIVATE_KEY)
for (const url of process.argv.slice(2)) {
  const mppx = Mppx.create({
    polyfill: false,
    acceptPaymentPolicy: { origins: [new URL(url).origin] },
    methods: [evm.charge({ account, currencies: [evm.assets.baseSepolia.USDC], maxAmount: '1.00' })],
  })
  const res = await mppx.fetch(url)
  console.log(url, res.status, await res.text())
  const receipt = res.headers.get('payment-receipt')
  if (receipt) console.log('Payment-Receipt:', Buffer.from(receipt, 'base64url').toString())
}
