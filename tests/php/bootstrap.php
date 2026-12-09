<?php
/**
 * PHPUnit bootstrap.
 *
 * @package VipBlocks
 */

/*
 * PHPUnit bootstrap: unit tests run without WordPress. Brain Monkey stands in
 * for the few core functions the classes call.
 */

require_once dirname( __DIR__, 2 ) . '/vendor/autoload.php';

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

require_once dirname( __DIR__, 2 ) . '/inc/class-faq-schema.php';
require_once dirname( __DIR__, 2 ) . '/inc/class-figures.php';
require_once dirname( __DIR__, 2 ) . '/inc/class-booking-url.php';
