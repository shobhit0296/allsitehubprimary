import { createHash } from 'node:crypto';
import { Redis } from '@upstash/redis';
import sharp from 'sharp';

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const store = url && token ? new Redis({ url, token }) : null;

export async function saveLogo(input: Buffer) {
  if (!input.length || input.length > 5 * 1024 * 1024) throw new Error('Invalid logo size');
  const ico = input.length >= 22 && input.readUInt32LE(0) === 65536;
  const bytes = ico ? input : await sharp(input, { limitInputPixels: 16000000 })
    .resize(640, 320, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 90 }).toBuffer();
  if (bytes.length > 512 * 1024) throw new Error('Logo too large');
  const encoded = bytes.toString('base64');
  if (!store) return 'data:image/' + (ico ? 'x-icon' : 'webp') + ';base64,' + encoded;
  const id = createHash('sha256').update(bytes).digest('hex') + (ico ? '.ico' : '.webp');
  await store.set('ash:logo:' + id, encoded);
  return '/api/site-logo/' + id;
}

export async function readLogo(id: string) {
  if (!store || !/^[a-f0-9]{64}\.(webp|ico)$/.test(id)) return null;
  return store.get<string>('ash:logo:' + id);
}
