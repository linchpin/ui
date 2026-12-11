/**
 * WordPress dependencies
 */
import { useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { Icon, Popover, VisuallyHidden } from '@wordpress/ui';
import { caution, error, info } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { AdminLink } from './admin-router';
import { statusTone } from './status-badge';

/**
 * The tones an attention item can have, most pressing first. The order is
 * the ranking: the marker takes the colour and icon of its worst item, and
 * {@link attentionRank} sorts a list by it.
 *
 * Only the judging tones of StatusBadge's vocabulary: an item that needs no
 * one's attention is not an attention item.
 */
export const ATTENTION_TONES = [ 'error', 'warning', 'caution', 'info' ];

/**
 * The icon for each tone: a filled-in circle for what is broken, a triangle
 * for what to get to, an "i" for what is worth knowing.
 */
const TONE_ICONS = {
	error,
	warning: caution,
	caution,
	info,
};

/**
 * How long the pointer rests on the marker before its card opens, and how
 * long the card stays once the pointer leaves, in milliseconds. Long enough
 * that sweeping across a list opens nothing; short enough to reach a link.
 */
const OPEN_DELAY = 200;
const CLOSE_DELAY = 150;

/**
 * An item's tone, as one of {@link ATTENTION_TONES}.
 *
 * @param {Object} item An attention item.
 * @return {string} Its tone; `caution` for anything that is not a judging tone.
 */
function toneOf( item ) {
	const tone = statusTone( item?.tone );

	return ATTENTION_TONES.includes( tone ) ? tone : 'caution';
}

/**
 * The worst tone among some attention items.
 *
 * @param {Object[]} items Attention items, `{ tone }`.
 * @return {string} One of {@link ATTENTION_TONES}, or '' when there are none.
 */
export function attentionTone( items ) {
	if ( ! Array.isArray( items ) || ! items.length ) {
		return '';
	}

	return ATTENTION_TONES.find( ( tone ) =>
		items.some( ( item ) => toneOf( item ) === tone )
	);
}

/**
 * How pressing some attention items are, as a number to sort by: higher is
 * worse. The worst tone counts first and the number of items breaks a tie,
 * so a client with one red item sorts above one with three amber ones, and
 * two red items above one.
 *
 * @param {Object[]} items Attention items.
 * @return {number} 0 for none.
 */
export function attentionRank( items ) {
	const tone = attentionTone( items );

	if ( ! tone ) {
		return 0;
	}

	const weight = ATTENTION_TONES.length - ATTENTION_TONES.indexOf( tone );

	return weight * 100 + Math.min( items.length, 99 );
}

/**
 * Items, most pressing first, keeping their order within a tone.
 *
 * @param {Object[]} items Attention items.
 * @return {Object[]} A sorted copy.
 */
function sortItems( items ) {
	return items
		.map( ( item, index ) => ( { item, index } ) )
		.sort(
			( a, b ) =>
				ATTENTION_TONES.indexOf( toneOf( a.item ) ) -
					ATTENTION_TONES.indexOf( toneOf( b.item ) ) ||
				a.index - b.index
		)
		.map( ( { item } ) => item );
}

/**
 * What needs attention, as one small icon beside the thing it is about, and
 * what to do about each.
 *
 * For a row in a list whose problems would otherwise take a column of their
 * own (the client with no account owner, the site that stopped reporting), or
 * a page header that should say more than "2 things need attention". The icon
 * takes the colour of the worst item. Resting the pointer on it, or pressing
 * it, opens a card listing every item, worst first, each with the step that
 * fixes it as a link to where it is done. Screen readers hear the list as the
 * marker's name. Nothing to report renders nothing, so healthy rows stay
 * quiet.
 *
 * Each item is `{ key, label, tone, action, href }`:
 *
 * - `label` says what is wrong: "No account owner yet".
 * - `tone` is one of {@link ATTENTION_TONES} (StatusBadge's aliases work
 *   too; anything else reads as `caution`).
 * - `action` and `href` say what to do and where: "Make someone the account
 *   owner", to the People tab. The link is an `AdminLink`, so it stays on the
 *   screen under an `AdminRouter`. An item without `href` is only described.
 *
 * `showSummary` puts the count in words beside the icon ("2 things need
 * attention"), for a header; a list row shows the icon alone, with the count
 * on it when there is more than one.
 *
 * @param {Object}   props               Props.
 * @param {Object[]} props.items         What needs attention.
 * @param {string}   [props.label]       What the list is, heading the card. Default "Needs attention".
 * @param {boolean}  [props.showSummary] Show the count in words beside the icon.
 * @param {string}   [props.className]   Extra class names.
 * @return {Element|null} The marker, or nothing when there is nothing to report.
 */
export default function AttentionMarker( {
	items,
	label,
	showSummary = false,
	className,
} ) {
	const [ open, setOpen ] = useState( false );
	const tone = attentionTone( items );

	if ( ! tone ) {
		return null;
	}

	const sorted = sortItems( items );
	const heading = label || __( 'Needs attention' );
	const summary = sprintf(
		/* translators: %d: how many things need attention. */
		_n(
			'%d thing needs attention',
			'%d things need attention',
			sorted.length
		),
		sorted.length
	);
	const classes = [
		'lp-admin__attention',
		`is-${ tone }`,
		showSummary ? 'has-summary' : '',
		! showSummary && sorted.length > 1 ? 'has-count' : '',
		className,
	]
		.filter( Boolean )
		.join( ' ' );

	return (
		<Popover.Root open={ open } onOpenChange={ setOpen }>
			<Popover.Trigger
				className={ classes }
				openOnHover
				delay={ OPEN_DELAY }
				closeDelay={ CLOSE_DELAY }
			>
				<Icon icon={ TONE_ICONS[ tone ] } size={ 20 } />
				{ showSummary && (
					<span className="lp-admin__attention-summary">
						{ summary }
					</span>
				) }
				{ ! showSummary && sorted.length > 1 && (
					<span
						className="lp-admin__attention-count"
						aria-hidden="true"
					>
						{ sorted.length }
					</span>
				) }
				<VisuallyHidden>
					{ `${ showSummary ? '' : `${ summary }. ` }${ sorted
						.map( ( item ) => item.label )
						.join( '. ' ) }.` }
				</VisuallyHidden>
			</Popover.Trigger>
			<Popover.Popup className="lp-admin__attention-card">
				<Popover.Title className="lp-admin__attention-heading">
					{ heading }
				</Popover.Title>
				<ul className="lp-admin__attention-items">
					{ sorted.map( ( item, index ) => (
						<li
							key={ item.key ?? index }
							className={ `lp-admin__attention-item is-${ toneOf(
								item
							) }` }
						>
							<span className="lp-admin__attention-label">
								{ item.label }
							</span>
							{ item.href && (
								<AdminLink
									className="lp-admin__attention-action"
									href={ item.href }
									onClick={ () => setOpen( false ) }
								>
									{ item.action || __( 'Fix it' ) }
								</AdminLink>
							) }
						</li>
					) ) }
				</ul>
			</Popover.Popup>
		</Popover.Root>
	);
}
