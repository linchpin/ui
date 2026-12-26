/**
 * The products the stories dress up as, with their real artwork.
 *
 * Each entry is what the plugin itself hands the chrome: its identity, its
 * `defineBrand()` call and its logo, copied from that plugin's repository. A
 * story picks a product rather than drawing a stand-in, so what Storybook
 * shows is what the plugin ships. When a plugin changes its artwork or its
 * palette, re-copy it here from the file named beside it.
 *
 * None of this is in the published package. A plugin ships its own logo.
 */

/**
 * Internal dependencies
 */
import { defineBrand, LINCHPIN_COLORS } from '@linchpinagency/ui';
import blocksMark from './linchpin-blocks-mark-white.svg';
import mantleLogo from './mantle-logo-white.svg';
import mantleMark from './mantle-mark-white.svg';
import psstLogo from './psst-logo.svg';

/** From linchpin/psst: `src/admin/brand.js` and `src/admin/logos/psst.svg`. */
export const PSST = {
	plugin: { name: 'Psst', slug: 'psst', version: '2.3.0', logo: psstLogo },
	brand: defineBrand( {
		primary: '#318873',
		deep: '#082318',
		deepEnd: '#164a3b',
	} ),
};

/** From linchpin/mantle: `src/brand.js` and `assets/logos/mantle-logo-white.svg`. */
export const MANTLE = {
	plugin: {
		name: 'Mantle',
		slug: 'mantle',
		version: '4.17.1',
		logo: mantleLogo,
	},
	brand: defineBrand( {
		primary: '#c900ae',
		deep: '#c900ae',
		deepEnd: '#7d58c6',
	} ),
};

/**
 * Mantle's mark on its own, for the brand tile of a notice. From
 * linchpin/mantle: `assets/logos/logo-mantle-mark-white.svg`.
 *
 * @return {Element} The mark.
 */
export const MantleMark = () => <img src={ mantleMark } alt="" />;

/**
 * Linchpin Blocks has a mark and no wordmark, so its bar sets the name in
 * type beside it. The mark is the white variant of `blocks-logo` in the Figma
 * brand file, because the bar is the same blue as the blue one.
 *
 * @return {Element} The logo.
 */
const LinchpinBlocksLogo = () => (
	<span style={ { display: 'flex', alignItems: 'center', gap: '8px' } }>
		<img src={ blocksMark } alt="" style={ { height: '32px' } } />
		<span className="lp-admin__topbar-name">Linchpin Blocks</span>
	</span>
);

/**
 * From linchpin/linchpin-blocks: `src/admin/brand.js`. The mark is its
 * `assets/img/linchpin-blocks-logo-white.svg`, the same artwork as Figma
 * O78uQ8sRE44ZwAjRYHSrZI, node 18266:634.
 */
export const LINCHPIN_BLOCKS = {
	plugin: {
		name: 'Linchpin Blocks',
		slug: 'linchpin-blocks',
		version: '3.0.0',
		logo: <LinchpinBlocksLogo />,
	},
	brand: defineBrand( { primary: LINCHPIN_COLORS.blue } ),
};

/**
 * A product on the day it is scaffolded: a name, but no logo and no palette,
 * so the bar falls back to the name in Linchpin's own colors.
 *
 * @param {Object} product        One of the products above.
 * @param {Object} product.plugin Its identity.
 * @return {Object} The product with its artwork and brand taken away.
 */
export const unbranded = ( { plugin } ) => ( {
	plugin: { ...plugin, logo: undefined },
	brand: undefined,
} );
