<?php
/**
 * Server render for vip-blocks/faq-item: one native <details> disclosure.
 *
 * <details>/<summary> is keyboard operable, announced as expanded or
 * collapsed, and works with JavaScript off, so the accordion ships no script.
 *
 * @package VipBlocks
 *
 * @var array $attributes Block attributes.
 */

$vip_blocks_inline = array(
	'em'     => array(),
	'strong' => array(),
	'code'   => array(),
);

$vip_blocks_question = is_string( $attributes['question'] ?? null ) ? trim( wp_kses( $attributes['question'], $vip_blocks_inline ) ) : '';
$vip_blocks_answer   = is_string( $attributes['answer'] ?? null ) ? trim( wp_kses_post( $attributes['answer'] ) ) : '';

if ( '' === $vip_blocks_question || '' === $vip_blocks_answer ) {
	return;
}
?>
<details <?php echo get_block_wrapper_attributes(); ?>>
	<summary class="wp-block-vip-blocks-faq-item__question"><?php echo wp_kses( $vip_blocks_question, $vip_blocks_inline ); ?></summary>
	<div class="wp-block-vip-blocks-faq-item__answer"><?php echo wp_kses_post( wpautop( $vip_blocks_answer ) ); ?></div>
</details>
