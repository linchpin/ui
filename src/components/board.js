/**
 * WordPress dependencies
 */
import { useId, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { Button, Skeleton } from '@wordpress/ui';

/**
 * Internal dependencies
 */
import { AdminLink } from './admin-router';

/**
 * Each column's items, in the order given. An item whose column is not on the
 * board is left off it.
 *
 * @param {Array}    columns       Columns.
 * @param {Array}    items         Items.
 * @param {Function} getItemColumn The key of an item's column.
 * @return {Map<string, Array>} Items by column key.
 */
function byColumn( columns, items, getItemColumn ) {
	const out = new Map( columns.map( ( column ) => [ column.key, [] ] ) );

	items.forEach( ( item ) => out.get( getItemColumn( item ) )?.push( item ) );

	return out;
}

/**
 * One card: a link when it leads somewhere, a button when it does something,
 * and plain content when it only shows.
 *
 * @param {Object}   props               Props.
 * @param {string}   [props.href]        Address.
 * @param {Function} [props.onClick]     Click handler.
 * @param {Function} props.linkComponent Link to render an address with.
 * @param {Element}  props.children      Content.
 * @return {Element} The card.
 */
function BoardItem( { href, onClick, linkComponent: Link, children } ) {
	if ( href ) {
		return (
			<Link href={ href } className="lp-admin__board-card">
				{ children }
			</Link>
		);
	}

	if ( onClick ) {
		return (
			<button
				type="button"
				className="lp-admin__board-card"
				onClick={ onClick }
			>
				{ children }
			</button>
		);
	}

	return <div className="lp-admin__board-card">{ children }</div>;
}

/**
 * One column: its heading and count, then its cards.
 *
 * @param {Object}   props               Props.
 * @param {Object}   props.column        `{ key, label, description, preview }`.
 * @param {Array}    props.items         The column's items.
 * @param {Function} props.getItemId     An item's key.
 * @param {Function} props.renderItem    An item's card content.
 * @param {Function} [props.getItemHref] Where an item's card leads.
 * @param {Function} [props.onClickItem] What clicking an item's card does.
 * @param {string}   props.heading       Heading element.
 * @param {string}   props.emptyLabel    What an empty column says.
 * @param {boolean}  props.isLoading     Show placeholders.
 * @param {Function} props.linkComponent Link to render an address with.
 * @return {Element} The column.
 */
function BoardColumn( {
	column,
	items,
	getItemId,
	renderItem,
	getItemHref,
	onClickItem,
	heading: Heading,
	emptyLabel,
	isLoading,
	linkComponent,
} ) {
	const [ showAll, setShowAll ] = useState( false );
	const headingId = `${ useId() }-heading`;
	const limited = column.preview > 0 && items.length > column.preview;
	const shown =
		limited && ! showAll ? items.slice( 0, column.preview ) : items;

	return (
		<section
			className="lp-admin__board-column"
			aria-labelledby={ headingId }
		>
			<header className="lp-admin__board-column-header">
				<Heading
					id={ headingId }
					className="lp-admin__board-column-title"
				>
					{ column.label }
				</Heading>
				{ ! isLoading && (
					<span className="lp-admin__board-column-count">
						{ items.length }
					</span>
				) }
			</header>
			{ column.description && (
				<p className="lp-admin__board-column-description">
					{ column.description }
				</p>
			) }

			{ isLoading && (
				<ul className="lp-admin__board-items" aria-busy="true">
					{ [ 0, 1 ].map( ( index ) => (
						<li key={ index } className="lp-admin__board-item">
							<Skeleton className="lp-admin__board-placeholder" />
						</li>
					) ) }
				</ul>
			) }

			{ ! isLoading && items.length === 0 && (
				<p className="lp-admin__board-empty">{ emptyLabel }</p>
			) }

			{ ! isLoading && items.length > 0 && (
				<ul className="lp-admin__board-items">
					{ shown.map( ( item ) => (
						<li
							key={ getItemId( item ) }
							className="lp-admin__board-item"
						>
							<BoardItem
								href={ getItemHref?.( item ) }
								onClick={
									onClickItem
										? () => onClickItem( item )
										: undefined
								}
								linkComponent={ linkComponent }
							>
								{ renderItem( item ) }
							</BoardItem>
						</li>
					) ) }
				</ul>
			) }

			{ ! isLoading && limited && (
				<Button
					variant="minimal"
					size="compact"
					className="lp-admin__board-more"
					aria-expanded={ showAll }
					onClick={ () => setShowAll( ! showAll ) }
				>
					{ showAll
						? sprintf(
								/* translators: %d: how many items a column shows when collapsed. */
								__( 'Show the first %d' ),
								column.preview
							)
						: sprintf(
								/* translators: %d: how many items the column holds. */
								__( 'Show all %d' ),
								items.length
							) }
				</Button>
			) }
		</section>
	);
}

/**
 * Items in columns, a column for each stage they can be at: companies by how
 * far along they are, tasks by where the work is.
 *
 * Read only. An item's column comes from `getItemColumn`, which reads what is
 * true about it, so a card is shown where it is and never dragged. A card is a
 * link with `getItemHref`, a button with `onClickItem`, and plain content
 * otherwise; `renderItem` draws what is inside it, usually a `<BoardCard>`.
 *
 * The columns share the width and scroll sideways when there are more than
 * fit, and stack on a phone.
 *
 * @param {Object}   props                 Props.
 * @param {Array}    props.columns         `[ { key, label, description, preview } ]`, in order. `preview` shows that many cards, with a button for the rest.
 * @param {Array}    props.items           Items.
 * @param {Function} props.getItemColumn   The key of the column an item is in.
 * @param {Function} props.renderItem      What goes inside an item's card.
 * @param {Function} [props.getItemId]     An item's key. Its `id` by default.
 * @param {Function} [props.getItemHref]   Where an item's card leads.
 * @param {Function} [props.onClickItem]   What clicking an item's card does.
 * @param {string}   [props.label]         Accessible name for the board.
 * @param {number}   [props.headingLevel]  Level of the column headings. 2 by default.
 * @param {string}   [props.emptyLabel]    What an empty column says.
 * @param {boolean}  [props.isLoading]     Show placeholders instead of items.
 * @param {Function} [props.linkComponent] Link to render an address with. `AdminLink` by default.
 * @param {string}   [props.className]     Extra class.
 * @return {Element} The board.
 */
export default function Board( {
	columns,
	items,
	getItemColumn,
	renderItem,
	getItemId = ( item ) => item.id,
	getItemHref,
	onClickItem,
	label,
	headingLevel = 2,
	emptyLabel = __( 'Nothing here' ),
	isLoading = false,
	linkComponent = AdminLink,
	className,
} ) {
	const grouped = byColumn( columns, items, getItemColumn );
	const heading = `h${ Math.min( Math.max( headingLevel, 1 ), 6 ) }`;

	return (
		<div
			className={ [ 'lp-admin__board', className ]
				.filter( Boolean )
				.join( ' ' ) }
			role="group"
			aria-label={ label }
		>
			{ columns.map( ( column ) => (
				<BoardColumn
					key={ column.key }
					column={ column }
					items={ grouped.get( column.key ) ?? [] }
					getItemId={ getItemId }
					renderItem={ renderItem }
					getItemHref={ getItemHref }
					onClickItem={ onClickItem }
					heading={ heading }
					emptyLabel={ emptyLabel }
					isLoading={ isLoading }
					linkComponent={ linkComponent }
				/>
			) ) }
		</div>
	);
}

/**
 * What goes inside a board's card: a title, a line beneath it, badges, and a
 * footer ruled off from the rest. Every part but the title is optional.
 *
 * @param {Object}  props            Props.
 * @param {string}  props.title      Title.
 * @param {string}  [props.meta]     A muted line beneath the title.
 * @param {Element} [props.badges]   Badges, usually `<StatusBadges>`.
 * @param {Element} [props.footer]   The footer.
 * @param {Element} [props.children] Anything else, between the badges and the footer.
 * @return {Element} The card's content.
 */
export function BoardCard( { title, meta, badges, footer, children } ) {
	return (
		<>
			<span className="lp-admin__board-card-title">{ title }</span>
			{ meta && (
				<span className="lp-admin__board-card-meta">{ meta }</span>
			) }
			{ badges && (
				<span className="lp-admin__board-card-badges">{ badges }</span>
			) }
			{ children }
			{ footer && (
				<span className="lp-admin__board-card-footer">{ footer }</span>
			) }
		</>
	);
}
