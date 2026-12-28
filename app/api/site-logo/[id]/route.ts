import { readLogo } from '@/lib/logo-store';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const encoded = await readLogo(id);
  if (!encoded) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(new Uint8Array(Buffer.from(encoded, 'base64')), {
    headers: {
      'Content-Type': id.endsWith('.ico') ? 'image/x-icon' : 'image/webp',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
