// Generates public/og.png (1200x630) for social sharing previews.
// Run via `npm run generate:og` (also wired as a prebuild step).
import { ImageResponse } from 'next/og.js';
import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createElement as h } from 'react';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public');
mkdirSync(outDir, { recursive: true });

const WIDTH = 1200;
const HEIGHT = 630;

const style = {
  width: '100%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  background:
    'radial-gradient(circle at 20% 20%, #7c3aed 0%, transparent 50%), radial-gradient(circle at 80% 80%, #d946ef 0%, transparent 50%), #030712',
  fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  padding: '0 80px',
  textAlign: 'center',
};

const badge = {
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: '9999px',
  padding: '12px 28px',
  marginBottom: '36px',
  color: '#f5f5f5',
  fontSize: '24px',
  fontWeight: 600,
  letterSpacing: '0.05em',
  textTransform: 'uppercase',
};

const title = {
  fontSize: '92px',
  fontWeight: 900,
  letterSpacing: '-0.03em',
  color: '#ffffff',
  margin: 0,
  lineHeight: 1.05,
};

const subtitle = {
  fontSize: '40px',
  fontWeight: 600,
  marginTop: '28px',
  color: '#a1a1aa',
  lineHeight: 1.25,
};

const accent = {
  background: 'linear-gradient(90deg, #a78bfa, #f0abfc)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const dot = {
  width: '18px',
  height: '18px',
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #8b5cf6, #d946ef)',
  boxShadow: '0 0 20px rgba(217,70,239,0.8)',
};

async function main() {
  const response = new ImageResponse(
    h('div', { style }, [
      h('div', { style: badge }, [h('span', { style: dot }, ''), 'Free · Private · In your browser']),
      h('h1', { style: title }, ['Convert Images ', h('span', { style: accent }, 'Client-Side')]),
      h('p', { style: subtitle }, 'WEBP · PNG · JPEG — no uploads, no servers, unlimited.'),
    ]),
    { width: WIDTH, height: HEIGHT }
  );

  writeFileSync(join(outDir, 'og.png'), Buffer.from(await response.arrayBuffer()));
  console.log('Generated public/og.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
