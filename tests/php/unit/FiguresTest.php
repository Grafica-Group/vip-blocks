<?php
/**
 * Figures normalisation.
 *
 * @package VipBlocks
 */

namespace VipBlocks\Tests\unit;

use VipBlocks\Figures;

/**
 * Tests for figures normalisation.
 *
 * @covers \VipBlocks\Figures
 */
class FiguresTest extends TestCase {

	/**
	 * Numbers are formatted for the locale; text values are kept.
	 */
	public function test_formats_numbers_and_keeps_text(): void {
		$this->assertSame( '12,500', Figures::format_value( '12500' ) );
		$this->assertSame( '3.75', Figures::format_value( '3.75' ) );
		$this->assertSame( '1.33', Figures::format_value( '1.3333' ) );
		$this->assertSame( '24/7', Figures::format_value( '24/7' ) );
		$this->assertSame( '', Figures::format_value( array() ) );
	}

	/**
	 * Items missing a value or label are dropped, tags stripped, affixes bounded.
	 */
	public function test_normalises_items(): void {
		$items = Figures::normalise(
			array(
				array(
					'value'  => '340',
					'suffix' => '%',
					'label'  => 'more <em>organic</em> leads',
				),
				array( 'value' => '12' ),
				'not an array',
				array(
					'value'  => '9',
					'prefix' => 'US$ and a very long prefix',
					'label'  => 'saved per order',
				),
			)
		);

		$this->assertCount( 2, $items );
		$this->assertSame( 'more organic leads', $items[0]['label'] );
		$this->assertSame( '%', $items[0]['suffix'] );
		$this->assertSame( 'US$ an', $items[1]['prefix'] );
	}

	/**
	 * The list is capped.
	 */
	public function test_caps_the_number_of_items(): void {
		$raw = array_fill(
			0,
			10,
			array(
				'value' => '1',
				'label' => 'x',
			)
		);
		$this->assertCount( Figures::MAX_ITEMS, Figures::normalise( $raw ) );
	}

	/**
	 * Anything but an array yields nothing.
	 */
	public function test_rejects_non_array_input(): void {
		$this->assertSame( array(), Figures::normalise( 'oops' ) );
	}
}
