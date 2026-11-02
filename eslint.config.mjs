import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const SECRETS = "SUPABASE_SERVICE_ROLE_KEY|RAZORPAY_KEY_SECRET|RAZORPAY_WEBHOOK_SECRET|ANTHROPIC_API_KEY";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Remaining effects synchronise with external systems (matchMedia, timers, a UI queue,
      // dialog open state); kept visible as warnings rather than silenced.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    // Secrets and server modules must never reach the browser bundle.
    files: ["src/components/**", "src/lib/**"],
    ignores: ["src/lib/server/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [{ group: ["@/lib/server/*", "**/lib/server/*", "./server/*", "../server/*"], message: "Server-only module: import it from route handlers or server components only." }],
          paths: [
            { name: "razorpay", message: "The Razorpay SDK uses the key secret: server code only (src/lib/server)." },
            { name: "@anthropic-ai/sdk", message: "AI calls run in API routes only." },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        { selector: `MemberExpression[object.object.name='process'][object.property.name='env'][property.name=/^(${SECRETS})$/]`, message: "Secret env vars may only be read in src/lib/server or src/app/api." },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);

export default eslintConfig;
