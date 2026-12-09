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
	 * Data: allowed, from the shared fixture.
	 *
	 * @return array<int, array<int, string>>
	 */
	public static function allowed_urls(): array {
		return array_map( static fn( $url ) => array( $url ), self::fixture()['allowed'] );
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
	 * Data: refused, from the shared fixture plus non-string values.
	 *
	 * @return array<int, array<int, mixed>>
	 */
	public static function refused_urls(): array {
		$cases   = array_map( static fn( $url ) => array( $url ), self::fixture()['refused'] );
		$cases[] = array( null );
		$cases[] = array( array( 'https://example.com' ) );
		$cases[] = array( 42 );
		return $cases;
	}

	/**
	 * The URL cases shared with the Jest suite.
	 *
	 * @return array{allowed: string[], refused: string[]}
	 */
	private static function fixture(): array {
		// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local fixture, test only.
		return json_decode( (string) file_get_contents( dirname( __DIR__, 2 ) . '/fixtures/booking-urls.json' ), true );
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
