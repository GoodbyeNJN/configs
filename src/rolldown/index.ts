import fsp from "node:fs/promises";
import path from "node:path";

import type { ChunkFileNamesFunction } from "rolldown";

const NODE_MODULES_PATTERN = "/node_modules/";
export const rewriteNodeModulesChunkName: ChunkFileNamesFunction = chunk => {
    const { facadeModuleId: id } = chunk;
    if (!id?.includes(NODE_MODULES_PATTERN)) return "[name].js";

    return id.slice(id.lastIndexOf(NODE_MODULES_PATTERN) + NODE_MODULES_PATTERN.length);
};

export const mapPathsToEntry = (paths: string[], cwd = process.cwd()) => {
    const entries = paths.map(filepath => {
        const extname = path.extname(filepath);
        const relative = path.relative(cwd, filepath);
        const entry =
            extname.length > 0 ? relative.slice(0, relative.length - extname.length) : relative;
        const normalized = path.sep !== "/" ? entry.split(path.sep).join("/") : entry;

        return [normalized, filepath] as const;
    });

    return Object.fromEntries(entries);
};

export const collectExternalPackages = async (cwd: string, additions: string[] = []) => {
    const json = await fsp.readFile(path.join(cwd, "package.json"), "utf-8");
    const packageJson: {
        dependencies?: Record<string, string>;
        peerDependencies?: Record<string, string>;
    } = JSON.parse(json);

    const { dependencies = {}, peerDependencies = {} } = packageJson;
    const externals = [
        ...Object.keys(dependencies),
        ...Object.keys(peerDependencies),
        ...additions,
    ].map(dep => new RegExp(`^${dep}(/|$)`));

    return externals;
};
