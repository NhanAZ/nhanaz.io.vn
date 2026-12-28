import fs from "node:fs";
const vercelConfig = JSON.parse(
  fs.readFileSync(new URL("./vercel.json", import.meta.url), "utf8"),
);

const nextConfig = {
  devIndicators: false,
  trailingSlash: true,
  async redirects() {
    return [
      { source: "/docs/llms.txt", destination: "/llms.txt", permanent: true },
      ...["", "/en"].flatMap((prefix) => [
        { source: `${prefix}/library`, destination: `${prefix}/search/`, permanent: true },
        ...["blog", "wiki", "docs"].map((section) => ({
          source: `${prefix}/${section}`, destination: `${prefix}/search/`, permanent: true,
        })),
        ...["wiki", "docs"].map((section) => ({
          source: `${prefix}/${section}/:path*`, destination: `${prefix}/library/:path*/`, permanent: true,
        })),
      ]),
    ];
  },
  async rewrites() {
    return vercelConfig.rewrites || [];
  },
};

export default nextConfig;
