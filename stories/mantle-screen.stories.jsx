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
	defineBrand,
	HelpCard,
	LinchpinAdminFrame,
	LinchpinAdminLayout,
	LinchpinAdminNav,
	LinchpinAdminPage,
	LinchpinAdminTopBar,
} from '@linchpinagency/ui';

const PLUGIN = { name: 'Mantle', slug: 'mantle', version: '2.21.1' };

/*
 * Mantle's own palette, shown in one story at the bottom. The rest of this
 * file leaves `brand` unset, so the screens render in Linchpin's own colours
 * — a blue bar, black ink — which is what the shape looks like before a
 * plugin has chosen anything, and the part worth reviewing here.
 */
const MANTLE_BRAND = defineBrand( {
	primary: '#c4009b',
	deep: '#c4009b',
	deepEnd: '#7d2bd6',
} );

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
					Vinfen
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
 * @param {Object}  [props.brand]   The plugin's brand. Omit for Linchpin's own.
 * @param {boolean} [props.grouped] Sort the menu into headed groups.
 * @return {Element} The screen.
 */
function Screen( {
	start = 'security',
	aside = false,
	brand,
	grouped = false,
} ) {
	const [ current, setCurrent ] = useState( start );
	const section = SECTIONS.find( ( item ) => item.name === current );
	const tabs = SUBSECTIONS[ current ];

	return (
		<LinchpinAdminFrame
			plugin={ PLUGIN }
			brand={ brand }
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
 * The same menu once the plugin names a brand. The selected row, the toggles
 * and the save button all follow `primary`; only the top bar reads `deep` and
 * `deepEnd`.
 */
export const BrandedMantle = {
	name: 'Branded by the plugin (Mantle)',
	render: () => <Screen start="plugins" brand={ MANTLE_BRAND } />,
};
