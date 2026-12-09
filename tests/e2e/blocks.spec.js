/**
 * End-to-end checks against a real WordPress (wp-env), front end and editor.
 */
const path = require( 'path' );
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );
const AxeBuilder = require( '@axe-core/playwright' ).default;

const WCAG = [ 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa' ];
const SHOTS = path.join(
	process.env.WP_ARTIFACTS_PATH || path.join( process.cwd(), 'artifacts' ),
	'screenshots'
);

// What is on top at the first FAQ toggle's +/- marker. CI screenshots showed a
// square there at 375px: the default theme's search button, a template part
// with the is-style-sticky-bottom style (position: sticky) pinned to the
// bottom right of the viewport. It is the test site's theme, not this plugin
// (README, "The checks").
const STICKY_THEME_PART = '.is-style-sticky-bottom';

const probeMarker = ( page ) =>
	page.evaluate( () => {
		const summary = document.querySelector(
			'.wp-block-vip-blocks-faq-item summary'
		);
		const r = summary.getBoundingClientRect();
		const top = document.elementFromPoint(
			r.right - 8,
			r.top + r.height / 2
		);
		return {
			onTop: summary.contains( top ),
			coverInPlugin:
				! summary.contains( top ) &&
				!! top?.closest( '[class*="wp-block-vip-blocks"]' ),
			cover: top ? top.outerHTML.slice( 0, 160 ) : '',
			loggedIn: document.body.classList.contains( 'logged-in' ),
			theme:
				document.querySelector( 'link[href*="/wp-content/themes/"]' )
					?.href || '',
		};
	} );

const attrs = ( value ) => JSON.stringify( value );

const faq = ( heading, pairs ) =>
	[
		`<!-- wp:vip-blocks/faq ${ attrs( { heading } ) } -->`,
		...pairs.map(
			( [ question, answer ] ) =>
				`<!-- wp:vip-blocks/faq-item ${ attrs( {
					question,
					answer,
				} ) } /-->`
		),
		'<!-- /wp:vip-blocks/faq -->',
	].join( '\n' );

const filler = Array.from(
	{ length: 30 },
	( _, i ) =>
		`<!-- wp:paragraph --><p>Filler paragraph ${
			i + 1
		} so the page scrolls well past the first screen.</p><!-- /wp:paragraph -->`
).join( '\n' );

const CONTENT = [
	'<!-- wp:paragraph --><p>Intro paragraph.</p><!-- /wp:paragraph -->',
	`<!-- wp:vip-blocks/booking-cta ${ attrs( {
		heading: 'Ready to talk?',
		text: 'Thirty minutes, no slides.',
		buttonLabel: 'Book a call',
		url: 'https://cal.example.com/book',
		floatOnPhones: true,
	} ) } /-->`,
	`<!-- wp:vip-blocks/figures ${ attrs( {
		heading: 'Results',
		items: [
			{ value: '12500', prefix: '', suffix: '', label: 'monthly visits' },
			{ value: '340', prefix: '', suffix: '%', label: 'more leads' },
		],
		source: 'GA4, Jan to Jun 2026',
	} ) } /-->`,
	faq( 'Questions', [
		[ 'Do you host?', 'Yes, on <strong>WordPress VIP</strong>.' ],
		[
			'Can an answer break out?',
			'No: x &lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;',
		],
	] ),
	filler,
	faq( 'More questions', [
		[ 'A second FAQ block?', 'Renders, no schema.' ],
	] ),
].join( '\n' );

test.describe( 'Front end', () => {
	let link;

	test.beforeAll( async ( { requestUtils } ) => {
		await requestUtils.activatePlugin( 'vip-blocks' );
		const post = await requestUtils.createPost( {
			title: 'VIP Blocks e2e',
			content: CONTENT,
			status: 'publish',
		} );
		link = post.link;
	} );

	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'prints exactly one FAQPage for two FAQ blocks', async ( {
		page,
	} ) => {
		await page.goto( link );
		await expect( page.locator( '.wp-block-vip-blocks-faq' ) ).toHaveCount(
			2
		);
		const scripts = page.locator( 'script[type="application/ld+json"]' );
		await expect( scripts ).toHaveCount( 1 );
		const data = JSON.parse( await scripts.textContent() );
		expect( data[ '@type' ] ).toBe( 'FAQPage' );
		expect( data.mainEntity ).toHaveLength( 2 );
		expect( data.mainEntity[ 0 ].acceptedAnswer.text ).toBe(
			'Yes, on WordPress VIP.'
		);
		const raw = await page.content();
		expect( raw ).not.toContain( '</script><script>alert(1)' );
	} );

	test( 'opens and closes a question from the keyboard', async ( {
		page,
	} ) => {
		await page.goto( link );
		const item = page.locator( '.wp-block-vip-blocks-faq-item' ).first();
		const summary = item.locator( 'summary' );
		await expect( item ).not.toHaveAttribute( 'open' );
		await summary.focus();
		await page.keyboard.press( 'Enter' );
		await expect( item ).toHaveAttribute( 'open', '' );
		await expect(
			item.locator( '.wp-block-vip-blocks-faq-item__answer' )
		).toBeVisible();
		await page.keyboard.press( 'Space' );
		await expect( item ).not.toHaveAttribute( 'open' );
	} );

	test( 'formats figures for the locale', async ( { page } ) => {
		await page.goto( link );
		const values = page.locator( '.wp-block-vip-blocks-figures__value' );
		await expect( values ).toHaveText( [ '12,500', '340%' ] );
		await expect(
			page.locator( '.wp-block-vip-blocks-figures__source' )
		).toHaveText( 'GA4, Jan to Jun 2026' );
	} );

	test( 'floats the booking button on phones only, after the first screen', async ( {
		page,
	} ) => {
		const float = page.locator( '[data-vip-blocks-float]' );

		await page.setViewportSize( { width: 375, height: 740 } );
		await page.goto( link );
		await expect( float ).toBeHidden();
		await page.evaluate( () =>
			window.scrollTo( 0, document.body.scrollHeight )
		);
		await expect( float ).toBeVisible();
		await expect( float ).toHaveAttribute(
			'href',
			'https://cal.example.com/book'
		);

		await page.setViewportSize( { width: 1280, height: 800 } );
		await page.evaluate( () =>
			window.scrollTo( 0, document.body.scrollHeight )
		);
		await expect( float ).toBeHidden();
	} );

	test( 'passes axe WCAG 2.2 AA on the blocks', async ( { page } ) => {
		await page.goto( link );
		const results = await new AxeBuilder( { page } )
			.include( '.wp-block-vip-blocks-faq' )
			.include( '.wp-block-vip-blocks-figures' )
			.include( '.wp-block-vip-blocks-booking-cta' )
			.withTags( WCAG )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );

	// Checklist overlap and focus items: nothing may sit on the first FAQ
	// toggle at a phone width, for a visitor or a logged-in editor.
	// Checklist overlap and focus items, on the FAQ block: the plugin never
	// covers its own toggle, for a visitor or a logged-in editor, and the toggle
	// is on top once it is in the middle of the screen.
	test( 'no plugin element covers the first FAQ toggle at 375px', async ( {
		page,
		browser,
	} ) => {
		// An empty storage state: browser.newContext() otherwise inherits the
		// admin login from the project config (measured, run 48247359223).
		const visitor = await browser.newContext( {
			storageState: { cookies: [], origins: [] },
		} );
		const cases = [
			[ 'admin', page ],
			[ 'visitor', await visitor.newPage() ],
		];
		for ( const [ who, tab ] of cases ) {
			await tab.setViewportSize( { width: 375, height: 900 } );
			await tab.goto( link );
			const summary = tab
				.locator( '.wp-block-vip-blocks-faq-item' )
				.first()
				.locator( 'summary' );
			await summary.click();

			const loaded = await probeMarker( tab );
			const note = `${ who }: ${ JSON.stringify( loaded ) }`;
			// eslint-disable-next-line no-console
			console.log( `marker ${ note }` );
			expect( loaded.loggedIn, note ).toBe( who === 'admin' );
			expect( loaded.coverInPlugin, note ).toBe( false );
			await tab.screenshot( {
				path: path.join( SHOTS, `toggle-375-${ who }-loaded.png` ),
			} );

			await summary.evaluate( ( el ) =>
				el.scrollIntoView( { block: 'center' } )
			);
			const centred = await probeMarker( tab );
			expect(
				centred.onTop,
				`${ who }: ${ JSON.stringify( centred ) }`
			).toBe( true );
			await tab.screenshot( {
				path: path.join( SHOTS, `toggle-375-${ who }-centred.png` ),
			} );
		}
		await visitor.close();
	} );

	for ( const width of [ 375, 768, 770, 1024, 1280 ] ) {
		test( `screenshot at ${ width }px`, async ( { page } ) => {
			await page.setViewportSize( { width, height: 900 } );
			await page.goto( link );
			await page
				.locator( '.wp-block-vip-blocks-faq-item' )
				.first()
				.locator( 'summary' )
				.click();
			const scroll = await page.evaluate(
				() => document.documentElement.scrollWidth
			);
			expect( scroll ).toBeLessThanOrEqual( width );
			// A full-page capture draws sticky elements at the position they
			// had in the first screen, over unrelated content; put the theme's
			// sticky part back in the flow for the capture only.
			await page.addStyleTag( {
				content: `${ STICKY_THEME_PART } { position: static !important; }`,
			} );
			await page.screenshot( {
				path: path.join( SHOTS, `front-${ width }.png` ),
				fullPage: true,
			} );
		} );
	}
} );

test.describe( 'Security', () => {
	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'never prints a refused booking URL', async ( {
		page,
		requestUtils,
	} ) => {
		const post = await requestUtils.createPost( {
			title: 'Hostile URL',
			content: `<!-- wp:vip-blocks/booking-cta ${ attrs( {
				heading: 'Hostile',
				url: 'javascript:alert(document.domain)',
			} ) } /-->`,
			status: 'publish',
		} );
		page.on( 'dialog', () => {
			throw new Error( 'A script ran.' );
		} );
		await page.goto( post.link );
		await expect(
			page.locator( '.wp-block-vip-blocks-booking-cta__heading' )
		).toHaveText( 'Hostile' );
		await expect(
			page.locator( '.wp-block-vip-blocks-booking-cta a' )
		).toHaveCount( 0 );
		const html = await page
			.locator( '.wp-block-vip-blocks-booking-cta' )
			.evaluate( ( el ) => el.outerHTML );
		expect( html ).not.toContain( 'javascript:' );
	} );
} );

test.describe( 'Editor', () => {
	test( 'inserts the three blocks and passes axe on them', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost();
		await editor.insertBlock( { name: 'vip-blocks/faq' } );
		await editor.insertBlock( { name: 'vip-blocks/figures' } );
		await editor.insertBlock( { name: 'vip-blocks/booking-cta' } );

		const canvas = editor.canvas;
		await expect(
			canvas.locator( '.wp-block-vip-blocks-faq-item' )
		).toHaveCount( 2 );
		await expect(
			canvas.locator( '.wp-block-vip-blocks-figures' )
		).toHaveCount( 1 );
		await expect(
			canvas.locator( '.wp-block-vip-blocks-booking-cta' )
		).toHaveCount( 1 );

		const frame = 'iframe[name="editor-canvas"]';
		const results = await new AxeBuilder( { page } )
			.include( [ frame, '.wp-block-vip-blocks-faq' ] )
			.include( [ frame, '.wp-block-vip-blocks-figures' ] )
			.include( [ frame, '.wp-block-vip-blocks-booking-cta' ] )
			.withTags( WCAG )
			.analyze();
		expect( results.violations ).toEqual( [] );
	} );
} );

// Planted failure, never merged. Branch control/e2e-red exists so the e2e job
// has a standing red, and so the artefact of a failed run can be listed to
// check it holds no trace.zip and no storage-states/admin.json.
test( 'planted failure: a page opens, then the assertion fails', async ( {
	page,
} ) => {
	await page.goto( '/' );
	expect( 1 ).toBe( 2 );
} );
