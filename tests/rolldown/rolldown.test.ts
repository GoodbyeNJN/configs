import path from "node:path";

import type { PreRenderedChunk } from "rolldown";
import { suite, test, expect } from "vitest";

import { rewriteNodeModulesChunkName, mapPathsToEntry, collectExternalPackages } from "@/rolldown";

const mockChunk = (id: string) =>
    ({
        facadeModuleId: id,
    }) as PreRenderedChunk;

suite("rewriteNodeModulesChunkName", () => {
    test("should rewrite for node_modules", () => {
        const result = rewriteNodeModulesChunkName(
            mockChunk("/path/to/project/node_modules/some-package/index.js"),
        );
        expect(result).toBe("some-package/index.js");
    });

    test("should not rewrite for non-node_modules", () => {
        const result = rewriteNodeModulesChunkName(mockChunk("/path/to/project/src/index.js"));
        expect(result).toBe("[name].js");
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

suite("collectExternalPackages", () => {
    test("should collect from dependencies", async () => {
        const result = await collectExternalPackages(
            path.join(import.meta.dirname, "dependencies"),
        );
        expect(result).toEqual([/^some-package(\/|$)/]);
    });

    test("should collect from peer dependencies", async () => {
        const result = await collectExternalPackages(
            path.join(import.meta.dirname, "peer-dependencies"),
        );
        expect(result).toEqual([/^some-peer-package(\/|$)/]);
    });

    test("should collect from both dependencies and peer dependencies", async () => {
        const result = await collectExternalPackages(
            path.join(import.meta.dirname, "both-dependencies"),
        );
        expect(result).toEqual([/^some-package(\/|$)/, /^some-peer-package(\/|$)/]);
    });

    test("should collect nothing with no dependencies", async () => {
        const result = await collectExternalPackages(
            path.join(import.meta.dirname, "no-dependencies"),
        );
        expect(result).toEqual([]);
    });

    test("should collect with additional packages", async () => {
        const result = await collectExternalPackages(
            path.join(import.meta.dirname, "dependencies"),
            ["additional-package"],
        );
        expect(result).toEqual([/^some-package(\/|$)/, /^additional-package(\/|$)/]);
    });
});
