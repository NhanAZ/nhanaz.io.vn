import fs from "node:fs";
const vercelConfig = JSON.parse(
  fs.readFileSync(new URL("./vercel.json", import.meta.url), "utf8"),
);

const nextConfig = {
  trailingSlash: true,
  async rewrites() {
    return vercelConfig.rewrites || [];
  },
};

export default nextConfig;
