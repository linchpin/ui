/**
 * WordPress dependencies
 */
import { useEffect, useId, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { Button, Skeleton } from '@wordpress/ui';

/**
 * Internal dependencies
 */
import { AdminLink } from './admin-router';
import {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from '../utils/drag-and-drop';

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
 * Run every cleanup a drag registration returned.
 *
 * @param {Function[]} cleanups Cleanups.
 * @return {Function} One cleanup for them all.
 */
const combine =
	( ...cleanups ) =>
	() =>
		cleanups.forEach( ( cleanup ) => cleanup() );

/**
 * One card: a link when it leads somewhere, a button when it does something,
 * and plain content when it only shows. On a board that takes drops it can be
 * picked up, and the links and images inside it cannot, so a drag that starts
 * on the title still lifts the card.
 *
 * @param {Object}   props               Props.
 * @param {symbol}   props.board         The board the card belongs to.
 * @param {Object}   props.item          Its item.
 * @param {string}   props.column        The key of its column.
 * @param {boolean}  props.movable       Whether it can be picked up.
 * @param {string}   [props.href]        Address.
 * @param {Function} [props.onClick]     Click handler.
 * @param {Function} props.linkComponent Link to render an address with.
 * @param {Element}  props.children      Content.
 * @return {Element} The card.
 */
function BoardItem( {
	board,
	item,
	column,
	movable,
	href,
	onClick,
	linkComponent: Link,
	children,
} ) {
	const ref = useRef( null );
	const [ lifted, setLifted ] = useState( false );

	useEffect( () => {
		const element = ref.current;

		if ( ! element || ! movable ) {
			return;
		}

		return draggable( {
			element,
			getInitialData: () => ( { type: 'item', board, column, item } ),
			onDragStart: () => setLifted( true ),
			onDrop: () => setLifted( false ),
		} );
	}, [ board, column, item, movable ] );

	// A link or an image is draggable of its own accord, and a drag that starts
	// on one would carry its address, not the card. Every render, because the
	// content is the caller's.
	useEffect( () => {
		if ( movable && ref.current ) {
			ref.current
				.querySelectorAll( 'a, img' )
				.forEach( ( inner ) =>
					inner.setAttribute( 'draggable', 'false' )
				);
		}
	} );

	const className = [
		'lp-admin__board-card',
		movable ? 'is-draggable' : '',
		lifted ? 'is-dragging' : '',
	]
		.filter( Boolean )
		.join( ' ' );

	if ( href ) {
		return (
			<Link ref={ ref } href={ href } className={ className }>
				{ children }
			</Link>
		);
	}

	if ( onClick ) {
		return (
			<button
				ref={ ref }
				type="button"
				className={ className }
				onClick={ onClick }
			>
				{ children }
			</button>
		);
	}

	return (
		<div ref={ ref } className={ className }>
			{ children }
		</div>
	);
}

/**
 * One column: its heading and count, then its cards. On a board that takes
 * drops, it says while a card is held over it what dropping it would do, and
 * dims when it would take nothing.
 *
 * @param {Object}   props               Props.
 * @param {symbol}   props.board         The board.
 * @param {Object}   props.column        `{ key, label, description, preview }`.
 * @param {Array}    props.items         The column's items.
 * @param {Object}   props.lifted        The card in the air, `{ item, column }`, or null.
 * @param {Object}   props.dropRef       A ref holding `dropFor`.
 * @param {boolean}  props.movable       Whether cards can be picked up.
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
	board,
	column,
	items,
	lifted,
	dropRef,
	movable,
	getItemId,
	renderItem,
	getItemHref,
	onClickItem,
	heading: Heading,
	emptyLabel,
	isLoading,
	linkComponent,
} ) {
	const ref = useRef( null );
	const [ showAll, setShowAll ] = useState( false );
	const [ over, setOver ] = useState( false );
	const headingId = `${ useId() }-heading`;
	const limited = column.preview > 0 && items.length > column.preview;
	const shown =
		limited && ! showAll ? items.slice( 0, column.preview ) : items;

	useEffect( () => {
		const element = ref.current;

		if ( ! element || ! movable ) {
			return;
		}

		return dropTargetForElements( {
			element,
			canDrop: ( { source } ) =>
				source.data.board === board &&
				source.data.column !== column.key &&
				!! dropRef.current?.( source.data.item, column.key ),
			getData: () => ( { type: 'column', column: column.key } ),
			onDragEnter: () => setOver( true ),
			onDragLeave: () => setOver( false ),
			onDrop: () => setOver( false ),
		} );
	}, [ board, column.key, dropRef, movable ] );

	const away = !! lifted && lifted.column !== column.key;
	const drop = away ? dropRef.current?.( lifted.item, column.key ) : null;

	return (
		<section
			ref={ ref }
			className={ [
				'lp-admin__board-column',
				away && drop ? 'is-droppable' : '',
				away && ! drop ? 'is-blocked' : '',
				over && drop ? 'is-over' : '',
			]
				.filter( Boolean )
				.join( ' ' ) }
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

			{ drop && (
				<p className="lp-admin__board-drop-hint">{ drop.label }</p>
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

			{ ! isLoading && items.length === 0 && ! drop && (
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
								board={ board }
								item={ item }
								column={ column.key }
								movable={ movable }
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
 * An item's column comes from `getItemColumn`, which reads what is true about
 * it. A card is a link with `getItemHref`, a button with `onClickItem`, and
 * plain content otherwise; `renderItem` draws what is inside it, usually a
 * `<BoardCard>`.
 *
 * Read only unless it is given `dropFor` and `onDrop`. Then a card can be
 * dragged to another column, and `dropFor( item, columnKey )` says whether that
 * column takes it, with `{ label }` saying what dropping it there does, or
 * `null` where it may not land. While a card is in the air, every column that
 * would take it shows that label and the rest dim. `onDrop( item, columnKey,
 * drop )` does it: the caller decides what moving an item means, and where
 * the item is afterwards still comes from `getItemColumn`. Dragging needs a
 * pointer, so whatever a drop does should be reachable another way too.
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
 * @param {Function} [props.dropFor]       What dropping an item on a column would do, `{ label }`, or null.
 * @param {Function} [props.onDrop]        Do it, given the item, the column's key and the drop.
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
	dropFor,
	onDrop,
	label,
	headingLevel = 2,
	emptyLabel = __( 'Nothing here' ),
	isLoading = false,
	linkComponent = AdminLink,
	className,
} ) {
	// Every drag says which board it started on, so two boards never trade.
	const [ board ] = useState( () => Symbol( 'board' ) );
	const [ lifted, setLifted ] = useState( null );
	const grouped = byColumn( columns, items, getItemColumn );
	const heading = `h${ Math.min( Math.max( headingLevel, 1 ), 6 ) }`;
	const movable = !! dropFor && !! onDrop && ! isLoading;

	// Read through refs, so the drop targets and the monitor are registered once
	// rather than again on every render while a card is in the air.
	const dropRef = useRef( dropFor );
	const onDropRef = useRef( onDrop );
	dropRef.current = dropFor;
	onDropRef.current = onDrop;

	useEffect( () => {
		if ( ! movable ) {
			return;
		}

		return combine(
			monitorForElements( {
				canMonitor: ( { source } ) => source.data.board === board,
				onDragStart: ( { source } ) =>
					setLifted( {
						item: source.data.item,
						column: source.data.column,
					} ),
				onDrop: ( { source, location } ) => {
					setLifted( null );

					const target = location.current.dropTargets.find(
						( one ) => 'column' === one.data.type
					);

					if (
						! target ||
						target.data.column === source.data.column
					) {
						return;
					}

					const drop = dropRef.current?.(
						source.data.item,
						target.data.column
					);

					if ( drop ) {
						onDropRef.current?.(
							source.data.item,
							target.data.column,
							drop
						);
					}
				},
			} )
		);
	}, [ board, movable ] );

	return (
		<div
			className={ [
				'lp-admin__board',
				lifted ? 'is-dragging' : '',
				className,
			]
				.filter( Boolean )
				.join( ' ' ) }
			role="group"
			aria-label={ label }
		>
			{ columns.map( ( column ) => (
				<BoardColumn
					key={ column.key }
					board={ board }
					column={ column }
					items={ grouped.get( column.key ) ?? [] }
					lifted={ lifted }
					dropRef={ dropRef }
					movable={ movable }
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
 * `media` sits beside the title and the line under it: a company's logo, a
 * person's avatar. It is decorative and hidden from assistive technology, so
 * the title has to say who it is. The title may be a link, when the card is
 * not one itself and holds other links, such as one in the footer.
 *
 * @param {Object}         props            Props.
 * @param {string|Element} props.title      Title, or a link with the title.
 * @param {Element}        [props.media]    A logo or avatar beside the title.
 * @param {string}         [props.meta]     A muted line beneath the title.
 * @param {Element}        [props.badges]   Badges, usually `<StatusBadges>`.
 * @param {Element}        [props.footer]   The footer.
 * @param {Element}        [props.children] Anything else, between the badges and the footer.
 * @return {Element} The card's content.
 */
export function BoardCard( { title, media, meta, badges, footer, children } ) {
	const heading = (
		<>
			<span className="lp-admin__board-card-title">{ title }</span>
			{ meta && (
				<span className="lp-admin__board-card-meta">{ meta }</span>
			) }
		</>
	);

	return (
		<>
			{ media ? (
				<span className="lp-admin__board-card-header">
					<span
						className="lp-admin__board-card-media"
						aria-hidden="true"
					>
						{ media }
					</span>
					<span className="lp-admin__board-card-heading">
						{ heading }
					</span>
				</span>
			) : (
				heading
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
