import { assets } from './assets.js';
import { submitContact } from './contact.js';

const types = {
  css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  html: 'text/html; charset=utf-8', pdf: 'application/pdf', webp: 'image/webp',
  glb: 'model/gltf-binary', svg: 'image/svg+xml', png: 'image/png',
};

export default {
  async fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === '/api/contact') return submitContact(request, env);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const path = pathname === '/' ? '/index.html' : pathname;
    if (!Object.hasOwn(assets, path)) return new Response('Not found', { status: 404 });
    const type = types[path.split('.').at(-1)] || 'application/octet-stream';
    const headers = {
      'Content-Type': type,
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    };
    if (path === '/Sanika_Parate.pdf' && searchParams.get('download') === '1') {
      headers['Content-Disposition'] = 'attachment; filename="Sanika_Parate.pdf"';
    }
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(assets[path]), (byte) => byte.charCodeAt(0)), { headers });
  },
};
