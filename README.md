# Persian Phone Alias Audit

An original, bilingual, local-only QA diagnostic for identifying multiple input representations that map to the same Iranian mobile-shaped string. It is not a phone-input component, validator of assigned numbers, SMS tool, or carrier lookup. The embedded numbers are fabricated fixtures; don't call or message them.

## Why this exists

- [react-phone-input-2 #459](https://github.com/bl00mber/react-phone-input-2/issues/459) discusses Persian/Arabic digit input.
- [Base UI #4718](https://github.com/mui/base-ui/issues/4718) is additional input behavior context.
- [Persian Labs mobile input](https://ui.persian-labs.ir/docs/components/mobile-number-input) and [irphone](https://github.com/Navid2zp/irphone) are existing input/normalization tools. This project tests batch alias collisions and rejection cases rather than replacing a production input.

## Run locally

Node.js 24 recommended. Install dependencies with npm install; npm run dev opens the local Vite server. npm run build creates a static bundle. npm test runs the TypeScript unit suite; npx playwright install chromium then npm run test:e2e runs Playwright against the built production preview. Set CHROMIUM_PATH to an existing supported Chromium executable if needed.

## Supported policy

Accepted: Persian, Arabic-Indic and ASCII digits, including mixed scripts; domestic 09 + nine digits, +989 + nine digits, 00989 + nine digits; single ASCII spaces or hyphens between digit groups; outer ASCII spaces. Rejected: foreign prefixes, missing/extra digits, domestic zero retained after country prefix, fullwidth digits, arbitrary punctuation, controls, extensions and repeated separators. Maximum 100 characters per row and 500 rows per audit; blank rows and unprocessed rows counted separately.

Groups distinguish repeated identical inputs from distinct raw aliases. Extra rows are accepted rows minus canonical groups. Synthetic sample: seven accepted rows, three rejected rows, three canonical groups, four extra rows, two groups with differing aliases.

All processing is local in browser memory; no persistent storage, lookup or external requests. The input textarea necessarily exposes entered values. Canonicals are masked by default, optionally revealed locally; the download contains group IDs, line positions, counts and rejection reasons only. This is shape normalization for QA, not proof a number is allocated, valid or owned. Do not enter production personal information. The test does not establish screen-reader compatibility or exhaustive WCAG conformance.

## Verification

26 unit tests pass with Node 24.24.0, 7 production-preview browser tests pass with Playwright 1.65.2 and Chromium 158. TypeScript 5.9.3 and Vite 6.4.6 production build pass. React 19.3.1. Tests used the already installed versions of these tools, not a newly downloaded lockfile. No dependency audit or external hosted deployment was performed.

The browser tests cover fixture counts, editable inputs, clearing/reloading, masked values and explicit reveal, language and direction switching, safe download, narrow viewport and keyboard focus, and off-origin network isolation.
