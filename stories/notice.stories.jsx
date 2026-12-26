/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';

/**
 * Internal dependencies
 */
import {
	LinchpinAdminFrame,
	LinchpinAdminTopBar,
	LinchpinGlobalNotices,
	LinchpinNotice,
} from '@linchpinagency/ui';
import { MANTLE, MantleMark } from './products';

/**
 * One shape for every message a Linchpin plugin raises.
 *
 * The plugin's mark on a brand tile, the content beside it, and the actions
 * in a column of their own on the right. Every part of the content is
 * optional — eyebrow, title, status chip, body — so a notice says what it has
 * to and no more. Tone is a chip, and on a tinted surface the background.
 *
 * The stories render inside a frame so the tile takes the brand. Outside one,
 * as a PHP `admin_notices` notice, the same markup takes Linchpin's palette
 * unless the plugin sets `--lp-brand-*` on it.
 */
export default {
	title: 'Chrome/Notice',
	component: LinchpinNotice,
	parameters: { layout: 'padded' },
	decorators: [
		( Story, { parameters } ) => (
			<div className="sb-wpcontent">
				<LinchpinAdminFrame
					plugin={ MANTLE.plugin }
					brand={ parameters.brand }
				>
					<div
						style={ {
							maxWidth: '1100px',
							padding: '24px 20px 24px 0',
							display: 'grid',
							gap: '16px',
						} }
					>
						<Story />
					</div>
				</LinchpinAdminFrame>
			</div>
		),
	],
};

/**
 * A title and the detail, the call to action in its own column. The title
 * already names Linchpin, so there is no eyebrow saying it again.
 */
export const WithAction = {
	render: () => (
		<LinchpinNotice
			title="Linchpin can handle these updates for you"
			actions={
				<Button variant="primary" __next40pxDefaultSize>
					Ask Linchpin to handle it
				</Button>
			}
			onDismiss={ () => {} }
		>
			If this site is covered by an active support package with Linchpin,
			we keep your plugins up to date for you — each update is tested
			before it is applied. If you would rather not update it yourself, we
			are happy to handle it.
		</LinchpinNotice>
	),
};

/**
 * The strip under a plugin's top bar: full bleed, tinted by its tone.
 */
export const TintedBanner = {
	decorators: [
		( Story ) => (
			<div className="sb-wpcontent">
				<LinchpinAdminFrame
					plugin={ MANTLE.plugin }
					brand={ MANTLE.brand }
					topBar={ <LinchpinAdminTopBar /> }
				>
					<Story />
				</LinchpinAdminFrame>
			</div>
		),
	],
	render: () => (
		<LinchpinNotice
			variant="banner"
			surface="tinted"
			tone="warning"
			icon={ <MantleMark /> }
			title="Mantle is not connected to the API"
			actions={
				<Button variant="primary" __next40pxDefaultSize>
					Reconnect this site
				</Button>
			}
			onDismiss={ () => {} }
		>
			Monitoring, client information, plugin reporting and licensing rely
			on the Linchpin API, and are switched off until this site
			reconnects.
		</LinchpinNotice>
	),
};

/**
 * The install-wide strip: every banner under the top bar, each with its
 * actions beside the dismiss button. Dismissing one hides it for the rest of
 * the browser session.
 */
export const GlobalNoticesStrip = {
	name: 'Global notices strip',
	decorators: TintedBanner.decorators,
	render: () => (
		<LinchpinGlobalNotices
			storageKey="storybook-dismissed-global-notices"
			notices={ [
				{
					id: 'api-disconnected',
					icon: <MantleMark />,
					title: 'Mantle is not connected to the API',
					message:
						'Monitoring, client information, plugin reporting and licensing rely on the Linchpin API, and are switched off until this site reconnects. This site has no confirmed PIN, so reconnecting takes an extra step.',
					actions: (
						<Button variant="primary" __next40pxDefaultSize>
							Reconnect this site
						</Button>
					),
				},
				{
					id: 'license-lapsed',
					icon: <MantleMark />,
					tone: 'error',
					title: 'The Mantle license has lapsed',
					message: 'Updates stop until the license is renewed.',
					actions: (
						<Button variant="secondary" __next40pxDefaultSize>
							Renew
						</Button>
					),
				},
			] }
		/>
	),
};

/**
 * A question with a few answers. The answers are the actions, stacked in the
 * right-hand column; the situation reads down the left.
 */
export const Question = {
	parameters: { brand: MANTLE.brand },
	render: () => (
		<LinchpinNotice
			icon={ <MantleMark /> }
			tone="warning"
			title="Mantle is treating this install as a copy"
			status="Needs an answer"
			actions={
				<>
					<Button variant="primary" __next40pxDefaultSize>
						This is the live site
					</Button>
					<Button variant="secondary" __next40pxDefaultSize>
						This is a clone — register it
					</Button>
					<Button variant="tertiary" __next40pxDefaultSize>
						This is a clone — leave it
					</Button>
				</>
			}
		>
			<p>
				<code>127.0.0.1</code> is recorded as a copy of{ ' ' }
				<code>alias.example.com</code>. Its settings are kept, and it
				will not change anything the original owns.
			</p>
			<p>
				While that is set, Linchpin SSO is off here and nothing is
				reported to Linchpin. Which is true?
			</p>
		</LinchpinNotice>
	),
};

/**
 * One line, with a chip and no title: the sentence says everything.
 */
export const OneLine = {
	render: () => (
		<>
			<LinchpinNotice tone="warning" status="Needs attention">
				The MCP server is switched on, but it needs the MCP Adapter
				plugin, version 0.7.0 or newer, and that plugin is not active.
			</LinchpinNotice>
			<LinchpinNotice tone="error" status="Action needed">
				External requests are blocked, so this plugin cannot receive
				updates. Add api.linchpin.com to WP_ACCESSIBLE_HOSTS.
			</LinchpinNotice>
			<LinchpinNotice tone="success" onDismiss={ () => {} }>
				Saved. This site is down as the live one.
			</LinchpinNotice>
		</>
	),
};

/**
 * An eyebrow is for when the title does not already say who is speaking.
 */
export const WithEyebrow = {
	render: () => (
		<LinchpinNotice
			eyebrow="Linchpin"
			title="3 plugins on this site are provided through your partnership"
			surface="tinted"
			actions={
				<Button variant="secondary" __next40pxDefaultSize>
					Browse plugins from Linchpin
				</Button>
			}
			onDismiss={ () => {} }
		>
			They are tagged with the Linchpin badge in the list below.
		</LinchpinNotice>
	),
};
