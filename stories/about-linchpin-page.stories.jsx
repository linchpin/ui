/**
 * Internal dependencies
 */
import {
	AboutLinchpinPage,
	LinchpinAdminFrame,
	LinchpinAdminPage,
	LinchpinAdminTopBar,
} from '@linchpinagency/ui';
import { LINCHPIN_BLOCKS, MANTLE, PSST } from './products';

/**
 * The standard About page. Every plugin renders this same copy — only the
 * name in the first sentence changes, and it comes from the frame. The copy
 * and the layout are the library's; the logo and the palette around them are
 * the plugin's.
 */
export default {
	title: 'Chrome/About Linchpin page',
	parameters: { layout: 'fullscreen' },
	decorators: [
		( Story ) => (
			<div className="sb-wpcontent">
				<Story />
			</div>
		),
	],
};

/**
 * @param {Object} props         Props.
 * @param {Object} props.product Who the page belongs to.
 * @return {Element} The page in a frame.
 */
function Page( { product } ) {
	return (
		<LinchpinAdminFrame
			plugin={ product.plugin }
			brand={ product.brand }
			topBar={ <LinchpinAdminTopBar /> }
		>
			<LinchpinAdminPage title="About" badges={ null }>
				<AboutLinchpinPage />
			</LinchpinAdminPage>
		</LinchpinAdminFrame>
	);
}

export const Default = {
	name: 'In Psst',
	render: () => <Page product={ PSST } />,
};

export const InMantle = {
	name: 'In Mantle',
	render: () => <Page product={ MANTLE } />,
};

export const InLinchpinBlocks = {
	name: 'In Linchpin Blocks',
	render: () => <Page product={ LINCHPIN_BLOCKS } />,
};
