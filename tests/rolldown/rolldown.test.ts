import path from "node:path";

import type { PreRenderedChunk } from "rolldown";
import { expect, suite, test } from "vitest";

import { collectDependencies, mapPathsToEntry, rewriteNodeModulesChunkName } from "@/rolldown";

const mockChunk = (id: string) =>
    ({
        facadeModuleId: id,
    }) as PreRenderedChunk;

suite("rewriteNodeModulesChunkName", () => {
    test("should rewrite for node_modules", () => {
        const result = rewriteNodeModulesChunkName(
            mockChunk("/path/to/project/node_modules/some-package/index.js"),
        );
        expect(result).toBe("external/some-package/index.js");
    });

    test("should rewrite for node_modules with custom directory", () => {
        const result = rewriteNodeModulesChunkName(
            mockChunk("/path/to/project/node_modules/some-package/index.js"),
            "lib",
        );
        expect(result).toBe("lib/some-package/index.js");
    });

    test("should not rewrite for non-node_modules", () => {
        const result = rewriteNodeModulesChunkName(mockChunk("/path/to/project/src/index.js"));
        expect(result).toBe(null);
    });
});

suite("mapPathsToEntry", () => {
    test("should map paths", () => {
        const result = mapPathsToEntry(["/path/to/project/src/index.js"], "/path/to/project/src");
        expect(result).toEqual({ index: "/path/to/project/src/index.js" });
    });

    test("should map subdirectory paths", () => {
        const result = mapPathsToEntry(
            ["/path/to/project/src/subdir/index.js"],
            "/path/to/project/src",
        );
        expect(result).toEqual({
            "subdir/index": "/path/to/project/src/subdir/index.js",
        });
    });

    test("should map mixed paths", () => {
        const result = mapPathsToEntry(
            ["/path/to/project/src/index.js", "/path/to/project/src/subdir/index.js"],
            "/path/to/project/src",
        );
        expect(result).toEqual({
            index: "/path/to/project/src/index.js",
            "subdir/index": "/path/to/project/src/subdir/index.js",
        });
    });
});

suite("collectDependencies", () => {
    test("should collect dependencies and peerDependencies", async () => {
        const result = await collectDependencies(
            path.join(import.meta.dirname, "all-dependencies"),
        );
        expect(result).toEqual(["some-package", "some-peer-package"]);
    });

    test("should collect nothing with no dependencies", async () => {
        const result = await collectDependencies(path.join(import.meta.dirname, "no-dependencies"));
        expect(result).toEqual([]);
    });

    test("should collect with custom dependency types", async () => {
        const result = await collectDependencies(
            path.join(import.meta.dirname, "all-dependencies"),
            ["devDependencies"],
        );
        expect(result).toEqual(["some-dev-package"]);
    });
});
