/**
 * Internal dependencies
 */
import {
	AttentionMarker,
	LinchpinAdminFrame,
	SettingsCard,
} from '@linchpinagency/ui';

const PLUGIN = { name: 'My Linchpin', slug: 'my-linchpin' };

/**
 * What needs attention, as one toned icon beside the thing it is about, with
 * the list in a tooltip. In place of a column of problems.
 */
export default {
	title: 'Chrome/Attention marker',
	component: AttentionMarker,
	decorators: [
		( Story ) => (
			<div className="sb-wpcontent">
				<LinchpinAdminFrame plugin={ PLUGIN }>
					<div
						className="lp-admin__main"
						style={ { padding: '24px', maxWidth: '760px' } }
					>
						<Story />
					</div>
				</LinchpinAdminFrame>
			</div>
		),
	],
	args: {
		label: 'Needs attention',
		items: [
			{
				key: 'owner',
				label: 'No account owner yet',
				tone: 'error',
				action: 'Make someone the account owner',
				href: '#people',
			},
			{
				key: 'billing',
				label: '1 active package has no billing contact',
				tone: 'caution',
				action: 'Set a billing contact',
				href: '#packages',
			},
		],
		showSummary: false,
	},
};

export const Playground = {};

const ROWS = [
	{
		name: 'Northwind Traders',
		items: [
			{
				key: 'owner',
				label: 'No account owner yet',
				tone: 'error',
				action: 'Make someone the account owner',
				href: '#people',
			},
			{
				key: 'billing',
				label: '1 active package has no billing contact',
				tone: 'caution',
				action: 'Set a billing contact',
				href: '#packages',
			},
		],
	},
	{
		name: 'Contoso',
		items: [
			{
				key: 'package',
				label: 'People have access, but no support package is active',
				tone: 'caution',
				action: 'Add a support package',
				href: '#packages',
			},
		],
	},
	{
		name: 'Fabrikam',
		items: [
			{ key: 'expired', label: 'Its proposal expired', tone: 'info' },
		],
	},
	{ name: 'Tailspin Toys', items: [] },
];

export const BesideANameInAList = {
	render: () => (
		<SettingsCard
			title="Beside a name in a list"
			description="Healthy rows show nothing. Rest on a marker, or press it, for each problem and the step that fixes it."
		>
			<ul style={ { listStyle: 'none', margin: 0, padding: 0 } }>
				{ ROWS.map( ( row ) => (
					<li
						key={ row.name }
						style={ {
							display: 'flex',
							alignItems: 'center',
							gap: '6px',
							padding: '8px 0',
						} }
					>
						<strong>{ row.name }</strong>
						<AttentionMarker items={ row.items } />
					</li>
				) ) }
			</ul>
		</SettingsCard>
	),
};

export const InAHeader = {
	args: { showSummary: true },
};
