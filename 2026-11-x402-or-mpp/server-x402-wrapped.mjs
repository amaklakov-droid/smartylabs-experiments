// Path A: an existing x402 server, wrapped with mppx so the same route also speaks MPP.
// The wrapper advertises MPP only on the same chain and asset as the x402 offer (USDC on Base Sepolia).
import { HTTPFacilitatorClient, x402ResourceServer } from '@x402/core/server'
import { ExactEvmScheme } from '@x402/evm/exact/server'
import express from 'express'
import { mpp } from 'mppx/x402/express'

const app = express()
const facilitator = new HTTPFacilitatorClient({ url: 'https://x402.org/facilitator' })
const resourceServer = new x402ResourceServer(facilitator).register('eip155:84532', new ExactEvmScheme())
const routes = {
  'GET /api/data': {
    accepts: [{ network: 'eip155:84532', payTo: process.env.SELLER_ADDRESS, price: '$0.01', scheme: 'exact' }],
    description: 'Premium data access',
    mimeType: 'application/json',
  },
}
app.use(mpp(routes, resourceServer, { secretKey: process.env.MPP_SECRET_KEY }))
app.get('/api/data', (req, res) => res.json({ data: 'premium content' }))
app.listen(4402, () => console.log('wrapped x402 server on http://localhost:4402/api/data'))
