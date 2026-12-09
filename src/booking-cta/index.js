/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import {
	InspectorControls,
	PlainText,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	Notice,
	PanelBody,
	TextControl,
	ToggleControl,
} from '@wordpress/components';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import HeadingLevel from '../shared/heading-level';
import { isAllowedBookingUrl } from '../shared/booking-url';
import './style.scss';

function Edit( { attributes, setAttributes } ) {
	const { heading, headingLevel, text, buttonLabel, url, floatOnPhones } =
		attributes;
	const blockProps = useBlockProps();
	const HeadingTag = `h${ headingLevel }`;
	const urlRefused = url !== '' && ! isAllowedBookingUrl( url );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Booking link', 'vip-blocks' ) }>
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						type="url"
						label={ __( 'Booking URL', 'vip-blocks' ) }
						help={ __(
							'https, http, mailto, tel, a /path or a #anchor.',
							'vip-blocks'
						) }
						value={ url }
						onChange={ ( value ) =>
							setAttributes( { url: value } )
						}
					/>
					{ urlRefused && (
						<Notice status="warning" isDismissible={ false }>
							{ __(
								'This link will not be shown: its scheme is not allowed.',
								'vip-blocks'
							) }
						</Notice>
					) }
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __(
							'Float the button on phones',
							'vip-blocks'
						) }
						help={ __(
							'Appears after the first screen, while this block is out of view. One per page.',
							'vip-blocks'
						) }
						checked={ floatOnPhones }
						onChange={ ( value ) =>
							setAttributes( { floatOnPhones: value } )
						}
					/>
					<HeadingLevel
						value={ headingLevel }
						onChange={ ( value ) =>
							setAttributes( { headingLevel: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<section { ...blockProps }>
				<HeadingTag className="wp-block-vip-blocks-booking-cta__heading">
					<PlainText
						value={ heading }
						onChange={ ( value ) =>
							setAttributes( { heading: value } )
						}
						placeholder={ __( 'Ready to talk?', 'vip-blocks' ) }
						aria-label={ __( 'Heading', 'vip-blocks' ) }
					/>
				</HeadingTag>
				<PlainText
					className="wp-block-vip-blocks-booking-cta__text"
					value={ text }
					onChange={ ( value ) => setAttributes( { text: value } ) }
					placeholder={ __(
						'One line on what the call covers.',
						'vip-blocks'
					) }
					aria-label={ __( 'Text', 'vip-blocks' ) }
				/>
				<span className="wp-block-vip-blocks-booking-cta__button wp-element-button">
					<PlainText
						value={ buttonLabel }
						onChange={ ( value ) =>
							setAttributes( { buttonLabel: value } )
						}
						placeholder={ __( 'Book a call', 'vip-blocks' ) }
						aria-label={ __( 'Button label', 'vip-blocks' ) }
					/>
				</span>
			</section>
		</>
	);
}

registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );
