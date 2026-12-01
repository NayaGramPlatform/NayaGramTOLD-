import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: [
      'dist/**/*',
      'node_modules/**/*',
      'app/**/*',
      'scripts/**/*',
      'tmp/**/*',
      'work_update/**/*',
      '*.py',
      '*.java',
      '*.ts',
      '*.tsx',
      'src/**/*'
    ]
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
