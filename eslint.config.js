import unusedImports from "eslint-plugin-unused-imports";

export default [
  js.configs.recommended,
  {
    plugins: {
      preact,
      "unused-imports": unusedImports,
    },
    build: {
      rollupOptions: {
        output: {
          // mantém nomes fixos
        assetFileNames: 'assets/[name].[ext]'
          
        }
      }
    },
    rules: {
      "no-unused-vars": "off", // desliga o padrão
      "unused-imports/no-unused-imports": "warn", // detecta imports não usados
      "unused-imports/no-unused-vars": [
        "warn",
        { vars: "all", args: "after-used", ignoreRestSiblings: true },
      ],
    },
  },
];
