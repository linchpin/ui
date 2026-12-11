/**
 * External dependencies
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * WordPress dependencies
 */
import { forwardRef } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { DataViewsBoard, DataViewsBoardToggle } from '../src';
import Board from '../src/components/board';

// The board's own Board, watched, so a test can read the props it was given.
vi.mock( '../src/components/board', async ( importOriginal ) => {
	const actual = await importOriginal();

	return { ...actual, default: vi.fn( actual.default ) };
} );

const STAGES = [
	{ value: 'lead', label: 'Lead', description: 'Nothing shared yet' },
	{ value: 'discovery', label: 'Discovery' },
	{ value: 'proposal', label: 'Proposal' },
];

const FIELDS = [
	{ id: 'name', label: 'Company' },
	{
		id: 'logo',
		label: 'Logo',
		render: ( { item } ) => <img src={ item.logo } alt="" />,
	},
	{ id: 'city', label: 'City' },
	{ id: 'stage', label: 'Stage', elements: STAGES },
	{ id: 'owner.name', label: 'Owner' },
	{
		id: 'waiting',
		label: 'Waiting on',
		elements: [
			{ value: 'us', label: 'Waiting on us' },
			{ value: 'client', label: 'Waiting on client' },
		],
	},
	{ id: 'days', label: 'Days', render: ( { item } ) => `${ item.days }d` },
];

const COMPANIES = [
	{
		id: 1,
		name: 'Kestrel',
		logo: '/logo.png',
		city: 'Bangor',
		stage: 'lead',
		owner: { name: 'Sam' },
		waiting: 'us',
		days: 2,
	},
	{
		id: 2,
		name: 'Harbor and Pine',
		stage: 'discovery',
		owner: { name: 'Ari' },
		days: 6,
	},
	{ id: 3, name: 'Copperline', stage: 'lead', waiting: 'client', days: 9 },
	{ id: 4, name: 'Gone', stage: 'archived' },
];

const VIEW = {
	type: 'table',
	titleField: 'name',
	mediaField: 'logo',
	descriptionField: 'city',
	fields: [ 'stage', 'owner.name', 'waiting', 'days' ],
	groupBy: { field: 'stage', direction: 'asc' },
};

const column = ( name ) => within( screen.getByRole( 'region', { name } ) );
const card = ( name ) =>
	screen.getByText( name ).closest( '.lp-admin__board-card' );

describe( 'DataViewsBoard', () => {
	it( 'makes a column of each element of the field the view is grouped by', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ VIEW }
			/>
		);

		expect(
			screen
				.getAllByRole( 'heading' )
				.map( ( heading ) => heading.textContent )
		).toEqual( [ 'Lead', 'Discovery', 'Proposal' ] );
		expect(
			screen.getByRole( 'group', { name: 'By Stage' } )
		).toBeInTheDocument();
		expect(
			column( 'Lead' ).getByText( 'Nothing shared yet' )
		).toBeInTheDocument();
		expect(
			column( 'Lead' )
				.getAllByRole( 'listitem' )
				.map(
					( item ) =>
						item.querySelector( '.lp-admin__board-card-title' )
							.textContent
				)
		).toEqual( [ 'Kestrel', 'Copperline' ] );
		expect( screen.queryByText( 'Gone' ) ).not.toBeInTheDocument();
	} );

	it( 'reverses the elements when the view groups descending', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ {
					...VIEW,
					groupBy: { field: 'stage', direction: 'desc' },
				} }
			/>
		);

		expect(
			screen
				.getAllByRole( 'heading' )
				.map( ( heading ) => heading.textContent )
		).toEqual( [ 'Proposal', 'Discovery', 'Lead' ] );
	} );

	it( 'uses columnField when the view is not grouped, and the grouping when it is', () => {
		const { rerender } = render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ { ...VIEW, groupBy: undefined } }
				columnField="stage"
			/>
		);

		expect(
			screen.getByRole( 'region', { name: 'Discovery' } )
		).toBeInTheDocument();

		rerender(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ {
					...VIEW,
					groupBy: { field: 'waiting', direction: 'asc' },
				} }
				columnField="stage"
			/>
		);

		expect(
			screen
				.getAllByRole( 'heading' )
				.map( ( heading ) => heading.textContent )
		).toEqual( [ 'Waiting on us', 'Waiting on client' ] );
	} );

	it( 'makes a column of each value a field with no elements has', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ { ...VIEW, groupBy: undefined } }
				columnField="owner.name"
			/>
		);

		expect(
			screen
				.getAllByRole( 'heading' )
				.map( ( heading ) => heading.textContent )
		).toEqual( [ 'Sam', 'Ari' ] );
	} );

	it( 'draws nothing without a field to make columns of', () => {
		const { container } = render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ { ...VIEW, groupBy: undefined } }
			/>
		);

		expect( container ).toBeEmptyDOMElement();
	} );

	it( 'puts the title, media and description on each card, then the view fields with their labels', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ VIEW }
			/>
		);

		const kestrel = card( 'Kestrel' );

		expect(
			kestrel.querySelector( '.lp-admin__board-card-media img' )
		).toHaveAttribute( 'src', '/logo.png' );
		expect(
			kestrel.querySelector( '.lp-admin__board-card-meta' )
		).toHaveTextContent( 'Bangor' );
		expect(
			[
				...kestrel.querySelectorAll( '.lp-admin__board-card-field' ),
			].map( ( field ) => field.textContent )
		).toEqual( [ 'Owner Sam', 'Waiting on Waiting on us', 'Days 2d' ] );
	} );

	it( 'leaves the column field off the cards, and any field with no value', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ VIEW }
			/>
		);

		const copperline = card( 'Copperline' );

		expect(
			copperline.querySelector( '.lp-admin__board-card-meta' )
		).toBeNull();
		expect(
			[
				...copperline.querySelectorAll(
					'.lp-admin__board-card-field-label'
				),
			].map( ( label ) => label.textContent )
		).toEqual( [ 'Waiting on', 'Days' ] );
	} );

	it( 'hides the title, media and description the view hides', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ {
					...VIEW,
					showMedia: false,
					showDescription: false,
				} }
			/>
		);

		const kestrel = card( 'Kestrel' );

		expect(
			kestrel.querySelector( '.lp-admin__board-card-media' )
		).toBeNull();
		expect( screen.queryByText( 'Bangor' ) ).not.toBeInTheDocument();
	} );

	it( 'shows badge fields in the badge row, without their labels', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ VIEW }
				badgeFields={ [ 'waiting' ] }
			/>
		);

		const kestrel = card( 'Kestrel' );

		expect(
			kestrel.querySelector( '.lp-admin__board-card-badges' )
		).toHaveTextContent( 'Waiting on us' );
		expect(
			[
				...kestrel.querySelectorAll(
					'.lp-admin__board-card-field-label'
				),
			].map( ( label ) => label.textContent )
		).toEqual( [ 'Owner', 'Days' ] );
		expect(
			card( 'Harbor and Pine' ).querySelector(
				'.lp-admin__board-card-badges'
			)
		).toBeNull();
	} );

	it( 'gives a render the item and the field, with a getValue', () => {
		const renderOwner = vi.fn( ( { item, field } ) =>
			field.getValue( { item } ).toUpperCase()
		);

		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS.map( ( field ) =>
					'owner.name' === field.id
						? { ...field, render: renderOwner }
						: field
				) }
				view={ VIEW }
			/>
		);

		expect( screen.getByText( 'SAM' ) ).toBeInTheDocument();
		expect( renderOwner.mock.calls[ 0 ][ 0 ] ).toEqual(
			expect.objectContaining( {
				item: COMPANIES[ 0 ],
				field: expect.objectContaining( { id: 'owner.name' } ),
			} )
		);
	} );

	it( 'makes each card a link through the link component, which gets a ref', () => {
		const ExternalLink = forwardRef( ( { children, ...props }, ref ) => (
			<a ref={ ref } { ...props } target="_blank" rel="noreferrer">
				{ children }
			</a>
		) );

		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ VIEW }
				getItemHref={ ( item ) => `https://example.com/${ item.id }` }
				linkComponent={ ExternalLink }
			/>
		);

		const link = screen.getByRole( 'link', { name: /Harbor and Pine/ } );

		expect( link ).toHaveAttribute( 'href', 'https://example.com/2' );
		expect( link ).toHaveAttribute( 'target', '_blank' );
	} );

	it( 'makes each card a button when clicking it does something', async () => {
		const onClickItem = vi.fn();

		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ VIEW }
				onClickItem={ onClickItem }
			/>
		);

		await userEvent.click(
			screen.getByRole( 'button', { name: /Copperline/ } )
		);

		expect( onClickItem ).toHaveBeenCalledWith( COMPANIES[ 2 ] );
	} );

	it( 'gives drops the column as the field value, not its key', () => {
		const numbered = [
			{ id: 'name', label: 'Name' },
			{
				id: 'step',
				label: 'Step',
				elements: [
					{ value: 1, label: 'One' },
					{ value: 2, label: 'Two' },
				],
			},
		];
		const dropFor = vi.fn( () => ( { label: 'Move' } ) );
		const onDrop = vi.fn();

		render(
			<DataViewsBoard
				data={ [ { id: 1, name: 'First', step: 1 } ] }
				fields={ numbered }
				view={ {
					type: 'table',
					titleField: 'name',
					groupBy: { field: 'step', direction: 'asc' },
				} }
				dropFor={ dropFor }
				onDrop={ onDrop }
			/>
		);

		const props = Board.mock.lastCall[ 0 ];
		const item = { id: 1, name: 'First', step: 1 };

		expect( props.columns.map( ( one ) => one.key ) ).toEqual( [
			'1',
			'2',
		] );
		expect( props.getItemColumn( item ) ).toBe( '1' );
		expect( props.dropFor( item, '2' ) ).toEqual( { label: 'Move' } );
		expect( dropFor ).toHaveBeenCalledWith( item, 2 );

		props.onDrop( item, '2', { label: 'Move' } );

		expect( onDrop ).toHaveBeenCalledWith( item, 2, { label: 'Move' } );
	} );

	it( 'is read only without a drop handler, and previews long columns', () => {
		render(
			<DataViewsBoard
				data={ COMPANIES }
				fields={ FIELDS }
				view={ VIEW }
				preview={ 1 }
			/>
		);

		const props = Board.mock.lastCall[ 0 ];

		expect( props.dropFor ).toBeUndefined();
		expect( props.onDrop ).toBeUndefined();
		expect(
			column( 'Lead' ).getByRole( 'button', { name: 'Show all 2' } )
		).toBeInTheDocument();
	} );
} );

describe( 'DataViewsBoardToggle', () => {
	it( 'says which layout shows, and asks for the other', async () => {
		const onChange = vi.fn();

		render( <DataViewsBoardToggle value="table" onChange={ onChange } /> );

		const group = screen.getByRole( 'group', { name: 'Layout' } );
		const table = within( group ).getByRole( 'button', { name: 'Table' } );
		const board = within( group ).getByRole( 'button', { name: 'Board' } );

		expect( table ).toHaveAttribute( 'aria-pressed', 'true' );
		expect( board ).toHaveAttribute( 'aria-pressed', 'false' );

		await userEvent.click( table );
		expect( onChange ).not.toHaveBeenCalled();

		await userEvent.click( board );
		expect( onChange ).toHaveBeenCalledWith( 'board' );
	} );
} );
