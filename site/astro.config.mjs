import { defineConfig } from "astro/config";

// GitHub Pages 项目页默认部署在 /china-emperors。
// 本地或其它路径预览：SITE_BASE=/ npm run build
const base = process.env.SITE_BASE ?? "/china-emperors";

export default defineConfig({
  site: "https://lpangfei.github.io",
  base,
  output: "static",
  publicDir: "../public",
  trailingSlash: "ignore",
  build: {
    format: "directory",
  },
});
