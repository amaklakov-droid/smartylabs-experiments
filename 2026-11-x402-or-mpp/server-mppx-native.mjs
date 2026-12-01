// Path B: native mppx. One route, three offers:
//   1. MPP tempo.charge - OUSD on Tempo testnet
//   2. MPP evm.charge   - USDC on Base Sepolia
//   3. x402 exact       - the same USDC offer, verified and settled by the x402.org facilitator
import express from 'express'
import { Mppx, evm, tempo } from 'mppx/express'

const OUSD = '0x20c0000000000000000000006a37DA5C996874BE'
const app = express()
const mppx = Mppx.create({
  methods: [
    tempo.charge({ currencies: [OUSD], recipient: process.env.SELLER_ADDRESS, testnet: true }),
    evm.charge({
      currency: evm.assets.baseSepolia.USDC,
      recipient: process.env.SELLER_ADDRESS,
      // 'resource' lets standard x402 clients (without the mppx route-binding extension) pay.
      x402: { facilitator: 'https://x402.org/facilitator', routeBinding: 'resource' },
    }),
  ],
  secretKey: process.env.MPP_SECRET_KEY,
})
app.get('/api/data', mppx.charge({ amount: '0.01', description: 'Premium data access' }), (req, res) =>
  res.json({ data: 'premium content' }),
)
app.listen(4403, () => console.log('native mppx server on http://localhost:4403/api/data'))
