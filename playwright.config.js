/**
 * Playwright: the wp-scripts default (wp-env on :8889, admin login in global
 * setup), pointed at tests/e2e. Runs in CI, where Docker exists.
 */
const { defineConfig } = require( '@playwright/test' );
const base = require( '@wordpress/scripts/config/playwright.config.js' );

module.exports = defineConfig( {
	...base,
	testDir: './tests/e2e',
	reporter: process.env.CI ? [ [ 'github' ], [ 'list' ] ] : [ [ 'list' ] ],
} );
