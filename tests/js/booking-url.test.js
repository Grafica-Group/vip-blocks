/**
 * The editor's copy of the booking URL allowlist must agree with the server's
 * (inc/class-booking-url.php). Both suites read the same fixture.
 */
import { isAllowedBookingUrl } from '../../src/shared/booking-url';
import fixture from '../fixtures/booking-urls.json';

describe( 'isAllowedBookingUrl', () => {
	it.each( fixture.allowed )( 'allows %p', ( url ) => {
		expect( isAllowedBookingUrl( url ) ).toBe( true );
	} );

	it.each( fixture.refused )( 'refuses %p', ( url ) => {
		expect( isAllowedBookingUrl( url ) ).toBe( false );
	} );

	it.each( [ null, undefined, 42, [ 'https://example.com' ], {} ] )(
		'refuses the non-string %p',
		( url ) => {
			expect( isAllowedBookingUrl( url ) ).toBe( false );
		}
	);
} );
