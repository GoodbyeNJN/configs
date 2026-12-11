import { defineConfig } from "rolldown";
import { dts } from "rolldown-plugin-dts";

import { collectExternalPackages } from "./src/rolldown";

export default defineConfig({
    input: {
        "oxlint/index": "src/oxlint/index.ts",
        "oxfmt/index": "src/oxfmt/index.ts",
        "rolldown/index": "src/rolldown/index.ts",
    },

    output: {
        dir: "dist",
        cleanDir: true,
        format: "esm",
        hashCharacters: "hex",
        chunkFileNames: "chunks/chunk-[hash].js",
    },

    platform: "node",
    external: await collectExternalPackages(import.meta.dirname),

    plugins: [dts()],
});
