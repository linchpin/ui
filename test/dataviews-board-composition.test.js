/**
 * External dependencies
 */
import { describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * WordPress dependencies
 */
import { DataViews, filterSortAndPaginate } from '@wordpress/dataviews';
import { useMemo, useState } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { DataViewsBoard, DataViewsBoardToggle } from '../src';

/*
 * DataViews' free composition, as a screen would write it: `<DataViews>` holds
 * the view, and the board takes the place of `<DataViews.Layout />` when the
 * switch says so. Only this test and the story import @wordpress/dataviews.
 */

const FIELDS = [
	{ id: 'name', label: 'Task', enableGlobalSearch: true },
	{
		id: 'column',
		label: 'Status',
		elements: [
			{ value: 'todo', label: 'To do' },
			{ value: 'doing', label: 'In progress' },
			{ value: 'done', label: 'Done' },
		],
		filterBy: { operators: [ 'isAny' ] },
	},
];

const TASKS = [
	{ id: 'a1', name: 'Write the brief', column: 'todo' },
	{ id: 'b2', name: 'Draft the sitemap', column: 'doing' },
	{ id: 'c3', name: 'Ship the brief', column: 'done' },
];

// ResizeObserver and IntersectionObserver, which jsdom lacks and DataViews uses.
class Observer {
	observe() {}
	unobserve() {}
	disconnect() {}
}
globalThis.ResizeObserver ??= Observer;
globalThis.IntersectionObserver ??= Observer;

/**
 * A screen with a table and a board over the same rows.
 *
 * @return {Element} The screen.
 */
function Screen() {
	const [ layout, setLayout ] = useState( 'table' );
	const [ view, setView ] = useState( {
		type: 'table',
		search: '',
		page: 1,
		perPage: 20,
		filters: [],
		titleField: 'name',
		fields: [ 'column' ],
	} );
	const { data, paginationInfo } = useMemo(
		() => filterSortAndPaginate( TASKS, view, FIELDS ),
		[ view ]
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
			<DataViews.Search label="Search tasks" />
			<DataViewsBoardToggle value={ layout } onChange={ setLayout } />
			{ 'board' === layout ? (
				<DataViewsBoard
					data={ data }
					fields={ FIELDS }
					view={ view }
					columnField="column"
				/>
			) : (
				<DataViews.Layout />
			) }
		</DataViews>
	);
}

describe( 'DataViewsBoard inside DataViews', () => {
	it( 'shows the rows the search leaves, as a table or a board', async () => {
		render( <Screen /> );

		expect( screen.getByRole( 'table' ) ).toBeInTheDocument();

		await userEvent.type(
			screen.getByRole( 'searchbox', { name: 'Search tasks' } ),
			'brief'
		);

		// The search waits for typing to stop before it changes the view.
		await waitFor( () =>
			expect(
				screen.queryByText( 'Draft the sitemap' )
			).not.toBeInTheDocument()
		);
		expect( screen.getByText( 'Write the brief' ) ).toBeInTheDocument();

		await userEvent.click(
			screen.getByRole( 'button', { name: 'Board' } )
		);

		expect( screen.queryByRole( 'table' ) ).not.toBeInTheDocument();
		expect(
			screen.getByRole( 'region', { name: 'To do' } )
		).toHaveTextContent( 'Write the brief' );
		expect(
			screen.getByRole( 'region', { name: 'Done' } )
		).toHaveTextContent( 'Ship the brief' );
		expect(
			screen.getByRole( 'region', { name: 'In progress' } )
		).toHaveTextContent( 'Nothing here' );
		expect(
			screen.getByRole( 'searchbox', { name: 'Search tasks' } )
		).toHaveValue( 'brief' );
	} );
} );
