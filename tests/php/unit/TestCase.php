<?php
/**
 * Base test case.
 *
 * @package VipBlocks
 */

namespace VipBlocks\Tests\unit;

use Brain\Monkey;
use Yoast\PHPUnitPolyfills\TestCases\TestCase as PolyfillTestCase;

/**
 * Sets up Brain Monkey and stubs the core helpers with faithful equivalents.
 */
abstract class TestCase extends PolyfillTestCase {

	/**
	 * Set up.
	 *
	 * @return void
	 */
	protected function set_up(): void {
		parent::set_up();
		Monkey\setUp();
		Monkey\Functions\stubs(
			array(
				'wp_strip_all_tags'  => static function ( $text ) {
					$text = preg_replace( '@<(script|style)[^>]*?>.*?</\\1>@si', '', (string) $text );
					return trim( strip_tags( (string) $text ) );
				},
				'wp_parse_url'       => static function ( $url, $component = -1 ) {
					return parse_url( $url, $component );
				},
				'number_format_i18n' => static function ( $number, $decimals = 0 ) {
					return number_format( (float) $number, (int) $decimals );
				},
				'wp_json_encode'     => static function ( $data, $flags = 0 ) {
					return json_encode( $data, $flags );
				},
			)
		);
	}

	/**
	 * Tear down.
	 *
	 * @return void
	 */
	protected function tear_down(): void {
		Monkey\tearDown();
		parent::tear_down();
	}
}
