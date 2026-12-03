import type { NextConfig } from 'next';

const isGitHubPages = process.env.GITHUB_PAGES === 'true';

const nextConfig: NextConfig = {
  // GitHub Pages serves static files only. Next.js exports the app to /out.
  output: 'export',
  trailingSlash: true,
  // The repository project site is served under /Accounts, not at the domain root.
  basePath: isGitHubPages ? '/Accounts' : '',
  // GitHub Pages has no Next.js image optimization server.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
