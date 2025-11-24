import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "components/index": "src/components/index.ts",
    "hooks/index": "src/hooks/index.ts",
    "services/index": "src/services/index.ts",
    "types/index": "src/types/index.ts",
  },
  format: ["cjs", "esm"],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: [
    "react",
    "react-dom",
    "@/components/ui/button",
    "@/components/ui/card",
    "@/components/ui/input",
    "@/components/ui/label",
    "@/components/ui/checkbox",
  ],
  tsconfig: "./tsconfig.json",
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
  treeshake: true,
});

