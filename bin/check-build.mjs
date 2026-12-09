/**
 * Fails when build/ does not match src/: a block without a built block.json,
 * a file that block.json references but the build lacks, or a render.php that
 * differs from its source. The plugin registers only what build/ holds, so a
 * stale or partial build ships blocks that silently do not exist.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL( '..', import.meta.url ).pathname;
const src = join( root, 'src' );
const build = join( root, 'build' );
const problems = [];

const blocks = readdirSync( src, { withFileTypes: true } )
	.filter(
		( d ) =>
			d.isDirectory() && existsSync( join( src, d.name, 'block.json' ) )
	)
	.map( ( d ) => d.name );

for ( const block of blocks ) {
	const builtJson = join( build, block, 'block.json' );
	if ( ! existsSync( builtJson ) ) {
		problems.push( `${ block }: build/${ block }/block.json is missing` );
		continue;
	}
	const meta = JSON.parse( readFileSync( builtJson, 'utf8' ) );
	for ( const key of [
		'editorScript',
		'viewScript',
		'script',
		'style',
		'editorStyle',
		'viewStyle',
		'render',
	] ) {
		for ( const ref of [ meta[ key ] ].flat().filter( Boolean ) ) {
			if ( ! ref.startsWith( 'file:' ) ) {
				continue;
			}
			const file = ref.slice( 'file:'.length );
			if ( ! existsSync( join( build, block, file ) ) ) {
				problems.push(
					`${ block }: ${ key } points at ${ file }, which build/ lacks`
				);
			}
		}
	}
	const srcRender = join( src, block, 'render.php' );
	if ( existsSync( srcRender ) ) {
		const built = join( build, block, 'render.php' );
		if (
			! existsSync( built ) ||
			readFileSync( built, 'utf8' ) !== readFileSync( srcRender, 'utf8' )
		) {
			problems.push(
				`${ block }: build/${ block }/render.php differs from src; rebuild`
			);
		}
	}
}

if ( problems.length ) {
	process.stderr.write(
		`check-build: ${ problems.length } problem(s)\n  ${ problems.join( '\n  ' ) }\n`
	);
	process.exit( 1 );
}
process.stdout.write(
	`check-build: ${ blocks.length } blocks, build matches src\n`
);
