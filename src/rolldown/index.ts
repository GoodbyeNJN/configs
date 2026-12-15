import fsp from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import type { PreRenderedChunk } from "rolldown";

const NODE_MODULES_PATTERN = "/node_modules/";
export const rewriteNodeModulesChunkName = (chunk: PreRenderedChunk, dir = "external") => {
    const { facadeModuleId: id } = chunk;
    if (!id?.includes(NODE_MODULES_PATTERN)) return null;

    const name = id.slice(id.lastIndexOf(NODE_MODULES_PATTERN) + NODE_MODULES_PATTERN.length);

    return dir ? `${dir}/${name}` : name;
};

export const toExternalRegExps = (pkgs: string[]) => pkgs.map(p => new RegExp(`^${p}(/|$)`));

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

export const collectDependencies = async (
    cwd = process.cwd(),
    includes: ("dependencies" | "devDependencies" | "peerDependencies")[] = [
        "dependencies",
        "peerDependencies",
    ],
) => {
    const json = await fsp.readFile(path.join(cwd, "package.json"), "utf-8");
    const packageJson = JSON.parse(json);
    const { dependencies = {}, devDependencies = {}, peerDependencies = {} } = packageJson;

    const externals: string[] = [];
    for (const include of new Set(includes)) {
        switch (include) {
            case "dependencies":
                externals.push(...Object.keys(dependencies));
                break;
            case "devDependencies":
                externals.push(...Object.keys(devDependencies));
                break;
            case "peerDependencies":
                externals.push(...Object.keys(peerDependencies));
                break;
        }
    }

    return Array.from(new Set(externals));
};
