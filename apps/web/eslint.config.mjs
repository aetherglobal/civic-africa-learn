import nextVitals from "eslint-config-next/core-web-vitals";
import pluginQuery from "@tanstack/eslint-plugin-query";

const config = [
  ...nextVitals,
  ...pluginQuery.configs["flat/recommended"],
  { ignores: ["src/generated/**", "src/components/ui/**", "src/hooks/use-mobile.jsx", ".next/**"] },
  { rules: { "react/no-unescaped-entities": "off" } },
];

export default config;
