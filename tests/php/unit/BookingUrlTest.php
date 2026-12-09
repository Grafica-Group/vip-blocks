<?php
/**
 * Booking URL allowlist.
 *
 * @package VipBlocks
 */

namespace VipBlocks\Tests\unit;

use VipBlocks\Booking_Url;

/**
 * Tests for the booking URL allowlist.
 *
 * @covers \VipBlocks\Booking_Url
 */
class BookingUrlTest extends TestCase {

	/**
	 * Allowed links.
	 *
	 * @dataProvider allowed_urls
	 *
	 * @param string $url URL.
	 */
	public function test_allows( string $url ): void {
		$this->assertTrue( Booking_Url::is_allowed( $url ), $url );
	}

	/**
	 * Data: allowed.
	 *
	 * @return array<int, array<int, string>>
	 */
	public static function allowed_urls(): array {
		return array(
			array( 'https://cal.example.com/book' ),
			array( 'http://example.com' ),
			array( 'mailto:hello@example.com' ),
			array( 'tel:+50422223333' ),
			array( '/contact/' ),
			array( '#book' ),
		);
	}

	/**
	 * Refused links.
	 *
	 * @dataProvider refused_urls
	 *
	 * @param mixed $url URL.
	 */
	public function test_refuses( $url ): void {
		$this->assertFalse( Booking_Url::is_allowed( $url ) );
		$this->assertSame( '', Booking_Url::validated( $url ) );
	}

	/**
	 * Data: refused.
	 *
	 * @return array<int, array<int, mixed>>
	 */
	public static function refused_urls(): array {
		return array(
			array( 'javascript:alert(1)' ),
			array( 'JaVaScRiPt:alert(1)' ),
			array( "java\tscript:alert(1)" ),
			array( 'data:text/html,<script>alert(1)</script>' ),
			array( '//evil.example.com' ),
			array( 'https://' ),
			array( 'mailto:' ),
			array( '' ),
			array( null ),
			array( array( 'https://example.com' ) ),
		);
	}

	/**
	 * Only one floating button per request.
	 */
	public function test_claim_float_is_once_per_request(): void {
		Booking_Url::reset();
		$this->assertTrue( Booking_Url::claim_float() );
		$this->assertFalse( Booking_Url::claim_float() );
		Booking_Url::reset();
	}
}
