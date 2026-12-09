/**
 * ESLint: the wp-scripts default, plus what this plugin needs on top.
 */
const globals = require( 'globals' );
const defaults = require( '@wordpress/scripts/config/eslint.config.cjs' );

module.exports = [
	...defaults,
	{
		ignores: [ 'artifacts/**', 'test-results/**', 'playwright-report/**' ],
	},
	{
		// WordPress supplies these at runtime (wp-scripts externalises them), so
		// they are not npm dependencies of the plugin.
		settings: {
			'import/core-modules': [
				'@wordpress/blocks',
				'@wordpress/block-editor',
				'@wordpress/components',
				'@wordpress/i18n',
			],
		},
	},
	{
		files: [ 'tests/js/**/*.js' ],
		languageOptions: { globals: { ...globals.jest } },
	},
	{
		files: [ 'tests/e2e/**/*.js', 'playwright.config.js', 'bin/**/*.mjs' ],
		languageOptions: { globals: { ...globals.node } },
		rules: { 'import/no-extraneous-dependencies': 'off' },
	},
];
