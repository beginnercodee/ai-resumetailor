import nextConfig from "eslint-config-next";

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "dist/**",
      "out/**",
      "*.log",
      "*.txt",
      "src/types/**",
    ],
  },
  ...nextConfig,
];

export default eslintConfig;
