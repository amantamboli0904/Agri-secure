import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'python-mysql-version/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
