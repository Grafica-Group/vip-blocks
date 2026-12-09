/**
 * Mirror of inc/class-booking-url.php, used by the editor to warn before
 * saving a link the server will refuse to print. The server stays the
 * authority: this is a hint, not a guard.
 */
export const SCHEMES = [ 'https', 'http', 'mailto', 'tel' ];

/**
 * @param {unknown} url Raw value.
 * @return {boolean} Whether the booking block will render this link.
 */
export function isAllowedBookingUrl( url ) {
	if ( typeof url !== 'string' ) {
		return false;
	}
	const value = url.trim();
	// Control characters and whitespace are refused outright, as on the server.

	if ( value === '' || /[\u0000-\u001F\u007F\s]/.test( value ) ) {
		return false;
	}
	// Browsers read a backslash as a slash, so "/\host" would leave the site.
	if ( value.includes( '\\' ) ) {
		return false;
	}
	if ( value.startsWith( '/' ) && ! value.startsWith( '//' ) ) {
		return true;
	}
	if ( value.startsWith( '#' ) ) {
		return true;
	}
	const match = /^([a-z][a-z0-9+.-]*):(.*)$/i.exec( value );
	if ( ! match ) {
		return false;
	}
	const scheme = match[ 1 ].toLowerCase();
	if ( ! SCHEMES.includes( scheme ) ) {
		return false;
	}
	if ( scheme === 'http' || scheme === 'https' ) {
		// Browsers repair "https:example.com"; PHP's parser finds no host in it, so refuse it here too.
		if ( ! match[ 2 ].startsWith( '//' ) ) {
			return false;
		}
		try {
			return new URL( value ).hostname !== '';
		} catch {
			return false;
		}
	}
	return match[ 2 ].length > 0;
}
