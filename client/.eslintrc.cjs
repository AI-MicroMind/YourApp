/**
 * Advisory lint config — `npm run lint` (not wired into `npm run verify`,
 * so it never blocks the AI-builder loop). Everything reports as a warning.
 */
module.exports = {
    root: true,
    env: { browser: true, es2022: true },
    extends: [
        'eslint:recommended',
        'plugin:react/recommended',
        'plugin:react-hooks/recommended',
    ],
    parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
    settings: { react: { version: '18.2' } },
    plugins: ['react-refresh'],
    rules: {
        // Template style: props are documented via JSDoc, not prop-types.
        'react/prop-types': 'off',
        // Vite uses the automatic JSX runtime.
        'react/react-in-jsx-scope': 'off',
        'react/no-unescaped-entities': 'off',
        'react/display-name': 'warn',
        'react-refresh/only-export-components': 'warn',
        'no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^[A-Z_]' }],
        'no-empty': ['warn', { allowEmptyCatch: true }],
    },
};
