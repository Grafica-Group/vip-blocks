/**
 * WordPress dependencies
 */
import { registerBlockType } from '@wordpress/blocks';
import { __, sprintf } from '@wordpress/i18n';
import {
	InspectorControls,
	PlainText,
	useBlockProps,
} from '@wordpress/block-editor';
import { Button, PanelBody, TextControl } from '@wordpress/components';

/**
 * Internal dependencies
 */
import metadata from './block.json';
import HeadingLevel from '../shared/heading-level';
import './style.scss';

const MAX_ITEMS = 6;
const EMPTY = { value: '', prefix: '', suffix: '', label: '' };

function Edit( { attributes, setAttributes } ) {
	const { heading, headingLevel, items, source } = attributes;
	const blockProps = useBlockProps();
	const HeadingTag = `h${ headingLevel }`;

	const update = ( index, key, value ) =>
		setAttributes( {
			items: items.map( ( item, i ) =>
				i === index ? { ...item, [ key ]: value } : item
			),
		} );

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
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Source note', 'vip-blocks' ) }
						help={ __(
							'Where the figures come from, e.g. "GA4, Jan to Jun 2026".',
							'vip-blocks'
						) }
						value={ source }
						onChange={ ( value ) =>
							setAttributes( { source: value } )
						}
					/>
				</PanelBody>
				{ items.map( ( item, index ) => (
					<PanelBody
						key={ index }
						title={ sprintf(
							/* translators: %d: figure number. */
							__( 'Figure %d', 'vip-blocks' ),
							index + 1
						) }
						initialOpen={ false }
					>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __( 'Prefix', 'vip-blocks' ) }
							value={ item.prefix }
							onChange={ ( v ) => update( index, 'prefix', v ) }
						/>
						<TextControl
							__next40pxDefaultSize
							__nextHasNoMarginBottom
							label={ __( 'Suffix', 'vip-blocks' ) }
							value={ item.suffix }
							onChange={ ( v ) => update( index, 'suffix', v ) }
						/>
						<Button
							variant="secondary"
							isDestructive
							onClick={ () =>
								setAttributes( {
									items: items.filter(
										( _, i ) => i !== index
									),
								} )
							}
						>
							{ __( 'Remove figure', 'vip-blocks' ) }
						</Button>
					</PanelBody>
				) ) }
			</InspectorControls>
			<section { ...blockProps }>
				<HeadingTag className="wp-block-vip-blocks-figures__heading">
					<PlainText
						value={ heading }
						onChange={ ( value ) =>
							setAttributes( { heading: value } )
						}
						placeholder={ __( 'Heading (optional)', 'vip-blocks' ) }
						aria-label={ __( 'Heading', 'vip-blocks' ) }
					/>
				</HeadingTag>
				{ /* Safari drops list semantics under list-style: none; the role restores them. */ }
				{ /* eslint-disable-next-line jsx-a11y/no-redundant-roles */ }
				<ul className="wp-block-vip-blocks-figures__list" role="list">
					{ items.map( ( item, index ) => (
						<li
							key={ index }
							className="wp-block-vip-blocks-figures__item"
						>
							<span className="wp-block-vip-blocks-figures__value">
								{ item.prefix }
								<PlainText
									value={ item.value }
									onChange={ ( v ) =>
										update( index, 'value', v )
									}
									placeholder="0"
									aria-label={ sprintf(
										/* translators: %d: figure number. */
										__( 'Figure %d value', 'vip-blocks' ),
										index + 1
									) }
								/>
								{ item.suffix }
							</span>
							<PlainText
								className="wp-block-vip-blocks-figures__label"
								value={ item.label }
								onChange={ ( v ) =>
									update( index, 'label', v )
								}
								placeholder={ __(
									'What it measures',
									'vip-blocks'
								) }
								aria-label={ sprintf(
									/* translators: %d: figure number. */
									__( 'Figure %d label', 'vip-blocks' ),
									index + 1
								) }
							/>
						</li>
					) ) }
				</ul>
				{ items.length < MAX_ITEMS && (
					<Button
						variant="secondary"
						onClick={ () =>
							setAttributes( {
								items: [ ...items, { ...EMPTY } ],
							} )
						}
					>
						{ __( 'Add figure', 'vip-blocks' ) }
					</Button>
				) }
			</section>
		</>
	);
}

registerBlockType( metadata.name, {
	edit: Edit,
	save: () => null,
} );
