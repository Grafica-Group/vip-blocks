<?php
/**
 * FAQPage structured data built from the FAQ block's inner items.
 *
 * @package VipBlocks
 */

namespace VipBlocks;

/**
 * Builds schema.org FAQPage data. A request prints one FAQPage: the first FAQ
 * block that has schema on and a complete question and answer claims it, and
 * later ones render without it. Merging them is not done.
 */
class Faq_Schema {

	/**
	 * Whether a FAQPage has already been printed on this request.
	 *
	 * @var bool
	 */
	private static bool $claimed = false;

	/**
	 * Build the FAQPage array from question and answer pairs.
	 *
	 * Answers are stored as rich text; schema takes plain text, so tags are
	 * stripped and whitespace collapsed. Pairs missing either side are
	 * dropped, because a question without an answer is invalid schema.
	 *
	 * @param array<int, array{question?: mixed, answer?: mixed}> $items Raw pairs from block attributes.
	 * @return array<string, mixed>|null The FAQPage data, or null when no valid pair remains.
	 */
	public static function build( array $items ): ?array {
		$entities = array();
		foreach ( $items as $item ) {
			$question = self::plain( $item['question'] ?? '' );
			$answer   = self::plain( $item['answer'] ?? '' );
			if ( '' === $question || '' === $answer ) {
				continue;
			}
			$entities[] = array(
				'@type'          => 'Question',
				'name'           => $question,
				'acceptedAnswer' => array(
					'@type' => 'Answer',
					'text'  => $answer,
				),
			);
		}

		if ( array() === $entities ) {
			return null;
		}

		return array(
			'@context'   => 'https://schema.org',
			'@type'      => 'FAQPage',
			'mainEntity' => $entities,
		);
	}

	/**
	 * Claim the page's single FAQPage slot.
	 *
	 * @return bool True for the first caller on this request, false after.
	 */
	public static function claim(): bool {
		if ( self::$claimed ) {
			return false;
		}
		self::$claimed = true;
		return true;
	}

	/**
	 * Reset the claim. Called by tests; a site that renders several posts in one
	 * request may call it on loop_start (see the README, Known limit).
	 *
	 * @return void
	 */
	public static function reset(): void {
		self::$claimed = false;
	}

	/**
	 * Reduce rich text to one line of plain text.
	 *
	 * @param mixed $value Raw attribute value.
	 * @return string
	 */
	private static function plain( $value ): string {
		if ( ! is_string( $value ) ) {
			return '';
		}
		$text = wp_strip_all_tags( $value );
		$text = html_entity_decode( $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
		return trim( (string) preg_replace( '/\s+/u', ' ', $text ) );
	}
}
