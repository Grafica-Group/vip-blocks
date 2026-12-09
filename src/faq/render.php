<?php
/**
 * Server render for vip-blocks/faq: the accordion wrapper and, once per page,
 * the FAQPage JSON-LD built from the inner questions.
 *
 * Rendered on the server so the markup can change without block validation
 * errors and so the whole output is cacheable: it holds no per-user data.
 *
 * @package VipBlocks
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks (each already escaped by faq-item's render).
 * @var WP_Block $block      Block instance.
 */

use VipBlocks\Faq_Schema;

$vip_blocks_level   = in_array( (int) ( $attributes['headingLevel'] ?? 2 ), array( 2, 3, 4 ), true ) ? (int) $attributes['headingLevel'] : 2;
$vip_blocks_heading = is_string( $attributes['heading'] ?? null ) ? trim( $attributes['heading'] ) : '';

$vip_blocks_pairs = array();
foreach ( $block->inner_blocks as $vip_blocks_inner ) {
	$vip_blocks_pairs[] = $vip_blocks_inner->attributes;
}
?>
<div <?php echo get_block_wrapper_attributes( array( 'class' => 'vip-blocks-faq' ) ); ?>>
	<?php if ( '' !== $vip_blocks_heading ) : ?>
		<?php
		printf(
			'<h%1$d class="wp-block-vip-blocks-faq__heading">%2$s</h%1$d>',
			(int) $vip_blocks_level,
			wp_kses(
				$vip_blocks_heading,
				array(
					'em'     => array(),
					'strong' => array(),
				)
			)
		);
		?>
	<?php endif; ?>
	<div class="wp-block-vip-blocks-faq__items">
		<?php
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Inner blocks, each escaped late in its own render.php.
		echo $content;
		?>
	</div>
	<?php
	if ( ! empty( $attributes['schema'] ) ) {
		$vip_blocks_schema = Faq_Schema::build( $vip_blocks_pairs );
		if ( null !== $vip_blocks_schema && Faq_Schema::claim() ) {
			// JSON_HEX_TAG writes < and > as unicode escapes, so no answer text can close the script element.
			wp_print_inline_script_tag(
				(string) wp_json_encode( $vip_blocks_schema, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ),
				array( 'type' => 'application/ld+json' )
			);
		}
	}
	?>
</div>
