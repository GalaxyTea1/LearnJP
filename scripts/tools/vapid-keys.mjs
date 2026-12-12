// Makes a VAPID key pair for the daily study reminders (backend/cloudflare/push.ts).
//
//   node scripts/tools/vapid-keys.mjs
//
// Store both values as Worker secrets, for each environment:
//   npx wrangler secret put VAPID_PUBLIC_KEY --config wrangler.staging.json
//   npx wrangler secret put VAPID_PRIVATE_KEY --config wrangler.staging.json
// Keep the pair once browsers have subscribed: a new pair makes every existing subscription stop working.
import { webcrypto } from 'node:crypto';

const pair = await webcrypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const raw = Buffer.from(await webcrypto.subtle.exportKey('raw', pair.publicKey));
const { d } = await webcrypto.subtle.exportKey('jwk', pair.privateKey);
console.log(`VAPID_PUBLIC_KEY=${raw.toString('base64url')}`);
console.log(`VAPID_PRIVATE_KEY=${d}`);
