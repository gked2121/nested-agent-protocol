import { webcrypto } from 'node:crypto'
import { z } from 'zod'
import { reply } from './agent.mjs'

const { subtle } = webcrypto
const rsa = { name: 'RSA-OAEP', hash: 'SHA-256' }
const request = z.strictObject({
  question: z.string().trim().min(1).max(400),
  previous: z.enum(['Basil', 'Mint']).optional()
})
export const envelope = z.strictObject({
  wrapped: z.string().base64().max(512),
  nonce: z.string().base64().length(16),
  ciphertext: z.string().base64().max(4096)
})
const decode = s => Buffer.from(s, 'base64')
const encode = bytes => Buffer.from(bytes).toString('base64')

export async function makeRelay(enabled) {
  const keys = await subtle.generateKey({
    ...rsa, modulusLength: 2048, publicExponent: Uint8Array.of(1, 0, 1)
  }, false, ['encrypt', 'decrypt'])
  return {
    publicKey: await subtle.exportKey('jwk', keys.publicKey),
    async turn(input) {
      if (!enabled()) throw Error('Unavailable')
      const wire = envelope.parse(input)
      const raw = await subtle.decrypt(rsa, keys.privateKey, decode(wire.wrapped))
      const key = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt', 'encrypt'])
      const clear = await subtle.decrypt({ name: 'AES-GCM', iv: decode(wire.nonce) }, key, decode(wire.ciphertext))
      const result = reply(request.parse(JSON.parse(new TextDecoder().decode(clear))))
      const iv = webcrypto.getRandomValues(new Uint8Array(12))
      const bytes = await subtle.encrypt({ name: 'AES-GCM', iv }, key, Buffer.from(JSON.stringify(result)))
      if (!enabled()) throw Error('Unavailable')
      return { nonce: encode(iv), ciphertext: encode(bytes) }
    }
  }
}
