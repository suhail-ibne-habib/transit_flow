import { createAuthClient } from 'better-auth/react'
import { inferAdditionalFields } from 'better-auth/client/plugins'

export const authClient = createAuthClient({
  // Same origin — Vite proxies /api → Express
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: ['customer', 'admin'],
        },
        // Optional on register; also used for passenger prefill later.
        phone: {
          type: 'string',
          required: false,
        },
      },
    }),
  ],
})
