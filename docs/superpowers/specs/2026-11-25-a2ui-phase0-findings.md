# A2UI Phase 0 findings (spike notes)

Date: 2026-11-25. Source: https://a2ui.org/llms-full.txt (read in full), plus throwaway installs outside the repo. No product code changed.

## Verified
- Protocol **v1.0** is current. Agent-to-renderer messages: `createSurface` (v1.0 can carry `components` and `dataModel` inline), `updateComponents`, `updateDataModel` (path + value), plus surface deletion. Envelope: `{"version":"1.0", "<messageName>": {...}}`.
- Renderer-to-agent: `action {name, surfaceId, sourceComponentId, timestamp, context, userMessage?}` and `callAgentFunction` (v1.0 RPC). `userMessage` is meant for LLM history, which suits our chat-history needs.
- Components are a flat list with ID references; data binding uses `{"@path": "/json/pointer"}`; custom catalogs are JSON Schema plus a React implementation (`createComponentImplementation`).
- Web packages (all 0.16.1): `@a2ui/react`, `@a2ui/web_core` (import `@a2ui/web_core/v1_0`), `@a2ui/markdown-it` 0.2.4. React 17-19 supported.
- Python: `a2ui-agent-sdk` installs cleanly (pydantic, jsonschema, pyyaml; no conflicts in a fresh venv). Modules include `a2ui.processor.A2uiGenerator`, `a2ui.inference_formats` (Express, direct JSON), `a2ui.core` (catalog + validation), `a2ui.parser`. Python 3.12 is fine.
- `MessageProcessor.processMessages([...])` accepted a v1.0 `createSurface` with inline components and data model, and `getSurfaces()` returned the surface.

## Findings that change the plan
1. **`A2uiSurface` cannot be server-rendered.** `renderToString` throws "Missing getServerSnapshot" (`useSyncExternalStore`). The chat surface must be client-only. Per this repo's Next docs (`node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`), `dynamic(() => import(...), { ssr: false })` works only inside a Client Component (not a Server Component), which matches how the tutor panel is built.
2a. **Python agent API (read from the installed package):** `A2uiGenerator(catalogs=[CatalogConfig(...)], examples=None, inference_format_factory=ExpressFormatFactory())`, then `generator.create_processor(renderer_capabilities)` returns a request processor bound to the client's catalogs. It exposes `parse_response` and `open_stream`. The client must therefore send its renderer capabilities (supported catalog ids) with each request, so the chat request body needs a new field.
2. **zod versions.** `@a2ui/react` and `@a2ui/web_core` need `zod ^3.25.76`; our frontend uses `zod ^4.4.3`. npm nests a second zod 3.25.76 so installs work, but it ships two zod copies. Our own validation code must keep importing zod 4 and never pass zod types across the boundary.
3. **Basic catalog renders as custom elements** (`<a2ui-basic-column>` etc., Lit-style, styled via `injectBasicCatalogStyles()` which needs a real browser `CSSStyleSheet`). jsdom cannot test rendering, so component tests need a real browser; reducer/processor logic can still be tested in node.
4. `npm audit` on the scratch install reports 4 high-severity advisories (one is a zod advisory for `<4.6.6`, likely the nested 3.25.76). Needs a look before we add the dependency.
5. The TypeScript agent SDK is early; use the **Python** `a2ui-agent-sdk` on our FastAPI side. Known gaps from the repo: truncation not detectable after compile, bindings inside array items rejected in Python Express.

## Verified in a real browser and in Python (follow-up run)
- **Browser (headless Chromium, esbuild bundle of `@a2ui/react` + basic catalog, React 19):** the surface rendered ("**Maths** mastery" as markdown, card, bound text `Algebra 82%`, button). Clicking the button emitted `{name:"practice", surfaceId, sourceComponentId, timestamp, context:{topic:"geometry"}, userMessage:"Practice geometry"}`. A later `updateDataModel` changed the bound text to `Algebra 90%` in place. No console errors. Bundle was ~2.8 MB unminified (dev build), so lazy-load it.
- **Python (`a2ui-agent-sdk`, BasicCatalog v1.0, Express format):** fed an LLM-style reply in 7-character chunks. Plain text and A2UI came out as separate parts (`TextPart`, `A2uiPart`), and the A2UI side streamed progressively: first `createSurface` (+ partial components), then `updateComponents` as text grew, then final layout. Data binding syntax `$/algebra` compiled to `{"@path":"/algebra"}`. An unknown component (`Gauge`) raised `A2uiCompilationValidationError: Unknown function 'Gauge' not defined in catalog ... Please correct the syntax error in your Express DSL.`, which can be fed back to the model for a retry.
- The `prompt_snippet` for the basic catalog is ~23,000 characters (roughly 6k tokens) per turn. A small custom catalog should shrink it, and it is a stable prefix that prompt caching can cover.
- Correction to finding 2a: because we own both the agent and the client, capability negotiation is not needed. Hard-code the catalog on both sides (the docs say this is fine); `create_processor({"1.0": {"supportedCatalogIds": [...]}}, state=state)` is the call, with one `RendererState` kept per thread.
- Audit detail: the 4 advisories are all GHSA-mrhx-c7xc-m3w5 (zod can exhaust memory validating oversized constrained collections) in the nested zod 3.25.76 inside `@a2ui/react` / `@a2ui/web_core`. "No fix available" upstream. It matters only if untrusted oversized input is validated; our surfaces come from our own server after our own validator, so risk is low, but we should cap message size server-side and re-check when the packages bump zod.

## Not yet verified (finish before Phase 2 ships)
- A custom catalog component (our `StatCard`, `Quiz`, etc.) registered with `createComponentImplementation` and a matching Python `Catalog`.
- Running the generator against our real LangGraph model output, and styling the basic catalog with our Tailwind tokens (it injects its own stylesheet).
- Resume/replay: rebuilding a `RendererState` from persisted messages.

## Gate decision
Message names and APIs are now known from the official docs, so the design can proceed. Browser render, action round-trip, in-place update, and Python streaming/validation all passed. Phase 2 can start once the custom-catalog and real-LangGraph checks above are done in the first Phase 2 task.
