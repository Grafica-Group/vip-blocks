/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { RichText, useBlockProps } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import metadata from './block.json';

function Edit( { attributes, setAttributes } ) {
	const { question, answer } = attributes;
	const blockProps = useBlockProps( {
		className: 'wp-block-vip-blocks-faq-item is-editing',
	} );

	// In the editor both parts stay open and editable; the front end renders <details>.
	return (
		<div { ...blockProps }>
			<RichText
				tagName="p"
				className="wp-block-vip-blocks-faq-item__question"
				aria-label={ __( 'Question', 'vip-blocks' ) }
				value={ question }
				allowedFormats={ [ 'core/bold', 'core/italic', 'core/code' ] }
				onChange={ ( value ) => setAttributes( { question: value } ) }
				placeholder={ __( 'Question', 'vip-blocks' ) }
			/>
			<RichText
				tagName="div"
				multiline={ false }
				className="wp-block-vip-blocks-faq-item__answer"
				aria-label={ __( 'Answer', 'vip-blocks' ) }
				value={ answer }
				onChange={ ( value ) => setAttributes( { answer: value } ) }
				placeholder={ __( 'Answer', 'vip-blocks' ) }
			/>
		</div>
	);
}

registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );
