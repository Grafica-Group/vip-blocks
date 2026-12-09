<?php
/**
 * Validates the booking call to action's link.
 *
 * @package VipBlocks
 */

namespace VipBlocks;

/**
 * An allowlist of link schemes for the booking button. The block stores the
 * URL in its comment delimiter, where kses never looks, so a contributor
 * could save "javascript:" over the REST API; this class refuses it.
 */
class Booking_Url {

	/**
	 * Schemes a booking link may use.
	 */
	public const SCHEMES = array( 'https', 'http', 'mailto', 'tel' );

	/**
	 * Whether a floating button has already been printed on this request.
	 *
	 * @var bool
	 */
	private static bool $float_claimed = false;

	/**
	 * Whether a URL may be rendered as the booking link.
	 *
	 * @param mixed $url Raw attribute value.
	 * @return bool
	 */
	public static function is_allowed( $url ): bool {
		if ( ! is_string( $url ) ) {
			return false;
		}
		$url = trim( $url );
		if ( '' === $url || preg_match( '/[\x00-\x1F\x7F\s]/', $url ) ) {
			return false;
		}
		// Browsers read a backslash as a slash, so "/\host" would leave the site; no booking link needs one.
		if ( str_contains( $url, '\\' ) ) {
			return false;
		}
		if ( str_starts_with( $url, '/' ) && ! str_starts_with( $url, '//' ) ) {
			return true; // Same-site path.
		}
		if ( str_starts_with( $url, '#' ) ) {
			return true; // Same-page anchor.
		}
		$scheme = wp_parse_url( $url, PHP_URL_SCHEME );
		if ( ! is_string( $scheme ) || ! in_array( strtolower( $scheme ), self::SCHEMES, true ) ) {
			return false;
		}
		if ( in_array( strtolower( $scheme ), array( 'http', 'https' ), true ) ) {
			$host = wp_parse_url( $url, PHP_URL_HOST );
			return is_string( $host ) && '' !== $host;
		}
		return strlen( $url ) > strlen( $scheme ) + 1;
	}

	/**
	 * The trimmed URL when allowed, or an empty string. Not escaped: the
	 * template escapes it late, with esc_url() and the same scheme list.
	 *
	 * @param mixed $url Raw attribute value.
	 * @return string
	 */
	public static function validated( $url ): string {
		return self::is_allowed( $url ) ? trim( $url ) : '';
	}

	/**
	 * Claim the page's one floating booking button (DS29: one or two floating
	 * calls to action on phones; this leaves room for the theme's own).
	 *
	 * @return bool True for the first caller on this request, false after.
	 */
	public static function claim_float(): bool {
		if ( self::$float_claimed ) {
			return false;
		}
		self::$float_claimed = true;
		return true;
	}

	/**
	 * Reset the claim. Tests only.
	 *
	 * @return void
	 */
	public static function reset(): void {
		self::$float_claimed = false;
	}
}
