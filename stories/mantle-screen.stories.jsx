/**
 * WordPress dependencies
 */
import { Button, Card, CardBody, ToggleControl } from '@wordpress/components';
import { Stack } from '@wordpress/ui';
import {
	cog,
	grid,
	people,
	plugins,
	shield,
	tool,
	trendingUp,
} from '@wordpress/icons';
import { useState } from '@wordpress/element';

/**
 * Internal dependencies
 */
import {
	HelpCard,
	LinchpinAdminFrame,
	LinchpinAdminLayout,
	LinchpinAdminNav,
	LinchpinAdminPage,
	LinchpinAdminTopBar,
} from '@linchpinagency/ui';
import { MANTLE, unbranded } from './products';

const SECTIONS = [
	{ name: 'dashboard', label: 'Dashboard', href: '#dashboard', icon: grid },
	{ name: 'client', label: 'Client Info', href: '#client', icon: people },
	{
		name: 'monitoring',
		label: 'Monitoring',
		href: '#monitoring',
		icon: trendingUp,
	},
	{
		name: 'plugins',
		label: 'Plugins & Themes',
		href: '#plugins',
		icon: plugins,
	},
	{ name: 'security', label: 'Security', href: '#security', icon: shield },
	{ name: 'tools', label: 'Tools', href: '#tools', icon: tool },
	{ name: 'settings', label: 'Settings', href: '#settings', icon: cog },
];

/** The two levels a dense plugin needs: a menu, and tabs inside a screen. */
const SUBSECTIONS = {
	security: [
		{ label: 'Admin', href: '#security/admin' },
		{ label: 'Frontend', href: '#security/frontend' },
	],
	plugins: [
		{ label: 'Overview', href: '#plugins/overview' },
		{ label: 'Plugins', href: '#plugins/plugins' },
		{ label: 'Themes', href: '#plugins/themes' },
	],
};

/**
 * The card above the menu: who you are, and which client's site this is.
 * A slot, not a component — what belongs there is the plugin's business.
 *
 * @return {Element} The card.
 */
function ClientCard() {
	return (
		<Card size="small">
			<CardBody>
				<strong style={ { display: 'block' } }>Hi Aaron!</strong>
				<span
					style={ {
						fontSize: '11px',
						letterSpacing: '0.04em',
						textTransform: 'uppercase',
					} }
				>
					Example Client
				</span>
			</CardBody>
		</Card>
	);
}

/**
 * Mantle's shape: a vertical menu for the top level, and a tab strip inside a
 * screen for its subsections. Both are links — a section should be
 * bookmarkable and survive a save.
 */
/**
 * The same sections sorted under headings, the way a menu long enough to need
 * sorting passes them.
 */
const GROUPS = [
	{ name: 'site', label: 'Site', items: SECTIONS.slice( 0, 4 ) },
	{ name: 'manage', label: 'Manage', items: SECTIONS.slice( 4 ) },
];

export default {
	title: 'Chrome/Admin screen with a menu',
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
 * @param {string}  [props.start]   The section to open on.
 * @param {boolean} [props.aside]   Render the help column as well.
 * @param {Object}  [props.product] Who the screen belongs to. Mantle by default.
 * @param {boolean} [props.grouped] Sort the menu into headed groups.
 * @return {Element} The screen.
 */
function Screen( {
	start = 'security',
	aside = false,
	product = MANTLE,
	grouped = false,
} ) {
	const [ current, setCurrent ] = useState( start );
	const section = SECTIONS.find( ( item ) => item.name === current );
	const tabs = SUBSECTIONS[ current ];

	return (
		<LinchpinAdminFrame
			plugin={ product.plugin }
			brand={ product.brand }
			topBar={ <LinchpinAdminTopBar status /> }
		>
			<LinchpinAdminLayout
				label="About Mantle"
				nav={
					<LinchpinAdminNav
						items={ grouped ? undefined : SECTIONS }
						groups={ grouped ? GROUPS : undefined }
						current={ current }
						onNavigate={ setCurrent }
						header={ <ClientCard /> }
					/>
				}
				sidebar={ aside ? <HelpCard /> : undefined }
			>
				<LinchpinAdminPage
					title={ section.label }
					badges={ null }
					navigation={
						tabs
							? {
									items: tabs,
									currentHref: tabs[ 0 ].href,
									ariaLabel: `${ section.label } sections`,
								}
							: undefined
					}
				>
					<Card>
						<CardBody>
							{ /* `__nextHasNoMarginBottom` removes the legacy
							     margin, so the gap between controls is the
							     screen's to set. */ }
							<Stack
								direction="column"
								gap="lg"
								align="flex-start"
							>
								<ToggleControl
									__nextHasNoMarginBottom
									label="Enable Security Features"
									help="Master toggle to enable all security features."
									checked
									onChange={ () => {} }
								/>
								<ToggleControl
									__nextHasNoMarginBottom
									label="Restrict User REST API Access"
									help="Only allow logged-in users to access user information via the REST API."
									checked={ false }
									onChange={ () => {} }
								/>
								<Button __next40pxDefaultSize variant="primary">
									Save Settings
								</Button>
							</Stack>
						</CardBody>
					</Card>
				</LinchpinAdminPage>
			</LinchpinAdminLayout>
		</LinchpinAdminFrame>
	);
}

export const MenuAndTabs = {
	name: 'Menu plus subsection tabs',
	render: () => <Screen start="security" />,
};

export const MenuOnly = {
	name: 'Menu, no subsections',
	render: () => <Screen start="dashboard" />,
};

export const GroupedMenu = {
	name: 'Menu in headed groups',
	render: () => <Screen start="security" grouped />,
};

export const MenuAndHelpColumn = {
	name: 'Menu, tabs and a help column',
	render: () => <Screen start="plugins" aside />,
};

/**
 * The same menu before the plugin names a brand: the selected row, the toggles
 * and the save button fall back to Linchpin's own colors, and the top bar to
 * the plugin's name.
 */
export const Unbranded = {
	name: 'Without a logo or brand (name fallback)',
	render: () => <Screen start="plugins" product={ unbranded( MANTLE ) } />,
};
