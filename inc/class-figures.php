<?php
/**
 * Normalises the case-study figures block's items.
 *
 * @package VipBlocks
 */

namespace VipBlocks;

/**
 * Turns raw block attributes into a bounded, typed list of figures.
 */
class Figures {

	/**
	 * Most figures a block renders. More than this stops reading as a
	 * headline and starts reading as a table.
	 */
	public const MAX_ITEMS = 6;

	/**
	 * Longest prefix or suffix, in characters (e.g. "US$", "%", "x").
	 */
	private const MAX_AFFIX = 6;

	/**
	 * Normalise items. Block attributes are not filtered by kses, so every
	 * field is type-checked and bounded here; escaping still happens late,
	 * in render.php.
	 *
	 * @param mixed $items Raw "items" attribute.
	 * @return array<int, array{value: string, prefix: string, suffix: string, label: string}>
	 */
	public static function normalise( $items ): array {
		if ( ! is_array( $items ) ) {
			return array();
		}

		$out = array();
		foreach ( $items as $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}
			$value = self::format_value( $item['value'] ?? '' );
			$label = self::text( $item['label'] ?? '' );
			if ( '' === $value || '' === $label ) {
				continue;
			}
			$out[] = array(
				'value'  => $value,
				'prefix' => mb_substr( self::text( $item['prefix'] ?? '' ), 0, self::MAX_AFFIX ),
				'suffix' => mb_substr( self::text( $item['suffix'] ?? '' ), 0, self::MAX_AFFIX ),
				'label'  => $label,
			);
			if ( count( $out ) >= self::MAX_ITEMS ) {
				break;
			}
		}
		return $out;
	}

	/**
	 * Format a numeric value for the site's locale; keep non-numeric text
	 * (e.g. "24/7") as written.
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	public static function format_value( $value ): string {
		if ( is_int( $value ) || is_float( $value ) ) {
			$value = (string) $value;
		}
		if ( ! is_string( $value ) ) {
			return '';
		}
		$value = trim( $value );
		if ( '' === $value ) {
			return '';
		}
		if ( is_numeric( $value ) ) {
			$decimals = str_contains( $value, '.' ) ? strlen( substr( strrchr( $value, '.' ), 1 ) ) : 0;
			return number_format_i18n( (float) $value, min( $decimals, 2 ) );
		}
		return mb_substr( self::text( $value ), 0, 12 );
	}

	/**
	 * Plain, trimmed text.
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	private static function text( $value ): string {
		return is_string( $value ) ? trim( wp_strip_all_tags( $value ) ) : '';
	}
}
