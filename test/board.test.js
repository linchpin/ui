/**
 * External dependencies
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * Internal dependencies
 */
import { Board, BoardCard } from '../src';

const COLUMNS = [
	{ key: 'lead', label: 'Lead' },
	{ key: 'discovery', label: 'Discovery', description: 'Shared with them' },
	{ key: 'proposal', label: 'Proposal' },
];

const COMPANIES = [
	{ id: 1, name: 'Kestrel', stage: 'lead' },
	{ id: 2, name: 'Harbor and Pine', stage: 'discovery' },
	{ id: 3, name: 'Copperline', stage: 'lead' },
	{ id: 4, name: 'Gone', stage: 'archived' },
];

const column = ( name ) => within( screen.getByRole( 'region', { name } ) );

describe( 'Board', () => {
	it( 'puts each item in its column, in the order given, with a count', () => {
		render(
			<Board
				label="Companies by stage"
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => company.name }
			/>
		);

		expect(
			screen.getByRole( 'group', { name: 'Companies by stage' } )
		).toBeInTheDocument();
		expect(
			column( 'Lead' )
				.getAllByRole( 'listitem' )
				.map( ( item ) => item.textContent )
		).toEqual( [ 'Kestrel', 'Copperline' ] );
		expect( column( 'Lead' ).getByText( '2' ) ).toBeInTheDocument();
		expect(
			column( 'Discovery' ).getByText( 'Harbor and Pine' )
		).toBeInTheDocument();
		expect(
			column( 'Discovery' ).getByText( 'Shared with them' )
		).toBeInTheDocument();
	} );

	it( 'leaves off an item whose column is not on the board', () => {
		render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => company.name }
			/>
		);

		expect( screen.queryByText( 'Gone' ) ).not.toBeInTheDocument();
	} );

	it( 'says so in a column with nothing in it', () => {
		render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => company.name }
				emptyLabel="No companies"
			/>
		);

		expect(
			column( 'Proposal' ).getByText( 'No companies' )
		).toBeInTheDocument();
		expect(
			column( 'Proposal' ).queryByRole( 'list' )
		).not.toBeInTheDocument();
	} );

	it( 'makes each card a link when it leads somewhere', () => {
		render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				getItemHref={ ( company ) =>
					`/wp-admin/admin.php?page=lp-onboarding&company=${ company.id }`
				}
				renderItem={ ( company ) => company.name }
			/>
		);

		expect(
			screen.getByRole( 'link', { name: 'Harbor and Pine' } )
		).toHaveAttribute(
			'href',
			'/wp-admin/admin.php?page=lp-onboarding&company=2'
		);
	} );

	it( 'makes each card a button when it does something', async () => {
		const onClickItem = vi.fn();

		render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				onClickItem={ onClickItem }
				renderItem={ ( company ) => company.name }
			/>
		);

		await userEvent.click(
			screen.getByRole( 'button', { name: 'Copperline' } )
		);

		expect( onClickItem ).toHaveBeenCalledWith( COMPANIES[ 2 ] );
	} );

	it( 'is neither when a card only shows', () => {
		render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => company.name }
			/>
		);

		expect( screen.queryByRole( 'link' ) ).not.toBeInTheDocument();
		expect( screen.queryByRole( 'button' ) ).not.toBeInTheDocument();
	} );

	it( 'shows a preview of a long column, and the rest on request', async () => {
		render(
			<Board
				columns={ [ { key: 'lead', label: 'Lead', preview: 1 } ] }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => company.name }
			/>
		);

		expect( screen.getByText( 'Kestrel' ) ).toBeInTheDocument();
		expect( screen.queryByText( 'Copperline' ) ).not.toBeInTheDocument();

		await userEvent.click(
			screen.getByRole( 'button', { name: 'Show all 2' } )
		);

		expect( screen.getByText( 'Copperline' ) ).toBeInTheDocument();
		expect(
			screen.getByRole( 'button', { name: 'Show the first 1' } )
		).toHaveAttribute( 'aria-expanded', 'true' );
	} );

	it( 'shows placeholders, and no counts, while it loads', () => {
		render(
			<Board
				columns={ COLUMNS }
				items={ [] }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => company.name }
				isLoading
			/>
		);

		expect( column( 'Lead' ).getByRole( 'list' ) ).toHaveAttribute(
			'aria-busy',
			'true'
		);
		expect( column( 'Lead' ).queryByText( '0' ) ).not.toBeInTheDocument();
		expect( screen.queryByText( 'Nothing here' ) ).not.toBeInTheDocument();
	} );

	it( 'gives its column headings the level asked for', () => {
		render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => company.name }
				headingLevel={ 3 }
			/>
		);

		expect(
			screen.getByRole( 'heading', { level: 3, name: 'Lead' } )
		).toBeInTheDocument();
	} );
} );

describe( 'Board, dragging', () => {
	const linked = ( company ) => (
		<BoardCard
			title={ <a href={ `#${ company.id }` }>{ company.name }</a> }
			media={ <img src="/logo.png" alt="" /> }
		/>
	);

	it( 'lets a card be picked up when the board takes drops', () => {
		const { container } = render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ linked }
				dropFor={ () => ( { label: 'Move it' } ) }
				onDrop={ vi.fn() }
			/>
		);

		const cards = container.querySelectorAll( '.lp-admin__board-card' );

		expect( cards.length ).toBe( 3 );
		cards.forEach( ( card ) => {
			expect( card ).toHaveAttribute( 'draggable', 'true' );
			expect( card ).toHaveClass( 'is-draggable' );
		} );
	} );

	it( 'keeps the links and images inside a card from starting a drag of their own', () => {
		const { container } = render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ linked }
				dropFor={ () => ( { label: 'Move it' } ) }
				onDrop={ vi.fn() }
			/>
		);

		container
			.querySelectorAll(
				'.lp-admin__board-card a, .lp-admin__board-card img'
			)
			.forEach( ( inner ) =>
				expect( inner ).toHaveAttribute( 'draggable', 'false' )
			);
	} );

	it( 'is read only without a drop handler', () => {
		const { container } = render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ linked }
				dropFor={ () => ( { label: 'Move it' } ) }
			/>
		);

		container
			.querySelectorAll( '.lp-admin__board-card' )
			.forEach( ( card ) => {
				expect( card ).not.toHaveAttribute( 'draggable' );
				expect( card ).not.toHaveClass( 'is-draggable' );
			} );
		expect(
			container.querySelector( '.lp-admin__board-card a' )
		).not.toHaveAttribute( 'draggable' );
	} );
} );

describe( 'BoardCard', () => {
	it( 'puts a logo beside the title, hidden from assistive technology', () => {
		const { container } = render(
			<BoardCard
				title="Harbor and Pine"
				media={ <img src="/logo.png" alt="" /> }
				meta="Portland, Maine"
			/>
		);

		const media = container.querySelector( '.lp-admin__board-card-media' );

		expect( media ).toHaveAttribute( 'aria-hidden', 'true' );
		expect( media.querySelector( 'img' ) ).toHaveAttribute(
			'src',
			'/logo.png'
		);
		expect(
			container.querySelector( '.lp-admin__board-card-heading' )
		).toHaveTextContent( 'Harbor and PinePortland, Maine' );
	} );

	it( 'takes a link for its title, beside a link in its footer', () => {
		render(
			<Board
				columns={ COLUMNS }
				items={ COMPANIES.slice( 1, 2 ) }
				getItemColumn={ ( company ) => company.stage }
				renderItem={ ( company ) => (
					<BoardCard
						title={ <a href="#company">{ company.name }</a> }
						footer={ <a href="#next">Send a proposal</a> }
					/>
				) }
			/>
		);

		expect(
			screen.getByRole( 'link', { name: 'Harbor and Pine' } )
		).toHaveAttribute( 'href', '#company' );
		expect(
			screen.getByRole( 'link', { name: 'Send a proposal' } )
		).toHaveAttribute( 'href', '#next' );
	} );

	it( 'draws only the parts it is given', () => {
		const { container } = render(
			<BoardCard
				title="Harbor and Pine"
				meta="Discovery shared 3 days ago"
				footer="Next: send the proposal"
			/>
		);

		expect( screen.getByText( 'Harbor and Pine' ) ).toBeInTheDocument();
		expect(
			screen.getByText( 'Discovery shared 3 days ago' )
		).toBeInTheDocument();
		expect(
			screen.getByText( 'Next: send the proposal' )
		).toBeInTheDocument();
		expect(
			container.querySelector( '.lp-admin__board-card-badges' )
		).toBeNull();
	} );
} );
