/**
 * Jest for the editor-side helpers. wp-scripts 37 no longer supplies Jest
 * defaults, so the transform is declared here with WordPress's own Babel preset.
 */
module.exports = {
	testEnvironment: 'node',
	roots: [ '<rootDir>/tests/js' ],
	transform: {
		'\\.[jt]sx?$': [
			'babel-jest',
			{ presets: [ '@wordpress/babel-preset-default' ] },
		],
	},
};
