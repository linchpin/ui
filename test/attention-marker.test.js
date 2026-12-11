/**
 * External dependencies
 */
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * Internal dependencies
 */
import {
	AdminRouter,
	AttentionMarker,
	ATTENTION_TONES,
	attentionRank,
	attentionTone,
} from '../src';

const ITEMS = [
	{
		key: 'billing',
		label: '1 active package has no billing contact',
		tone: 'caution',
		action: 'Set a billing contact',
		href: '?page=clients&company_id=3&tab=packages',
	},
	{
		key: 'owner',
		label: 'No account owner yet',
		tone: 'error',
		action: 'Make someone the account owner',
		href: '?page=clients&company_id=3&tab=people',
	},
];

/**
 * Open the marker's card by pressing it.
 *
 * @return {Promise<HTMLElement>} The card.
 */
async function openCard() {
	await userEvent.click(
		document.querySelector( 'button.lp-admin__attention' )
	);

	return screen.findByRole( 'dialog' );
}

describe( 'AttentionMarker', () => {
	it( 'renders nothing when nothing needs attention', () => {
		const empty = render( <AttentionMarker items={ [] } /> );

		expect( empty.container ).toBeEmptyDOMElement();

		const missing = render( <AttentionMarker /> );

		expect( missing.container ).toBeEmptyDOMElement();
	} );

	it( 'takes the tone of its worst item and shows how many there are', () => {
		const { container } = render( <AttentionMarker items={ ITEMS } /> );
		const marker = container.querySelector( 'button.lp-admin__attention' );

		expect( marker ).toHaveClass( 'is-error', 'has-count' );
		expect(
			marker.querySelector( '.lp-admin__attention-count' )
		).toHaveTextContent( '2' );
	} );

	it( 'shows no count for a single item', () => {
		const { container } = render(
			<AttentionMarker items={ ITEMS.slice( 0, 1 ) } />
		);

		expect( container.querySelector( '.lp-admin__attention' ) ).toHaveClass(
			'is-caution'
		);
		expect(
			container.querySelector( '.lp-admin__attention-count' )
		).toBeNull();
	} );

	it( 'names every item, worst first, for screen readers', () => {
		render( <AttentionMarker items={ ITEMS } /> );

		expect(
			screen.getByRole( 'button', {
				name: '2 things need attention. No account owner yet. 1 active package has no billing contact.',
			} )
		).toBeInTheDocument();
	} );

	it( 'says the count in words for a header, without the bubble', () => {
		const { container } = render(
			<AttentionMarker items={ ITEMS } showSummary />
		);
		const marker = container.querySelector( '.lp-admin__attention' );

		expect( marker ).toHaveClass( 'has-summary' );
		expect( marker ).not.toHaveClass( 'has-count' );
		expect(
			marker.querySelector( '.lp-admin__attention-summary' )
		).toHaveTextContent( '2 things need attention' );
		expect(
			screen.getByRole( 'button', {
				name: '2 things need attention No account owner yet. 1 active package has no billing contact.',
			} )
		).toBeInTheDocument();
	} );

	it( 'opens a card listing each item worst first, with the step that fixes it', async () => {
		render(
			<AdminRouter>
				<AttentionMarker items={ ITEMS } label="Needs attention" />
			</AdminRouter>
		);

		const card = await openCard();
		const items = within( card ).getAllByRole( 'listitem' );

		expect(
			within( card ).getByText( 'Needs attention' )
		).toBeInTheDocument();
		expect( items.map( ( item ) => item.className ) ).toEqual( [
			'lp-admin__attention-item is-error',
			'lp-admin__attention-item is-caution',
		] );
		expect(
			within( items[ 0 ] ).getByRole( 'link', {
				name: 'Make someone the account owner',
			} )
		).toHaveAttribute( 'href', '?page=clients&company_id=3&tab=people' );
		expect(
			within( items[ 1 ] ).getByRole( 'link', {
				name: 'Set a billing contact',
			} )
		).toHaveAttribute( 'href', '?page=clients&company_id=3&tab=packages' );
	} );

	it( 'describes an item with nowhere to go, and words a link with no action', async () => {
		render(
			<AdminRouter>
				<AttentionMarker
					items={ [
						{ label: 'Its proposal expired', tone: 'info' },
						{
							label: 'No billing contact',
							tone: 'caution',
							href: '?page=x',
						},
					] }
				/>
			</AdminRouter>
		);

		const card = await openCard();
		const items = within( card ).getAllByRole( 'listitem' );

		// Caution sorts before info, so the link comes first.
		expect(
			within( items[ 0 ] ).getByRole( 'link', { name: 'Fix it' } )
		).toBeInTheDocument();
		expect( within( items[ 1 ] ).queryByRole( 'link' ) ).toBeNull();
	} );

	it( 'reads an unknown or settled tone as caution', () => {
		const { container } = render(
			<AttentionMarker
				items={ [ { label: 'Something', tone: 'success' } ] }
			/>
		);

		expect( container.querySelector( '.lp-admin__attention' ) ).toHaveClass(
			'is-caution'
		);
	} );
} );

describe( 'attentionTone and attentionRank', () => {
	it( 'ranks the tones from most pressing', () => {
		expect( ATTENTION_TONES ).toEqual( [
			'error',
			'warning',
			'caution',
			'info',
		] );
	} );

	it( 'finds the worst tone, accepting the badge aliases', () => {
		expect( attentionTone( [] ) ).toBe( '' );
		expect( attentionTone( undefined ) ).toBe( '' );
		expect( attentionTone( ITEMS ) ).toBe( 'error' );
		expect( attentionTone( [ { tone: 'problem' } ] ) ).toBe( 'error' );
		expect( attentionTone( [ { tone: 'info' } ] ) ).toBe( 'info' );
	} );

	it( 'sorts one red item above three amber ones, and two red above one', () => {
		const amber = { tone: 'caution' };
		const red = { tone: 'error' };

		expect( attentionRank( [] ) ).toBe( 0 );
		expect( attentionRank( [ red ] ) ).toBeGreaterThan(
			attentionRank( [ amber, amber, amber ] )
		);
		expect( attentionRank( [ red, amber ] ) ).toBeGreaterThan(
			attentionRank( [ red ] )
		);
		expect( attentionRank( [ { tone: 'info' } ] ) ).toBeGreaterThan( 0 );
	} );
} );
