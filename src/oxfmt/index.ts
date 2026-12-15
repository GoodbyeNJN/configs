import type { OxfmtConfig } from "oxfmt";

import { astro } from "./configs/astro";
import { defaults } from "./configs/defaults";
import { imports } from "./configs/imports";
import { jsdoc } from "./configs/jsdoc";
import { jsonc } from "./configs/jsonc";
import { pkg } from "./configs/pkg";
import { tailwind } from "./configs/tailwind";
import { yaml } from "./configs/yaml";
import type { Options } from "./types";

export type { Options, OxfmtConfig };

export const withConfig = (options: Options = {}, config: OxfmtConfig = {}): OxfmtConfig => {
    return {
        ...defaults(options),
        ...config,

        ...astro(options),
        ...imports(options),
        ...jsdoc(options),
        ...pkg(options),
        ...tailwind(options),

        overrides: [
            ...(jsonc(options).overrides ?? []),
            ...(yaml(options).overrides ?? []),
            ...(config.overrides ?? []),
        ],
    };
};
