/**
 * Floating booking button on phones (DS29): no bar behind it, shown only
 * once the visitor has scrolled past the first screen (the hero) and while
 * the in-flow button is out of view. Phones only is enforced in CSS; this
 * script only decides visibility. No dependency, no network.
 */
function init() {
	const float = document.querySelector( '[data-vip-blocks-float]' );
	if ( ! float ) {
		return;
	}
	const section = float.closest( '.wp-block-vip-blocks-booking-cta' );
	const inflow = section?.querySelector(
		'.wp-block-vip-blocks-booking-cta__button'
	);
	const root = document.documentElement;
	let inflowVisible = false;
	let ticking = false;

	const pastHero = () => {
		const hero = document.querySelector(
			'main .wp-block-cover, main > :first-child'
		);
		const limit = hero
			? hero.getBoundingClientRect().bottom + window.scrollY
			: window.innerHeight;
		return window.scrollY > limit;
	};

	const update = () => {
		ticking = false;
		const show = pastHero() && ! inflowVisible;
		float.hidden = ! show;
		// Lets CSS add scroll padding so focus is never hidden behind the button (WCAG 2.4.11).
		root.classList.toggle( 'vip-blocks-has-float', show );
	};

	if ( inflow && 'IntersectionObserver' in window ) {
		new window.IntersectionObserver( ( [ entry ] ) => {
			inflowVisible = entry.isIntersecting;
			update();
		} ).observe( inflow );
	}

	window.addEventListener(
		'scroll',
		() => {
			if ( ! ticking ) {
				ticking = true;
				window.requestAnimationFrame( update );
			}
		},
		{ passive: true }
	);
	update();
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
