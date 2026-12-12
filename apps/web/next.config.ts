import type { NextConfig } from "next";

const config: NextConfig = {
  // The content schema package ships TypeScript source.
  transpilePackages: ["@nopelo/content-schema"],
};

export default config;
