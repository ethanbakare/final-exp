import fs from 'fs';
import path from 'path';

// Everything named NEXT_PUBLIC_ is sent to the browser, so a key must never be read under such a name.
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const PUBLIC_SECRET = /NEXT_PUBLIC_\w*(KEY|TOKEN|SECRET|PASSWORD)/;
function refusePublicKeys(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules') refusePublicKeys(file);
    } else if (CODE.test(entry.name) && PUBLIC_SECRET.test(fs.readFileSync(file, 'utf8'))) {
      throw new Error(`${path.relative(import.meta.dirname, file)} reads a key under a NEXT_PUBLIC_ name: it would be sent to the browser.`);
    }
  }
}
const source = path.join(import.meta.dirname, 'src');
if (process.env.NODE_ENV === 'production' && fs.existsSync(source)) refusePublicKeys(source);

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  reactStrictMode: true,
  // only whether the email window can send, never the key itself; without it the buttons open the visitor's mail app
  env: { MAIL_WINDOW: process.env.RESEND_API_KEY && process.env.MAIL_TO ? '1' : '' },
  // Phones on the LAN load the dev server by IP; list that origin so Next serves
  // /_next/* and the HMR socket to it (it warns about cross-origin dev requests
  // otherwise). Extra origins can be added with DEV_ORIGINS="a,b".
  allowedDevOrigins: ['192.168.1.151', ...(process.env.DEV_ORIGINS ? process.env.DEV_ORIGINS.split(',') : [])],
  pageExtensions: ['tsx', 'ts'],
  eslint: {
    // Exclude tictactoe folder from linting during builds
    ignoreDuringBuilds: false,
    dirs: ['src/pages', 'src/projects/ai-confidence-tracker', 'src/projects/receipt-scanner', 'src/projects/dictate', 'src/projects/reading-practice', 'src/projects/clipperstream']
  },
  webpack: (config) => {
    // Relative to this file, not the process's working folder (a server started
    // from another checkout would otherwise resolve modules from that checkout's src).
    config.resolve.modules.push(path.resolve(import.meta.dirname, 'src'));
    return config;
  }
};

export default nextConfig; 