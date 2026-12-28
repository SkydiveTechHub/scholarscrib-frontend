"use client";

import dynamic from "next/dynamic";

/**
 * A2uiSurface cannot be server-rendered (it reads external stores without a
 * server snapshot), and the renderer is large. Load it in the browser only,
 * when a message actually has a surface.
 */
export const A2uiLazy = dynamic(() => import("./a2ui-view"), { ssr: false });
