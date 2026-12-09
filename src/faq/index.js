/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import {
	InnerBlocks,
	InspectorControls,
	RichText,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import HeadingLevel from '../shared/heading-level';
import './style.scss';

const TEMPLATE = [ [ 'vip-blocks/faq-item' ], [ 'vip-blocks/faq-item' ] ];

function Edit( { attributes, setAttributes } ) {
	const { heading, headingLevel, schema } = attributes;
	const blockProps = useBlockProps( { className: 'vip-blocks-faq' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wp-block-vip-blocks-faq__items' },
		{
			allowedBlocks: [ 'vip-blocks/faq-item' ],
			template: TEMPLATE,
			renderAppender: InnerBlocks.ButtonBlockAppender,
		}
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Settings', 'vip-blocks' ) }>
					<HeadingLevel
						value={ headingLevel }
						onChange={ ( value ) =>
							setAttributes( { headingLevel: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Add FAQPage structured data',
							'vip-blocks'
						) }
						help={ __(
							'Only the first FAQ block on a page outputs it.',
							'vip-blocks'
						) }
						checked={ schema }
						onChange={ ( value ) =>
							setAttributes( { schema: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<RichText
					tagName={ `h${ headingLevel }` }
					className="wp-block-vip-blocks-faq__heading"
					value={ heading }
					allowedFormats={ [ 'core/bold', 'core/italic' ] }
					onChange={ ( value ) =>
						setAttributes( { heading: value } )
					}
					placeholder={ __( 'Heading (optional)', 'vip-blocks' ) }
				/>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	edit: Edit,
	// Inner blocks are stored in post content; the wrapper itself renders on the server.
	save: () => <InnerBlocks.Content />,
} );
