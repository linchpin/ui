/**
 * WordPress dependencies
 */
import { Button, ToggleControl } from '@wordpress/components';
import { external, link, lock, trash } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import {
	AboutLinchpinCard,
	DangerZone,
	FeatureListCard,
	HelpCard,
	LinchpinAdminFooter,
	LinchpinAdminFrame,
	LinchpinAdminLayout,
	LinchpinAdminPage,
	LinchpinAdminTopBar,
	LinchpinBreadcrumbs,
	SettingsCard,
} from '@linchpinagency/ui';
import { PSST, unbranded } from './products';

const NAVIGATION = {
	items: [
		{ label: 'Settings', href: '?tab=settings' },
		{ label: 'Secrets', href: '?tab=secrets' },
		{ label: 'Health', href: '?tab=health' },
	],
	currentHref: '?tab=settings',
	ariaLabel: 'Sections',
};

const HOW_IT_WORKS = [
	{
		icon: lock,
		text: 'Encrypted in the sender’s browser. WordPress stores ciphertext it has no key for.',
	},
	{
		icon: link,
		text: 'The key rides in the link’s #fragment, which browsers never send to a server.',
	},
	{
		icon: trash,
		text: 'Revealed once, then destroyed. Anything unread expires on schedule.',
	},
];

/**
 * The whole screen, as a plugin composes it. This is the arrangement the
 * library exists to stop three plugins from rebuilding — and the header is
 * core's `Page`, not ours.
 *
 * It is Psst's screen, in Psst's logo and palette. Nothing below the top bar
 * is told about the color: `primary` seeds the design system, so the buttons,
 * the tab strip and the card icons follow it.
 */
export default {
	title: 'Chrome/Admin screen',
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
 * @param {Object}  props           Props.
 * @param {Object}  [props.product] Who the screen belongs to. Psst by default.
 * @param {boolean} [props.status]  Show the platform status dot.
 * @param {boolean} [props.sidebar] Render the help column.
 * @param {boolean} [props.crumbs]  Swap the title for a breadcrumb trail.
 * @param {boolean} [props.danger]  Render the danger zone under the settings.
 * @return {Element} A composed screen.
 */
function Screen( {
	product = PSST,
	status = false,
	sidebar = true,
	crumbs = false,
	danger = false,
} ) {
	return (
		<LinchpinAdminFrame
			plugin={ product.plugin }
			brand={ product.brand }
			topBar={ <LinchpinAdminTopBar status={ status } /> }
		>
			<LinchpinAdminPage
				subTitle="One-time secrets, encrypted in the browser. The server never sees the contents, and neither does this screen."
				navigation={ NAVIGATION }
				// `Page` puts breadcrumbs beside the title, not above it, so a
				// screen that shows both says the plugin's name twice. The
				// trail carries the heading instead.
				title={ crumbs ? null : undefined }
				breadcrumbs={
					crumbs ? (
						<LinchpinBreadcrumbs
							headingLevel={ 1 }
							items={ [
								{ label: 'Settings', href: '#settings' },
								{ label: 'Psst' },
							] }
						/>
					) : undefined
				}
				actions={
					<>
						<Button
							__next40pxDefaultSize
							variant="primary"
							icon={ external }
							iconPosition="right"
							href="#share"
						>
							Share a secret
						</Button>
						<Button
							__next40pxDefaultSize
							variant="secondary"
							href="#docs"
						>
							Documentation
						</Button>
					</>
				}
			>
				<LinchpinAdminLayout
					label="About Psst"
					sidebar={
						sidebar ? (
							<>
								<FeatureListCard
									title="How a secret travels"
									items={ HOW_IT_WORKS }
								/>
								<HelpCard />
								<AboutLinchpinCard />
							</>
						) : undefined
					}
				>
					<SettingsCard
						title="Pages"
						description="Secret links point at the viewer page; the form lives on the create page."
					>
						<p>
							The plugin&rsquo;s own screen goes here. The library
							owns everything around it.
						</p>
					</SettingsCard>

					{ danger && (
						<DangerZone
							title="Uninstall"
							description="What Psst leaves behind when the plugin is deleted."
							actions={
								<Button
									__next40pxDefaultSize
									variant="secondary"
									isDestructive
								>
									Delete everything now
								</Button>
							}
						>
							<ToggleControl
								__nextHasNoMarginBottom
								label="Delete all secrets and settings on uninstall"
								help="Secrets are ephemeral by definition. The two pages stay either way."
								checked
								onChange={ () => {} }
							/>
						</DangerZone>
					) }
				</LinchpinAdminLayout>
			</LinchpinAdminPage>

			<LinchpinAdminFooter />
		</LinchpinAdminFrame>
	);
}

export const Default = { render: () => <Screen /> };

export const FullHeader = {
	name: 'Full header (breadcrumbs, subtitle, tabs)',
	render: () => <Screen crumbs />,
};

export const WithPlatformStatus = {
	name: 'With platform status',
	render: () => <Screen status />,
};

export const WithoutSidebar = {
	name: 'Without a sidebar',
	render: () => <Screen sidebar={ false } />,
};

/**
 * What a new plugin looks like on the day it is scaffolded. With no logo the
 * bar sets the plugin's name, and with no `defineBrand()` call the chrome
 * paints in Linchpin's own colors.
 */
export const WithoutPluginLogo = {
	name: 'Without a logo or brand (name fallback)',
	render: () => <Screen product={ unbranded( PSST ) } />,
};

export const WithDangerZone = {
	name: 'With a danger zone',
	render: () => <Screen danger />,
};
