import { execSync } from "node:child_process";
import { defineConfig } from "vitest/config";
import { pagesBase, resolveBuildId } from "./src/site.ts";

function escapeAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}

export default defineConfig({
  base: pagesBase,
  plugins: [
    {
      name: "photo-wall-build",
      transformIndexHtml(html) {
        const gitSha = execSync("git rev-parse HEAD", { encoding: "utf8" });
        const buildId = escapeAttribute(
          resolveBuildId(process.env.GITHUB_SHA, gitSha),
        );
        return html.replaceAll("__PHOTO_WALL_BUILD__", buildId);
      },
    },
  ],
  test: {
    environment: "node",
  },
});
