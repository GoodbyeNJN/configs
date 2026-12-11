import type { OxfmtConfig } from "oxfmt";

import { getEnableOrConfig } from "@/shared/options";

import { defaultOptions } from "../options";
import type { Options } from "../types";

export const imports = (options: Options): OxfmtConfig => {
    const { enable, config } = getEnableOrConfig("import", options, defaultOptions);
    if (!enable) return { sortImports: false };

    return {
        sortImports: {
            ignoreCase: true,
            newlinesBetween: true,
            order: "asc",
            partitionByComment: false,
            partitionByNewline: false,
            sortSideEffects: true,

            ...config,

            groups: config.groups ?? [
                "side_effect",
                ["value-builtin", "type-builtin"],
                ["value-external", "type-external"],
                ["value-internal", "value-subpath", "type-internal", "type-subpath"],
                [
                    "value-parent",
                    "value-sibling",
                    "value-index",
                    "type-parent",
                    "type-sibling",
                    "type-index",
                ],
                ["style", "side_effect_style"],
                "unknown",
            ],
        },
    };
};
