/**
 * WordPress dependencies
 */
import { useState } from '@wordpress/element';
import { cog, info, seen, video } from '@wordpress/icons';
import { SwitchControl } from '@wordpress/ui';

/**
 * Internal dependencies
 */
import {
	AboutLinchpinCard,
	AboutLinchpinPage,
	HelpCard,
	LinchpinAdminFooter,
	LinchpinAdminFrame,
	LinchpinAdminLayout,
	LinchpinAdminNav,
	LinchpinAdminPage,
	LinchpinAdminTopBar,
	SettingsSection,
} from '@linchpinagency/ui';
import { LINCHPIN_BLOCKS } from './products';

const SECTIONS = [
	{
		name: 'plugin-settings',
		label: 'General Settings',
		description:
			'Theme compatibility, the login page, who can use visibility controls, and what happens on uninstall.',
		href: '#plugin-settings',
		icon: cog,
		settings: [
			{
				title: 'Classic theme compatibility',
				description:
					'Blocks rely on the Interactivity API, which classic (non-block) themes do not load on their own.',
				label: 'Interactivity polyfill',
			},
			{
				title: 'User permissions',
				description:
					'By default, everyone who can edit blocks can use their visibility controls.',
				label: 'Restrict visibility controls to chosen roles',
			},
		],
	},
	{
		name: 'animations',
		label: 'Animations',
		description:
			'GSAP-powered animations for blocks, and which animation types editors can choose.',
		href: '#animations',
		icon: video,
		settings: [ { title: 'Animations', label: 'Enable animations' } ],
	},
	{
		name: 'block-visibility',
		label: 'Block Visibility',
		description:
			'Which Linchpin blocks editors can add, and how the editor marks blocks with visibility controls.',
		href: '#block-visibility',
		icon: seen,
		settings: [
			{
				title: 'Editor',
				label: 'Mark blocks that have visibility controls',
			},
		],
	},
	{ name: 'about', label: 'About', href: '#about', icon: info },
];

/**
 * Linchpin Blocks' shape: a menu beside the page, and a help column inside it.
 * The plugin takes Linchpin blue for its palette, and its bar sets the mark
 * beside the name because it has no wordmark.
 */
export default {
	title: 'Chrome/Admin screen (Linchpin Blocks)',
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
 * @return {Element} The screen.
 */
function Screen() {
	const [ current, setCurrent ] = useState( 'plugin-settings' );
	const [ on, setOn ] = useState( { 'Interactivity polyfill': true } );
	const section = SECTIONS.find( ( item ) => item.name === current );

	return (
		<LinchpinAdminFrame
			plugin={ LINCHPIN_BLOCKS.plugin }
			brand={ LINCHPIN_BLOCKS.brand }
			topBar={ <LinchpinAdminTopBar /> }
		>
			<LinchpinAdminLayout
				nav={
					<LinchpinAdminNav
						items={ SECTIONS }
						current={ current }
						onNavigate={ setCurrent }
						ariaLabel="Linchpin Blocks sections"
					/>
				}
			>
				<LinchpinAdminPage
					title={ section.label }
					subTitle={ section.description }
					badges={ null }
				>
					{ section.settings ? (
						<LinchpinAdminLayout
							label="Help with Linchpin Blocks"
							sidebar={
								<>
									<HelpCard />
									<AboutLinchpinCard />
								</>
							}
						>
							{ section.settings.map(
								( { title, description, label } ) => (
									<SettingsSection
										key={ title }
										title={ title }
										description={ description }
									>
										<SwitchControl
											label={ label }
											checked={ !! on[ label ] }
											onCheckedChange={ ( checked ) =>
												setOn( ( values ) => ( {
													...values,
													[ label ]: checked,
												} ) )
											}
										/>
									</SettingsSection>
								)
							) }
						</LinchpinAdminLayout>
					) : (
						<AboutLinchpinPage />
					) }
				</LinchpinAdminPage>
			</LinchpinAdminLayout>

			<LinchpinAdminFooter />
		</LinchpinAdminFrame>
	);
}

export const Default = { render: () => <Screen /> };
