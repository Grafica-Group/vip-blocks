/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { SelectControl } from '@wordpress/components';

/**
 * Heading level picker. H1 is left out on purpose: the page title is the H1
 * (Design Reviewer Checklist: «All pages have a title (h1)», hierarchy kept).
 *
 * @param {Object}                  props
 * @param {number}                  props.value    Current level.
 * @param {(level: number) => void} props.onChange Setter.
 */
export default function HeadingLevel( { value, onChange } ) {
	return (
		<SelectControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			label={ __( 'Heading level', 'vip-blocks' ) }
			value={ String( value ) }
			options={ [ 2, 3, 4 ].map( ( level ) => ( {
				value: String( level ),
				label: `H${ level }`,
			} ) ) }
			onChange={ ( next ) => onChange( parseInt( next, 10 ) ) }
		/>
	);
}
