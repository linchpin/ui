/**
 * External dependencies
 */
import { useState } from 'react';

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

/**
 * A square logo for the story, in the company's colour.
 *
 * @param {string} colour A CSS colour.
 * @return {string} A data URI.
 */
const logo = ( colour ) =>
	`data:image/svg+xml,${ encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${ colour }"/><circle cx="16" cy="16" r="7" fill="#fff"/></svg>`
	) }`;

const LOGOS = {
	2: logo( '#1b4475' ),
	3: logo( '#c900ae' ),
	5: logo( '#3fc1d0' ),
};

const company = ( item ) => (
	<BoardCard
		title={ item.name }
		media={ LOGOS[ item.id ] && <img src={ LOGOS[ item.id ] } alt="" /> }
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
 * The cards are not links; the title leads to the company, and the footer to
 * the screen that does its next step.
 */
export const LinkedTitleAndNextStep = {
	render: () => (
		<Board
			label="Companies by stage"
			columns={ STAGES }
			items={ COMPANIES }
			getItemColumn={ ( item ) => item.stage }
			renderItem={ ( item ) => (
				<BoardCard
					title={
						<a href={ `#company-${ item.id }` }>{ item.name }</a>
					}
					media={
						LOGOS[ item.id ] && (
							<img src={ LOGOS[ item.id ] } alt="" />
						)
					}
					footer={
						<a href={ `#next-${ item.id }` }>
							{ `Next: ${ item.next }` }
						</a>
					}
				/>
			) }
		/>
	),
};

const ORDER = STAGES.map( ( stage ) => stage.key );

/**
 * Forward one stage at a time, never back, and never into Agreed, which is the
 * client's to reach. The real board decides the same from its own records.
 *
 * @param {Object} item   The company.
 * @param {string} column The column it would land in.
 * @return {Object|null} What a drop there does.
 */
const dropFor = ( item, column ) => {
	if ( 'agreed' === column ) {
		return null;
	}

	return ORDER.indexOf( column ) === ORDER.indexOf( item.stage ) + 1
		? { label: `Move to ${ STAGES[ ORDER.indexOf( column ) ].label }` }
		: null;
};

/**
 * Drag a card one stage on. Agreed takes nothing, and nothing moves back, so
 * those columns dim while a card is in the air.
 */
export const Dragging = {
	render: function Render() {
		const [ items, setItems ] = useState( COMPANIES );

		return (
			<Board
				label="Companies by stage"
				columns={ STAGES }
				items={ items }
				getItemColumn={ ( item ) => item.stage }
				renderItem={ company }
				dropFor={ dropFor }
				onDrop={ ( item, column ) =>
					setItems( ( prev ) =>
						prev.map( ( one ) =>
							one.id === item.id ? { ...one, stage: column } : one
						)
					)
				}
			/>
		);
	},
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
