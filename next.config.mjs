/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Old multi-page routes now live as sections of the single page.
  async redirects() {
    return [
      { source: "/projects", destination: "/#systems", permanent: true },
      { source: "/about", destination: "/#top", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/home", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
