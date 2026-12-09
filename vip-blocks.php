<?php
/**
 * Plugin Name:       VIP Blocks
 * Description:       Three editorial blocks built to WordPress VIP coding standards: an accessible FAQ accordion with FAQPage schema, case-study figures, and a booking call to action.
 * Version:           1.0.0
 * Requires at least: 6.6
 * Requires PHP:      8.2
 * Author:            Grafica Group
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       vip-blocks
 * Domain Path:       /languages
 *
 * @package VipBlocks
 */

namespace VipBlocks;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const VERSION = '1.0.0';

require_once __DIR__ . '/inc/class-faq-schema.php';
require_once __DIR__ . '/inc/class-figures.php';
require_once __DIR__ . '/inc/class-booking-url.php';

/**
 * Register every block found in build/. Each block.json declares its own
 * scripts, styles and render file, so nothing is enqueued globally: a page
 * without the block loads none of its assets.
 *
 * A missing build is reported once to the error log instead of failing
 * silently, so a deploy without `npm run build` is visible.
 *
 * @return void
 */
function register_blocks(): void {
	$blocks = array( 'faq', 'faq-item', 'figures', 'booking-cta' );
	foreach ( $blocks as $block ) {
		$dir = __DIR__ . '/build/' . $block;
		if ( ! file_exists( $dir . '/block.json' ) ) {
			if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
				// phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_trigger_error -- Debug-only notice for a missing build.
				trigger_error( esc_html( 'VIP Blocks: build/' . $block . '/block.json is missing; run npm run build.' ), E_USER_NOTICE );
			}
			continue;
		}
		register_block_type( $dir );
	}
}
add_action( 'init', __NAMESPACE__ . '\\register_blocks' );

/**
 * Load translations shipped in languages/. Script translations are wired by
 * register_block_type() from each block.json's "textdomain".
 *
 * @return void
 */
function load_textdomain(): void {
	load_plugin_textdomain( 'vip-blocks', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );
}
add_action( 'init', __NAMESPACE__ . '\\load_textdomain' );
