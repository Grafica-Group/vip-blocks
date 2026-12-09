<?php
/**
 * Server render for vip-blocks/figures: a list of headline results.
 *
 * @package VipBlocks
 *
 * @var array $attributes Block attributes.
 */

use VipBlocks\Figures;

$vip_blocks_items = Figures::normalise( $attributes['items'] ?? array() );
if ( array() === $vip_blocks_items ) {
	return;
}

$vip_blocks_level      = in_array( (int) ( $attributes['headingLevel'] ?? 2 ), array( 2, 3, 4 ), true ) ? (int) $attributes['headingLevel'] : 2;
$vip_blocks_heading    = is_string( $attributes['heading'] ?? null ) ? trim( wp_strip_all_tags( $attributes['heading'] ) ) : '';
$vip_blocks_source     = is_string( $attributes['source'] ?? null ) ? trim( wp_strip_all_tags( $attributes['source'] ) ) : '';
$vip_blocks_heading_id = wp_unique_id( 'vip-blocks-figures-' );

$vip_blocks_wrapper = array();
if ( '' !== $vip_blocks_heading ) {
	$vip_blocks_wrapper['aria-labelledby'] = $vip_blocks_heading_id;
}
?>
<section <?php echo get_block_wrapper_attributes( $vip_blocks_wrapper ); ?>>
	<?php if ( '' !== $vip_blocks_heading ) : ?>
		<?php
		printf(
			'<h%1$d id="%2$s" class="wp-block-vip-blocks-figures__heading">%3$s</h%1$d>',
			(int) $vip_blocks_level,
			esc_attr( $vip_blocks_heading_id ),
			esc_html( $vip_blocks_heading )
		);
		?>
	<?php endif; ?>
	<?php // role="list": Safari drops list semantics under list-style: none. ?>
	<ul class="wp-block-vip-blocks-figures__list" role="list">
		<?php foreach ( $vip_blocks_items as $vip_blocks_item ) : ?>
			<li class="wp-block-vip-blocks-figures__item">
				<span class="wp-block-vip-blocks-figures__value"><?php echo esc_html( $vip_blocks_item['prefix'] . $vip_blocks_item['value'] . $vip_blocks_item['suffix'] ); ?></span>
				<span class="wp-block-vip-blocks-figures__label"><?php echo esc_html( $vip_blocks_item['label'] ); ?></span>
			</li>
		<?php endforeach; ?>
	</ul>
	<?php if ( '' !== $vip_blocks_source ) : ?>
		<p class="wp-block-vip-blocks-figures__source"><?php echo esc_html( $vip_blocks_source ); ?></p>
	<?php endif; ?>
</section>
