import nextVitals from "eslint-config-next/core-web-vitals";
import pluginQuery from "@tanstack/eslint-plugin-query";

const config = [
  ...nextVitals,
  ...pluginQuery.configs["flat/recommended"],
  { ignores: ["src/generated/**", "src/components/ui/**", "src/hooks/use-mobile.jsx", ".next/**"] },
  // ponytail: plain <img> on purpose; covers come from R2/user URLs, switch to next/image + remotePatterns if LCP matters
  { rules: { "react/no-unescaped-entities": "off", "@next/next/no-img-element": "off" } },
];

export default config;
