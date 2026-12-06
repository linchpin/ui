/**
 * External dependencies
 */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * Internal dependencies
 */
import {
	LinchpinAdminFrame,
	LinchpinAdminLayout,
	LinchpinAdminNav,
} from '../src';

const PLUGIN = { name: 'Mantle', slug: 'mantle', version: '2.21.1' };

const ITEMS = [
	{ name: 'dashboard', label: 'Dashboard', href: '?view=dashboard' },
	{ name: 'security', label: 'Security', href: '?view=security' },
	{ name: 'tools', label: 'Tools', href: '?view=tools', disabled: true },
];

/**
 * @param {Object}  props          Props.
 * @param {Element} props.children The screen under test.
 * @return {Element} A mounted frame.
 */
function Frame( { children } ) {
	return (
		<LinchpinAdminFrame plugin={ PLUGIN }>{ children }</LinchpinAdminFrame>
	);
}

describe( 'LinchpinAdminNav', () => {
	it( 'renders links, so a section can be middle-clicked or copied', () => {
		render(
			<Frame>
				<LinchpinAdminNav items={ ITEMS } current="dashboard" />
			</Frame>
		);

		expect(
			screen.getByRole( 'link', { name: 'Security' } )
		).toHaveAttribute( 'href', '?view=security' );
		// The items are links. The one button is the narrow-screen toggle,
		// which sits outside the list.
		expect(
			within( screen.getByRole( 'list' ) ).queryAllByRole( 'button' )
		).toHaveLength( 0 );
	} );

	it( 'marks the current section with aria-current, which drives the styling', () => {
		render(
			<Frame>
				<LinchpinAdminNav items={ ITEMS } current="security" />
			</Frame>
		);

		expect(
			screen.getByRole( 'link', { name: 'Security' } )
		).toHaveAttribute( 'aria-current', 'page' );
		expect(
			screen.getByRole( 'link', { name: 'Dashboard' } )
		).not.toHaveAttribute( 'aria-current' );
	} );

	it( 'matches the current section by href when no name is given', () => {
		render(
			<Frame>
				<LinchpinAdminNav items={ ITEMS } currentHref="?view=tools" />
			</Frame>
		);

		expect( screen.getByRole( 'link', { name: 'Tools' } ) ).toHaveAttribute(
			'aria-current',
			'page'
		);
	} );

	it( 'names the landmark after the plugin unless told otherwise', () => {
		const { rerender } = render(
			<Frame>
				<LinchpinAdminNav items={ ITEMS } />
			</Frame>
		);
		expect(
			screen.getByRole( 'navigation', { name: 'Mantle' } )
		).toBeInTheDocument();

		rerender(
			<Frame>
				<LinchpinAdminNav items={ ITEMS } ariaLabel="Modules" />
			</Frame>
		);
		expect(
			screen.getByRole( 'navigation', { name: 'Modules' } )
		).toBeInTheDocument();
	} );

	it( 'routes in-app on a plain click', async () => {
		const onNavigate = vi.fn();
		const user = userEvent.setup();

		render(
			<Frame>
				<LinchpinAdminNav
					items={ ITEMS }
					current="dashboard"
					onNavigate={ onNavigate }
				/>
			</Frame>
		);

		await user.click( screen.getByRole( 'link', { name: 'Security' } ) );

		expect( onNavigate ).toHaveBeenCalledWith(
			'security',
			expect.anything()
		);
	} );

	it( 'leaves a modified click to the browser, so the href stays honest', async () => {
		const onNavigate = vi.fn();
		const user = userEvent.setup();

		// Hash hrefs: a modified click is *meant* to reach the browser, and
		// jsdom logs "Not implemented: navigation" for anything else — noise
		// that would make the test read as a failure rather than a pass.
		render(
			<Frame>
				<LinchpinAdminNav
					items={ [
						{
							name: 'dashboard',
							label: 'Dashboard',
							href: '#dashboard',
						},
						{
							name: 'security',
							label: 'Security',
							href: '#security',
						},
					] }
					current="dashboard"
					onNavigate={ onNavigate }
				/>
			</Frame>
		);

		await user.keyboard( '{Meta>}' );
		await user.click( screen.getByRole( 'link', { name: 'Security' } ) );
		await user.keyboard( '{/Meta}' );

		expect( onNavigate ).not.toHaveBeenCalled();
	} );

	it( 'does not navigate from a disabled item', async () => {
		const onNavigate = vi.fn();
		const user = userEvent.setup();

		render(
			<Frame>
				<LinchpinAdminNav items={ ITEMS } onNavigate={ onNavigate } />
			</Frame>
		);

		const tools = screen.getByRole( 'link', { name: 'Tools' } );
		expect( tools ).toHaveAttribute( 'aria-disabled', 'true' );

		await user.click( tools, { pointerEventsCheck: 0 } );
		expect( onNavigate ).not.toHaveBeenCalled();
	} );

	it( 'renders the header and footer slots', () => {
		render(
			<Frame>
				<LinchpinAdminNav
					items={ ITEMS }
					header={ <p>Hi Aaron!</p> }
					footer={ <p>Need help?</p> }
				/>
			</Frame>
		);

		expect( screen.getByText( 'Hi Aaron!' ) ).toBeInTheDocument();
		expect( screen.getByText( 'Need help?' ) ).toBeInTheDocument();
	} );

	it( 'takes a router link component in place of the anchor', () => {
		const RouterLink = ( { href, children, ...rest } ) => (
			<a href={ href } data-router="yes" { ...rest }>
				{ children }
			</a>
		);

		render(
			<Frame>
				<LinchpinAdminNav
					items={ ITEMS }
					linkComponent={ RouterLink }
				/>
			</Frame>
		);

		expect(
			screen.getByRole( 'link', { name: 'Dashboard' } )
		).toHaveAttribute( 'data-router', 'yes' );
	} );

	it( 'accepts an icon as an element or as a component', () => {
		const items = [
			{
				name: 'a',
				label: 'Element',
				href: '#a',
				icon: <svg data-testid="as-element" />,
			},
			{
				name: 'b',
				label: 'Component',
				href: '#b',
				icon: () => <svg data-testid="as-component" />,
			},
		];

		render(
			<Frame>
				<LinchpinAdminNav items={ items } />
			</Frame>
		);

		expect( screen.getByTestId( 'as-element' ) ).toBeInTheDocument();
		expect( screen.getByTestId( 'as-component' ) ).toBeInTheDocument();
	} );

	it( 'sizes an icon that arrives without a size of its own', () => {
		// What `@wordpress/icons` exports: a bare `<svg viewBox>`. Rendered
		// as-is in a flex row it resolves to no width, so the menu drew seven
		// icons nobody could see.
		render(
			<Frame>
				<LinchpinAdminNav
					items={ [
						{
							name: 'a',
							label: 'Dashboard',
							href: '#a',
							icon: (
								<svg
									data-testid="sizeless"
									viewBox="0 0 24 24"
								/>
							),
						},
					] }
				/>
			</Frame>
		);

		const icon = screen.getByTestId( 'sizeless' );

		expect( icon ).toHaveAttribute( 'width', '24' );
		expect( icon ).toHaveAttribute( 'height', '24' );
	} );
} );

describe( 'LinchpinAdminLayout with a nav', () => {
	it( 'lays out three columns when a screen has all three', () => {
		const { container } = render(
			<Frame>
				<LinchpinAdminLayout
					nav={ <LinchpinAdminNav items={ ITEMS } /> }
					sidebar={ <p>help</p> }
					label="About Mantle"
				>
					main
				</LinchpinAdminLayout>
			</Frame>
		);

		const body = container.querySelector( '.lp-admin__body' );
		expect( body ).toHaveClass( 'has-nav', 'has-sidebar' );
		expect( body ).not.toHaveClass( 'is-full-width' );
	} );

	it( 'is full width only when it has neither column', () => {
		const { container } = render(
			<Frame>
				<LinchpinAdminLayout>main</LinchpinAdminLayout>
			</Frame>
		);

		expect( container.querySelector( '.lp-admin__body' ) ).toHaveClass(
			'is-full-width'
		);
	} );
} );

describe( 'LinchpinAdminNav on a narrow screen', () => {
	it( 'folds behind one control naming the open screen', async () => {
		const { container } = render(
			<Frame>
				<LinchpinAdminNav items={ ITEMS } current="security" />
			</Frame>
		);

		const toggle = screen.getByRole( 'button', { name: 'Menu: Security' } );
		const nav = container.querySelector( '.lp-admin__nav' );

		expect( toggle ).toHaveAttribute( 'aria-expanded', 'false' );
		expect( nav ).not.toHaveClass( 'is-open' );

		await userEvent.click( toggle );

		expect( toggle ).toHaveAttribute( 'aria-expanded', 'true' );
		expect( nav ).toHaveClass( 'is-open' );
		expect(
			document.getElementById( toggle.getAttribute( 'aria-controls' ) )
		).toHaveClass( 'lp-admin__nav-list' );
	} );

	it( 'folds again on Escape and after choosing a screen', async () => {
		const onNavigate = vi.fn();
		const { container } = render(
			<Frame>
				<LinchpinAdminNav
					items={ ITEMS }
					current="dashboard"
					onNavigate={ onNavigate }
				/>
			</Frame>
		);

		const toggle = screen.getByRole( 'button', {
			name: 'Menu: Dashboard',
		} );
		const nav = container.querySelector( '.lp-admin__nav' );

		await userEvent.click( toggle );
		await userEvent.keyboard( '{Escape}' );

		expect( nav ).not.toHaveClass( 'is-open' );
		expect( toggle ).toHaveFocus();

		await userEvent.click( toggle );
		await userEvent.click(
			screen.getByRole( 'link', { name: 'Security' } )
		);

		expect( onNavigate ).toHaveBeenCalledWith(
			'security',
			expect.anything()
		);
		expect( nav ).not.toHaveClass( 'is-open' );
	} );

	describe( 'with groups', () => {
		const GROUPS = [
			{
				name: 'portal',
				label: 'Client portal',
				items: [
					{ name: 'general', label: 'General', href: '?s=general' },
					{
						name: 'welcome',
						label: 'Client welcome',
						href: '?s=welcome',
					},
				],
			},
			{
				name: 'pricing',
				label: 'Pricing',
				items: [
					{
						name: 'services',
						label: 'Services & rates',
						href: '?s=services',
					},
				],
			},
		];

		it( 'renders each group as a list named by its heading', () => {
			render(
				<Frame>
					<LinchpinAdminNav groups={ GROUPS } current="general" />
				</Frame>
			);

			const pricing = screen.getByRole( 'list', { name: 'Pricing' } );

			expect(
				within( pricing ).getByRole( 'link', {
					name: 'Services & rates',
				} )
			).toHaveAttribute( 'href', '?s=services' );
			expect(
				within(
					screen.getByRole( 'list', { name: 'Client portal' } )
				).getAllByRole( 'link' )
			).toHaveLength( 2 );
		} );

		it( 'keeps the headings out of the page outline', () => {
			render(
				<Frame>
					<LinchpinAdminNav groups={ GROUPS } current="general" />
				</Frame>
			);

			expect(
				screen.queryByRole( 'heading', { name: 'Pricing' } )
			).toBeNull();
		} );

		it( 'finds the current section in any group', () => {
			render(
				<Frame>
					<LinchpinAdminNav groups={ GROUPS } current="services" />
				</Frame>
			);

			expect(
				screen.getByRole( 'link', { name: 'Services & rates' } )
			).toHaveAttribute( 'aria-current', 'page' );
			expect(
				screen.getByRole( 'button', { name: 'Menu: Services & rates' } )
			).toBeInTheDocument();
		} );

		it( 'routes in-app from a grouped row', async () => {
			const onNavigate = vi.fn();

			render(
				<Frame>
					<LinchpinAdminNav
						groups={ GROUPS }
						current="general"
						onNavigate={ onNavigate }
					/>
				</Frame>
			);

			await userEvent.click(
				screen.getByRole( 'link', { name: 'Client welcome' } )
			);

			expect( onNavigate ).toHaveBeenCalledWith(
				'welcome',
				expect.anything()
			);
		} );

		it( 'folds every group behind the toggle, which controls them', () => {
			const { container } = render(
				<Frame>
					<LinchpinAdminNav groups={ GROUPS } current="general" />
				</Frame>
			);

			const groups = container.querySelector( '.lp-admin__nav-groups' );

			expect(
				screen.getByRole( 'button', { name: 'Menu: General' } )
			).toHaveAttribute( 'aria-controls', groups.id );
		} );
	} );
} );
