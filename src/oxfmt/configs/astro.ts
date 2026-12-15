import type { OxfmtConfig } from "oxfmt";

import { getEnableOrConfig } from "@/shared/options";

import { defaultOptions } from "../options";
import type { Options } from "../types";

export const astro = (options: Options): OxfmtConfig => {
    const { enable, config } = getEnableOrConfig("astro", options, defaultOptions);
    if (!enable) return { astro: false };

    return {
        astro: {
            allowShorthand: true,
            compressHTML: "jsx",
            skipFrontmatter: false,

            ...config,
        },
    };
};
