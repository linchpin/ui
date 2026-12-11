/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { blockTable, columns as boardIcon } from '@wordpress/icons';
import { IconButton } from '@wordpress/ui';

/**
 * Internal dependencies
 */
import Board, { BoardCard } from './board';
import { AdminLink } from './admin-router';
import { StatusBadges } from './status-badge';

const NONE = [];

/**
 * The value at a field's id, which may be a path such as `author.name`, as
 * DataViews reads a field with no `getValue`.
 *
 * @param {Object} item An item.
 * @param {string} id   A field's id.
 * @return {unknown} The value, or undefined.
 */
function valueAt( item, id ) {
	return id
		.split( '.' )
		.reduce(
			( value, segment ) =>
				value !== null &&
				value !== undefined &&
				Object.hasOwn( Object( value ), segment )
					? value[ segment ]
					: undefined,
			item
		);
}

/**
 * Whether a field's value is worth a line on a card. Nothing, an empty string,
 * an empty list and `false` are not, as in `FactList`.
 *
 * @param {unknown} value The value.
 * @return {boolean} Whether to show it.
 */
function hasValue( value ) {
	return (
		value !== undefined &&
		value !== null &&
		value !== '' &&
		value !== false &&
		! ( Array.isArray( value ) && ! value.length )
	);
}

/**
 * How a field with no `render` of its own shows: the label of the element
 * its value is, or the value itself. Lists are joined.
 *
 * @param {Object} props       Props.
 * @param {Object} props.item  The item.
 * @param {Object} props.field The field.
 * @return {string|null} What to show.
 */
function RenderValue( { item, field } ) {
	const show = ( value ) =>
		field.elements?.find( ( element ) => element.value === value )?.label ??
		value;
	const value = field.getValue( { item } );

	if ( Array.isArray( value ) ) {
		return value.map( show ).join( ', ' );
	}

	if ( 'string' === typeof value || 'number' === typeof value ) {
		return show( value );
	}

	return null;
}

/**
 * A field as DataViews would read it: a label, a `getValue` and a `render`,
 * each the field's own where it has one.
 *
 * @param {Object} field A field, as given to `<DataViews>`.
 * @return {Object} The field, filled in.
 */
function readField( field ) {
	return {
		...field,
		label: field.label || field.id,
		getValue:
			field.getValue ?? ( ( { item } ) => valueAt( item, field.id ) ),
		render: field.render ?? RenderValue,
	};
}

/**
 * The board's columns: the field's elements in order, or, for a field with
 * none, each value the items have, in the order they come.
 *
 * @param {Object} field     The field the columns are.
 * @param {Array}  data      The items.
 * @param {string} direction `asc` or `desc`. Elements are reversed for `desc`; values come in the items' order.
 * @return {Array} `[ { key, value, label, description } ]`.
 */
function boardColumns( field, data, direction ) {
	if ( field.elements?.length ) {
		const columns = field.elements.map( ( element ) => ( {
			key: String( element.value ),
			value: element.value,
			label: element.label,
			description: element.description,
		} ) );

		return 'desc' === direction ? columns.reverse() : columns;
	}

	const seen = new Map();

	data.forEach( ( item ) => {
		const value = field.getValue( { item } );

		if ( hasValue( value ) && ! seen.has( String( value ) ) ) {
			seen.set( String( value ), {
				key: String( value ),
				value,
				label: String( value ),
			} );
		}
	} );

	return [ ...seen.values() ];
}

/**
 * A field's value on a card, drawn by the field's `render`.
 *
 * @param {Object} props       Props.
 * @param {Object} props.item  The item.
 * @param {Object} props.field The field.
 * @return {Element} The value.
 */
function FieldValue( { item, field } ) {
	const Render = field.render;

	return <Render item={ item } field={ field } />;
}

/**
 * The rows of a DataViews view as a board: a column for each value of one
 * field, and a `<BoardCard>` for each item, drawn from the view's fields.
 *
 * It is a layout for DataViews' free composition. `<DataViews>` provides the
 * view, and this goes where `<DataViews.Layout />` would, beside
 * `DataViews.Search`, `DataViews.FiltersToggle`, `DataViews.Filters` and
 * `DataViews.Pagination`, so search, filters, sort and pages act on the board
 * as they do on the table. It takes the same `data`, `fields` and `view` the
 * `<DataViews>` around it does, and does not import `@wordpress/dataviews`.
 *
 * The columns are the field the view is grouped by (`view.groupBy.field`), or
 * `columnField` when the view is not grouped. They are that field's `elements`
 * in order, with an element's `description` under its heading; a field with no
 * elements gets a column for each value the items have. An item whose value
 * is no column is left off the board.
 *
 * Each card shows the view's title, media and description fields
 * (`view.titleField`, `mediaField` and `descriptionField`, unless the view's
 * `showTitle`, `showMedia` or `showDescription` is false), then each other
 * field in `view.fields`, label beside value. The fields listed in
 * `badgeFields` go in the card's badge row instead, without their labels. A
 * field with no value is left out, so a field whose value is computed needs a
 * `getValue`. A field is drawn with its `render`, or else as the label of the
 * element its value is, or the value itself.
 *
 * `getItemHref`, `onClickItem`, `dropFor`, `onDrop` and `linkComponent` are
 * `<Board>`'s, except that a column is given to `dropFor` and `onDrop` as the
 * field's value, not as a column key.
 *
 * @param {Object}   props                 Props.
 * @param {Array}    props.data            The items DataViews shows: filtered, sorted and paged.
 * @param {Array}    props.fields          The fields, as given to `<DataViews>`.
 * @param {Object}   props.view            The view.
 * @param {string}   [props.columnField]   The field the columns are, when the view is not grouped.
 * @param {Array}    [props.badgeFields]   Fields shown as badges, without labels.
 * @param {Function} [props.getItemId]     An item's key. Its `id` by default.
 * @param {Function} [props.getItemHref]   Where an item's card leads.
 * @param {Function} [props.onClickItem]   What clicking an item's card does.
 * @param {Function} [props.dropFor]       What dropping an item on a column would do, given the item and the column's value: `{ label }`, or null.
 * @param {Function} [props.onDrop]        Do it, given the item, the column's value and the drop.
 * @param {number}   [props.preview]       Cards a column shows before a button for the rest.
 * @param {string}   [props.label]         Accessible name for the board. "By" and the column field's label by default.
 * @param {number}   [props.headingLevel]  Level of the column headings. 2 by default.
 * @param {string}   [props.emptyLabel]    What an empty column says.
 * @param {boolean}  [props.isLoading]     Show placeholders instead of items.
 * @param {Function} [props.linkComponent] Link to render an address with. `AdminLink` by default; it has to forward its ref.
 * @param {string}   [props.className]     Extra class.
 * @return {Element|null} The board, or nothing without a field to make columns of.
 */
export default function DataViewsBoard( {
	data,
	fields,
	view,
	columnField,
	badgeFields = NONE,
	getItemId,
	getItemHref,
	onClickItem,
	dropFor,
	onDrop,
	preview,
	label,
	headingLevel,
	emptyLabel,
	isLoading,
	linkComponent = AdminLink,
	className,
} ) {
	const byId = new Map(
		fields.map( ( field ) => [ field.id, readField( field ) ] )
	);
	const columnId = view.groupBy?.field ?? columnField;
	const column = byId.get( columnId );

	if ( ! column ) {
		return null;
	}

	const columns = boardColumns(
		column,
		data,
		view.groupBy?.field === columnId ? view.groupBy.direction : 'asc'
	).map( ( one ) => ( preview ? { ...one, preview } : one ) );
	const valueOf = new Map( columns.map( ( one ) => [ one.key, one.value ] ) );

	const titleField =
		false !== view.showTitle ? byId.get( view.titleField ) : undefined;
	const mediaField =
		false !== view.showMedia ? byId.get( view.mediaField ) : undefined;
	const descriptionField =
		false !== view.showDescription
			? byId.get( view.descriptionField )
			: undefined;

	// The rest of what the view shows. The column is said by where a card is,
	// and the title, media and description have places of their own.
	const placed = new Set( [
		columnId,
		view.titleField,
		view.mediaField,
		view.descriptionField,
	] );
	const shown = ( view.fields ?? NONE )
		.filter( ( id ) => ! placed.has( id ) )
		.map( ( id ) => byId.get( id ) )
		.filter( Boolean );
	const badges = shown.filter( ( field ) =>
		badgeFields.includes( field.id )
	);
	const rows = shown.filter(
		( field ) => ! badgeFields.includes( field.id )
	);

	/**
	 * A field's value on this item's card, or nothing when it has none.
	 *
	 * @param {Object} item  The item.
	 * @param {Object} field The field, if any.
	 * @return {Element|undefined} The value.
	 */
	const valueOn = ( item, field ) =>
		field && hasValue( field.getValue( { item } ) ) ? (
			<FieldValue item={ item } field={ field } />
		) : undefined;

	const renderItem = ( item ) => {
		const itemBadges = badges.filter( ( field ) =>
			hasValue( field.getValue( { item } ) )
		);
		const itemRows = rows.filter( ( field ) =>
			hasValue( field.getValue( { item } ) )
		);

		return (
			<BoardCard
				title={ valueOn( item, titleField ) }
				media={ valueOn( item, mediaField ) }
				meta={ valueOn( item, descriptionField ) }
				badges={
					itemBadges.length > 0 && (
						<StatusBadges>
							{ itemBadges.map( ( field ) => (
								<FieldValue
									key={ field.id }
									item={ item }
									field={ field }
								/>
							) ) }
						</StatusBadges>
					)
				}
			>
				{ itemRows.length > 0 && (
					<span className="lp-admin__board-card-fields">
						{ itemRows.map( ( field ) => (
							<span
								key={ field.id }
								className="lp-admin__board-card-field"
							>
								<span className="lp-admin__board-card-field-label">
									{ field.label }
								</span>{ ' ' }
								<span className="lp-admin__board-card-field-value">
									<FieldValue item={ item } field={ field } />
								</span>
							</span>
						) ) }
					</span>
				) }
			</BoardCard>
		);
	};

	return (
		<Board
			columns={ columns }
			items={ data }
			getItemColumn={ ( item ) => String( column.getValue( { item } ) ) }
			renderItem={ renderItem }
			getItemId={ getItemId }
			getItemHref={ getItemHref }
			onClickItem={ onClickItem }
			dropFor={
				dropFor
					? ( item, key ) => dropFor( item, valueOf.get( key ) )
					: undefined
			}
			onDrop={
				onDrop
					? ( item, key, drop ) =>
							onDrop( item, valueOf.get( key ), drop )
					: undefined
			}
			label={
				label ??
				sprintf(
					/* translators: %s: the field the board's columns are, such as Stage. */
					__( 'By %s' ),
					column.label
				)
			}
			headingLevel={ headingLevel }
			emptyLabel={ emptyLabel }
			isLoading={ isLoading }
			linkComponent={ linkComponent }
			className={ [ 'lp-admin__dataviews-board', className ]
				.filter( Boolean )
				.join( ' ' ) }
		/>
	);
}

const LAYOUTS = [
	{ value: 'table', icon: blockTable, label: () => __( 'Table' ) },
	{ value: 'board', icon: boardIcon, label: () => __( 'Board' ) },
];

/**
 * A switch between a DataViews table and a `<DataViewsBoard>`, for beside
 * `DataViews.Search`. DataViews' own layout switcher lists only its built-in
 * layouts, so the view keeps `type: 'table'` and the caller holds which of the
 * two shows, in its state or in the address, and renders `<DataViews.Layout />`
 * or `<DataViewsBoard>` to match.
 *
 * Two pressed-or-not buttons, the size of the buttons DataViews puts beside
 * its search.
 *
 * @param {Object}   props             Props.
 * @param {string}   props.value       `table` or `board`.
 * @param {Function} props.onChange    Called with the layout picked.
 * @param {string}   [props.label]     Accessible name for the pair. "Layout" by default.
 * @param {string}   [props.className] Extra class.
 * @return {Element} The switch.
 */
export function DataViewsBoardToggle( { value, onChange, label, className } ) {
	return (
		<span
			className={ [ 'lp-admin__layout-toggle', className ]
				.filter( Boolean )
				.join( ' ' ) }
			role="group"
			aria-label={ label ?? __( 'Layout' ) }
		>
			{ LAYOUTS.map( ( layout ) => (
				<IconButton
					key={ layout.value }
					icon={ layout.icon }
					label={ layout.label() }
					size="compact"
					tone="neutral"
					variant={ value === layout.value ? 'solid' : 'minimal' }
					aria-pressed={ value === layout.value }
					onClick={ () =>
						value !== layout.value && onChange( layout.value )
					}
				/>
			) ) }
		</span>
	);
}
