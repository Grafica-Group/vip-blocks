<?php
/**
 * FAQPage schema.
 *
 * @package VipBlocks
 */

namespace VipBlocks\Tests\unit;

use VipBlocks\Faq_Schema;

/**
 * Tests for the FAQPage schema builder.
 *
 * @covers \VipBlocks\Faq_Schema
 */
class FaqSchemaTest extends TestCase {

	/**
	 * Valid pairs become Question entities with plain-text answers.
	 */
	public function test_builds_faq_page_from_pairs(): void {
		$data = Faq_Schema::build(
			array(
				array(
					'question' => 'Do you <strong>host</strong>?',
					'answer'   => '<p>Yes, on   WordPress VIP &amp; Kinsta.</p>',
				),
			)
		);

		$this->assertSame( 'FAQPage', $data['@type'] );
		$this->assertCount( 1, $data['mainEntity'] );
		$this->assertSame( 'Do you host?', $data['mainEntity'][0]['name'] );
		$this->assertSame( 'Yes, on WordPress VIP & Kinsta.', $data['mainEntity'][0]['acceptedAnswer']['text'] );
	}

	/**
	 * A question without an answer, or a non-string value, is dropped.
	 */
	public function test_drops_incomplete_and_malformed_pairs(): void {
		$data = Faq_Schema::build(
			array(
				array( 'question' => 'Orphan question?' ),
				array(
					'question' => array( 'not', 'a', 'string' ),
					'answer'   => 'Answer.',
				),
				array(
					'question' => 'Kept?',
					'answer'   => 'Kept.',
				),
			)
		);

		$this->assertCount( 1, $data['mainEntity'] );
		$this->assertSame( 'Kept?', $data['mainEntity'][0]['name'] );
	}

	/**
	 * No valid pair, no schema at all.
	 */
	public function test_returns_null_when_nothing_is_valid(): void {
		$this->assertNull(
			Faq_Schema::build(
				array(
					array(
						'question' => '',
						'answer'   => '',
					),
				) 
			) 
		);
	}

	/**
	 * Script-breaking text stays inside the JSON once encoded the way render.php encodes it.
	 */
	public function test_encoded_answer_cannot_close_the_script_element(): void {
		$data = Faq_Schema::build(
			array(
				array(
					'question' => 'Break out?',
					'answer'   => 'x &lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;',
				),
			)
		);
		$json = wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );

		$this->assertStringNotContainsStringIgnoringCase( '</script', $json );
		$this->assertStringContainsString( chr( 92 ) . 'u003C/script' . chr( 92 ) . 'u003E', $json );
	}

	/**
	 * Only the first FAQ block on a page claims the FAQPage.
	 */
	public function test_claim_is_once_per_request(): void {
		Faq_Schema::reset();
		$this->assertTrue( Faq_Schema::claim() );
		$this->assertFalse( Faq_Schema::claim() );
		Faq_Schema::reset();
	}
}
