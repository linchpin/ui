/**
 * Internal dependencies
 */
import {
	Board,
	BoardCard,
	LinchpinAdminFrame,
	StatusBadge,
	StatusBadges,
} from '@linchpinagency/ui';

const PLUGIN = { name: 'Portal', slug: 'my-linchpin' };

/**
 * Items in columns, a column for each stage. Read only: where a card is comes
 * from what is true about it.
 */
export default {
	title: 'Chrome/Board',
	component: Board,
	decorators: [
		( Story ) => (
			<div className="sb-wpcontent">
				<LinchpinAdminFrame plugin={ PLUGIN }>
					<div
						className="lp-admin__main"
						style={ { padding: '24px' } }
					>
						<Story />
					</div>
				</LinchpinAdminFrame>
			</div>
		),
	],
};

const STAGES = [
	{ key: 'lead', label: 'Lead', description: 'Nothing shared yet' },
	{ key: 'discovery', label: 'Discovery' },
	{ key: 'proposal', label: 'Proposal' },
	{ key: 'agreed', label: 'Agreed' },
	{ key: 'setting_up', label: 'Setting up' },
];

const COMPANIES = [
	{
		id: 1,
		name: 'Kestrel Outfitters',
		stage: 'lead',
		days: 2,
		next: 'Start their discovery',
		waiting: 'us',
	},
	{
		id: 2,
		name: 'Harbor and Pine',
		stage: 'discovery',
		days: 6,
		next: 'Send the proposal',
		waiting: 'us',
	},
	{
		id: 3,
		name: 'Copperline Dental',
		stage: 'proposal',
		days: 11,
		next: 'Approve and sign',
		waiting: 'client',
	},
	{
		id: 4,
		name: 'Northfield Library',
		stage: 'proposal',
		days: 3,
		next: 'Approve and sign',
		waiting: 'client',
	},
	{
		id: 5,
		name: 'Bramble Studio',
		stage: 'setting_up',
		days: 1,
		next: 'Name an account owner',
		waiting: 'us',
	},
];

const company = ( item ) => (
	<BoardCard
		title={ item.name }
		meta={ `${ item.days } ${
			1 === item.days ? 'day' : 'days'
		} in this stage` }
		badges={
			<StatusBadges>
				<StatusBadge
					tone={ 'us' === item.waiting ? 'info' : 'caution' }
				>
					{ 'us' === item.waiting
						? 'Waiting on us'
						: 'Waiting on client' }
				</StatusBadge>
			</StatusBadges>
		}
		footer={ `Next: ${ item.next }` }
	/>
);

/**
 * Companies by how far along their onboarding is, each card leading to the
 * company's page.
 */
export const Onboarding = {
	render: () => (
		<Board
			label="Companies by stage"
			columns={ STAGES }
			items={ COMPANIES }
			getItemColumn={ ( item ) => item.stage }
			getItemHref={ ( item ) => `#company-${ item.id }` }
			renderItem={ company }
		/>
	),
};

/**
 * A long column shows its first few, with a button for the rest.
 */
export const Preview = {
	render: () => (
		<Board
			columns={ [ { key: 'proposal', label: 'Proposal', preview: 1 } ] }
			items={ COMPANIES }
			getItemColumn={ ( item ) => item.stage }
			renderItem={ company }
		/>
	),
};

export const Loading = {
	render: () => (
		<Board
			columns={ STAGES }
			items={ [] }
			getItemColumn={ ( item ) => item.stage }
			renderItem={ company }
			isLoading
		/>
	),
};
