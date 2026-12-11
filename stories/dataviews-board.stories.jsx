/**
 * External dependencies
 */
import { useMemo, useState } from 'react';

/**
 * WordPress dependencies
 */
import { DataViews, filterSortAndPaginate } from '@wordpress/dataviews';
import '@wordpress/dataviews/build-style/style.css';

/**
 * Internal dependencies
 */
import {
	DataViewsBoard,
	DataViewsBoardToggle,
	LinchpinAdminFrame,
	StatusBadge,
} from '@linchpinagency/ui';

const PLUGIN = { name: 'Portal', slug: 'my-linchpin' };

/**
 * The rows of a DataViews view as a table or as a board. `<DataViews>` holds
 * the view, and the board takes the place of `<DataViews.Layout />`, so search,
 * filters, sort and pages are the same in both.
 */
export default {
	title: 'Records/DataViews board',
	component: DataViewsBoard,
	decorators: [
		( Story ) => (
			<div className="sb-wpcontent">
				<LinchpinAdminFrame plugin={ PLUGIN }>
					<div className="lp-admin__main">
						<Story />
					</div>
				</LinchpinAdminFrame>
			</div>
		),
	],
};

const STAGES = [
	{ value: 'lead', label: 'Lead', description: 'Nothing shared yet' },
	{ value: 'discovery', label: 'Discovery' },
	{ value: 'proposal', label: 'Proposal' },
	{ value: 'agreed', label: 'Agreed' },
	{ value: 'setting_up', label: 'Setting up' },
];

const WAITING = [
	{ value: 'us', label: 'Waiting on us' },
	{ value: 'client', label: 'Waiting on client' },
];

/**
 * A square logo for the story, in the company's color.
 *
 * @param {string} color A CSS color.
 * @return {string} A data URI.
 */
const logo = ( color ) =>
	`data:image/svg+xml,${ encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${ color }"/><circle cx="16" cy="16" r="7" fill="#fff"/></svg>`
	) }`;

const COMPANIES = [
	{
		id: 1,
		name: 'Kestrel Outfitters',
		city: 'Bangor, Maine',
		stage: 'lead',
		waiting: 'us',
		next: 'Start their discovery',
		days: 2,
	},
	{
		id: 2,
		name: 'Harbor and Pine',
		city: 'Portland, Maine',
		logo: logo( '#1b4475' ),
		stage: 'discovery',
		waiting: 'us',
		next: 'Send the proposal',
		days: 6,
	},
	{
		id: 3,
		name: 'Copperline Dental',
		city: 'Concord, New Hampshire',
		logo: logo( '#c900ae' ),
		stage: 'proposal',
		waiting: 'client',
		next: 'Approve and sign',
		days: 11,
	},
	{
		id: 4,
		name: 'Northfield Library',
		city: 'Northfield, Vermont',
		stage: 'proposal',
		waiting: 'client',
		next: 'Approve and sign',
		days: 3,
	},
	{
		id: 5,
		name: 'Bramble Studio',
		city: 'Burlington, Vermont',
		logo: logo( '#3fc1d0' ),
		stage: 'setting_up',
		waiting: 'us',
		next: 'Name an account owner',
		days: 1,
	},
];

const FIELDS = [
	{
		id: 'name',
		label: 'Company',
		enableGlobalSearch: true,
		enableHiding: false,
	},
	{
		id: 'logo',
		label: 'Logo',
		render: ( { item } ) =>
			item.logo ? <img src={ item.logo } alt="" /> : null,
		enableSorting: false,
	},
	{ id: 'city', label: 'Where', enableGlobalSearch: true },
	{
		id: 'stage',
		label: 'Stage',
		elements: STAGES,
		filterBy: { operators: [ 'isAny' ] },
	},
	{
		id: 'waiting',
		label: 'Waiting on',
		elements: WAITING,
		filterBy: { operators: [ 'is' ], isPrimary: true },
		render: ( { item } ) => (
			<StatusBadge tone={ 'us' === item.waiting ? 'info' : 'caution' }>
				{ WAITING.find( ( one ) => one.value === item.waiting )?.label }
			</StatusBadge>
		),
	},
	{ id: 'next', label: 'Next', enableGlobalSearch: true },
	{
		id: 'days',
		label: 'In stage',
		type: 'integer',
		render: ( { item } ) =>
			`${ item.days } ${ 1 === item.days ? 'day' : 'days' }`,
	},
];

const ORDER = STAGES.map( ( stage ) => stage.value );

/**
 * Forward one stage at a time, never back, and never into Agreed, which is the
 * client's to reach.
 *
 * @param {Object} item  The company.
 * @param {string} stage The stage it would land in.
 * @return {Object|null} What a drop there does.
 */
const dropFor = ( item, stage ) => {
	if ( 'agreed' === stage ) {
		return null;
	}

	return ORDER.indexOf( stage ) === ORDER.indexOf( item.stage ) + 1
		? { label: `Move to ${ STAGES[ ORDER.indexOf( stage ) ].label }` }
		: null;
};

/**
 * One screen, two layouts. The search, the Waiting on filter and the Stage
 * filter act on both; the fields picked under View options are the table's
 * columns and the lines on each card.
 *
 * @param {Object}  props           Props.
 * @param {string}  props.start     The layout it opens on.
 * @param {boolean} [props.movable] Whether cards can be dragged a stage on.
 * @return {Element} The screen.
 */
function Screen( { start, movable = false } ) {
	const [ layout, setLayout ] = useState( start );
	const [ items, setItems ] = useState( COMPANIES );
	const [ view, setView ] = useState( {
		type: 'table',
		search: '',
		page: 1,
		perPage: 20,
		filters: [],
		titleField: 'name',
		mediaField: 'logo',
		descriptionField: 'city',
		fields: [ 'stage', 'waiting', 'next', 'days' ],
		layout: {},
	} );
	const { data, paginationInfo } = useMemo(
		() => filterSortAndPaginate( items, view, FIELDS ),
		[ items, view ]
	);

	return (
		<DataViews
			data={ data }
			fields={ FIELDS }
			view={ view }
			onChangeView={ setView }
			paginationInfo={ paginationInfo }
			defaultLayouts={ { table: {} } }
		>
			<div
				className="dataviews__view-actions"
				style={ {
					display: 'flex',
					justifyContent: 'space-between',
					gap: '8px',
				} }
			>
				<div style={ { display: 'flex', gap: '8px' } }>
					<DataViews.Search label="Search companies" />
					<DataViews.FiltersToggle />
					<DataViewsBoardToggle
						value={ layout }
						onChange={ setLayout }
					/>
				</div>
				<DataViews.ViewConfig />
			</div>
			<DataViews.FiltersToggled className="dataviews-filters__container" />
			{ 'board' === layout ? (
				<DataViewsBoard
					data={ data }
					fields={ FIELDS }
					view={ view }
					columnField="stage"
					badgeFields={ [ 'waiting' ] }
					getItemHref={
						movable
							? undefined
							: ( item ) => `#company-${ item.id }`
					}
					dropFor={ movable ? dropFor : undefined }
					onDrop={
						movable
							? ( item, stage ) =>
									setItems( ( prev ) =>
										prev.map( ( one ) =>
											one.id === item.id
												? { ...one, stage }
												: one
										)
									)
							: undefined
					}
				/>
			) : (
				<DataViews.Layout />
			) }
			<DataViews.Footer />
		</DataViews>
	);
}

/**
 * Companies by stage, each card leading to the company. Waiting on is a
 * badge on the card and a column in the table.
 */
export const Board = {
	render: () => <Screen start="board" />,
};

/**
 * The same screen, opened on the table.
 */
export const Table = {
	render: () => <Screen start="table" />,
};

/**
 * Drag a card one stage on. Agreed takes nothing, and nothing moves back, so
 * those columns dim while a card is in the air. The drop changes the row, and
 * the table shows the change too.
 */
export const Dragging = {
	render: () => <Screen start="board" movable />,
};

/**
 * The switch alone.
 */
export const Toggle = {
	render: function Render() {
		const [ value, setValue ] = useState( 'table' );

		return <DataViewsBoardToggle value={ value } onChange={ setValue } />;
	},
};
