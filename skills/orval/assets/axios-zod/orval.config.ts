import { defineConfig } from 'orval'

export default defineConfig({
  client: {
    input: './openapi.yaml',
    output: {
      target: './src/generated/client.ts',
      client: 'axios-functions',
      override: { mutator: {
        path: './src/transport.ts',
        name: 'request',
      } },
    },
  },
  validators: {
    input: './openapi.yaml',
    output: {
      target: './src/generated/validators.ts',
      client: 'zod',
      override: { zod: { version: 3 } },
    },
  },
})
