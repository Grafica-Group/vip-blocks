<?php
/**
 * Server render for vip-blocks/booking-cta.
 *
 * With "floatOnPhones" on, a second copy of the button is printed hidden;
 * view.js shows it on phones once the visitor has scrolled past the first
 * screen and the in-flow button is out of view (DS29). Only the first block on
 * a page may float, so the page never carries more than this one plus the
 * theme's own.
 *
 * @package VipBlocks
 *
 * @var array $attributes Block attributes.
 */

use VipBlocks\Booking_Url;

$vip_blocks_url     = Booking_Url::validated( $attributes['url'] ?? '' );
$vip_blocks_level   = in_array( (int) ( $attributes['headingLevel'] ?? 2 ), array( 2, 3, 4 ), true ) ? (int) $attributes['headingLevel'] : 2;
$vip_blocks_heading = is_string( $attributes['heading'] ?? null ) ? trim( wp_strip_all_tags( $attributes['heading'] ) ) : '';
$vip_blocks_text    = is_string( $attributes['text'] ?? null ) ? trim( wp_strip_all_tags( $attributes['text'] ) ) : '';
$vip_blocks_label   = is_string( $attributes['buttonLabel'] ?? null ) ? trim( wp_strip_all_tags( $attributes['buttonLabel'] ) ) : '';
if ( '' === $vip_blocks_label ) {
	$vip_blocks_label = __( 'Book a call', 'vip-blocks' );
}

if ( '' === $vip_blocks_url && '' === $vip_blocks_heading ) {
	return;
}

$vip_blocks_heading_id = wp_unique_id( 'vip-blocks-cta-' );
$vip_blocks_float      = '' !== $vip_blocks_url && ! empty( $attributes['floatOnPhones'] ) && Booking_Url::claim_float();

$vip_blocks_wrapper = array();
if ( '' !== $vip_blocks_heading ) {
	$vip_blocks_wrapper['aria-labelledby'] = $vip_blocks_heading_id;
}
?>
<section <?php echo get_block_wrapper_attributes( $vip_blocks_wrapper ); ?>>
	<?php if ( '' !== $vip_blocks_heading ) : ?>
		<?php
		printf(
			'<h%1$d id="%2$s" class="wp-block-vip-blocks-booking-cta__heading">%3$s</h%1$d>',
			(int) $vip_blocks_level,
			esc_attr( $vip_blocks_heading_id ),
			esc_html( $vip_blocks_heading )
		);
		?>
	<?php endif; ?>
	<?php if ( '' !== $vip_blocks_text ) : ?>
		<p class="wp-block-vip-blocks-booking-cta__text"><?php echo esc_html( $vip_blocks_text ); ?></p>
	<?php endif; ?>
	<?php if ( '' !== $vip_blocks_url ) : ?>
		<a class="wp-block-vip-blocks-booking-cta__button wp-element-button" href="<?php echo esc_url( $vip_blocks_url, Booking_Url::SCHEMES ); ?>"><?php echo esc_html( $vip_blocks_label ); ?></a>
	<?php endif; ?>
	<?php if ( $vip_blocks_float ) : ?>
		<a class="wp-block-vip-blocks-booking-cta__float wp-element-button" href="<?php echo esc_url( $vip_blocks_url, Booking_Url::SCHEMES ); ?>" data-vip-blocks-float hidden><?php echo esc_html( $vip_blocks_label ); ?></a>
	<?php endif; ?>
</section>
