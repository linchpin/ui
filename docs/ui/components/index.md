---
title: Components
---

Everything the package exports, and which part of the screen it owns.

## Chrome

| Export | Owns | Notable props |
| --- | --- | --- |
| `<LinchpinAdminFrame>` | The root. Seeds the `ThemeProvider` from the brand, publishes identity/brand/links on context, and does the wp-admin gutter dance. | `plugin`, `brand`, `links`, `topBar`, `cornerRadius`, `isRoot` |
| `<LinchpinAdminTopBar>` | The brand bar: plugin logo left, version and Linchpin mark right. | `logo`, `logoAlt`, `version`, `status` |
| `<LinchpinAdminPage>` | The page header and body — a wrapper around core's `Page`. | `title`, `subTitle`, `breadcrumbs`, `badges`, `visual`, `actions`, `navigation`, `headingLevel`, `hasPadding`, `components` |
| `<LinchpinAdminNav>` | The vertical section menu down the left. Items may carry an icon and a badge, and may be sorted into headed groups. | `items` or `groups`, `current`, `currentHref`, `onNavigate`, `linkComponent`, `header`, `footer`, `ariaLabel` |
| `<LinchpinBreadcrumbs>` | The trail above a nested screen. | `items`, `headingLevel`, `linkComponent`, `ariaLabel` |
| `<AdminRouter>` | Follows links within one screen without reloading it. | `onChange` |
| `<AdminLink>` | An `<a>` that stays on the screen when it can. | `href`, `replace` |
| `<StatTile>`, `<StatTiles>` | The counts above a list: filters, links or facts. | `value`, `label`, `detail`, `tone`, `href`, `onClick`, `isPressed`, `isLoading`, `footer` |
| `<FactList>` | Read-only label and value pairs. | `items`, `layout` |
| `<StatusBadge>`, `<StatusBadges>` | A status as a toned pill: one vocabulary for every plugin. | `tone`, `description`, `quiet`, `size`, `isGoing` |
| `<AttentionMarker>` | What needs attention, as one toned icon beside the thing it is about, opening a card with each problem and the step that fixes it. | `items`, `label`, `showSummary` |
| `<Checklist>` | Things to check, each leading with its status: what was found and what to do. | `items`, `statuses`, `marker`, `ordered`, `groups`, `sortByStatus`, `summary`, `isLoading` |
| `<Board>`, `<BoardCard>` | Items in columns, a column for each stage: companies by how far along they are, work by where it is. Read only, or draggable between columns where the caller says a move means something. | `columns`, `items`, `getItemColumn`, `renderItem`, `getItemHref`, `onClickItem`, `dropFor`, `onDrop`, `headingLevel`, `emptyLabel`, `isLoading`; the card's `title`, `media`, `meta`, `badges`, `footer` |
| `<FeatureList>` | What something does: icon, name and sentence per line, with no tile around each. | `items`, `columns`, `headingLevel` |
| `<LinchpinAdminLayout>` | The body: up to three columns — menu, work, help. | `nav`, `sidebar`, `label` |
| `<SettingsCard>` | A section of a settings screen: heading, one sentence, controls. | `title`, `description`, `headingLevel`, `actions`, `size` |
| `<DangerZone>` | The panel that holds irreversible controls. | `title`, `description`, `warning`, `status`, `actions` |
| `<LinchpinNotice>` | A notice: the plugin's mark, what it says, and its actions in a column of their own. Also renderable from PHP. | `icon`, `eyebrow`, `title`, `status`, `tone`, `surface`, `variant`, `actions`, `onDismiss` |
| `<LinchpinNotices>` | Snackbars from the `core/notices` store. | `className` |
| `<LinchpinAdminFooter>` | The links row. | `links` |

Only one frame may exist per document: `isRoot` hoists the resolved design tokens to the
document so portalled popovers and snackbars read the same values, and two roots would fight.

### The page header is core's, not ours

`<LinchpinAdminPage>` wraps `Page` from `@wordpress/admin-ui` and adds two things: the title
defaults to the plugin's name, and the version appears as a badge unless the screen passes
`badges={ null }`. Everything else is core's — breadcrumbs, subtitle, badges, a decorative
`visual`, actions, and the section navigation that replaces what three of our plugins each
built as a tab strip.

That is the whole point of the wrapper. `Page` is the shape WordPress is standardising on, so
a screen that uses it inherits every future improvement to admin page structure; a hand-rolled
masthead inherits none of them. If you want the [full header from the Gutenberg
storybook](https://wordpress.github.io/gutenberg/?path=/story/admin-ui-page--full-header) —
breadcrumbs, title, subtitle and tabs together — pass those props and you have it.

`Page`'s navigation is a list of **links**, not tab state, which is right for wp-admin: a
section should be linkable, bookmarkable and survive a save. `sectionNavigation()` builds the
config from a list of sections; `currentSection()` tells the screen which one to render.

```jsx
const SECTIONS = [
	{ name: 'settings', label: 'Settings' },
	{ name: 'secrets', label: 'Secrets' },
	{ name: 'health', label: 'Health' },
];

<LinchpinAdminPage navigation={ sectionNavigation( { sections: SECTIONS } ) }>
	<View section={ currentSection( { sections: SECTIONS } ) } />
</LinchpinAdminPage>
```

### Width and spacing

The screen uses the width it is given. There is no max-width on the shell — an admin screen is
not an article, and a cap left several hundred pixels of empty grey beside the work on a wide
window. The page panel runs edge to edge under the brand bar, and there is exactly one inset
inside it: `--lp-admin-gutter`, core's `--wpds-dimension-padding-lg` (16px), which is also the
space `Page` leaves above and below its own header and body. The top bar, the page's header
and body, the footer, and a layout composed outside the page all take it, so the plugin's mark
in the bar sits directly above the title beneath it and nothing is inset twice. A plugin that
wants more can raise it on `.lp-admin`.

Two spacing defaults differ from core's, both because core's assume a context this library
does not have:

- **`hasPadding` is on, and inset by the gutter.** `Page` ships it off while padding its own
  header, so a screen that takes the default gets an indented title above a body flush with
  the panel edge, and the first card jammed under the tab strip. Core pads both by 24px
  inline; the chrome brings that back to the gutter. Pass `hasPadding={ false }` for a
  full-bleed body — a table, a data view.
- **The main column is a flex column with a gap.** Core's `Card` carries no margin, so two
  stacked cards sat flush against each other and every screen added a one-off `marginTop`. The
  aside always worked this way; the main column does now too.

### Breadcrumbs are ours, and that is not a preference

`Breadcrumbs` from `@wordpress/admin-ui` renders every item through `@wordpress/route`, which
is TanStack Router. Each link calls `useRouter()`, gets `null` without a `RouterProvider`
above it, and takes the screen down with `Cannot read properties of null (reading 'stores')`.
It also throws if any item but the last omits `to`, so there is no prop-shaped way out.

A wp-admin settings screen served from `admin.php?page=…` has no client router, and mounting
one so a header can draw two words and a slash is the wrong trade. `<LinchpinBreadcrumbs>`
renders the same shape as plain links. A screen that genuinely runs a router can pass core's
component to `breadcrumbs` instead — the prop takes any node.

`Page` puts breadcrumbs *beside* the title rather than above it, so a screen showing both says
the plugin's name twice. Pass `title={ null }` and `headingLevel={ 1 }` to let the trail carry
the heading.

### Settings sections

`<SettingsCard>` is the most-repeated shape on any settings screen — a heading, a sentence
saying what the section is for, and the controls — and it was the last one every plugin still
built by hand out of a `Card`, a `CardHeader` with an `h2` and a `p`, and a `CardBody`.

It is a composition, not a new primitive. Core's `Card` does the drawing. What the component
adds is the heading arrangement, an `actions` slot in the header, and the rule that controls
in the body are spaced from each other — the `> * + *` margin every screen was rediscovering.

`headingLevel` defaults to `2`, which is right under `<LinchpinAdminPage>`'s `h1`. A card
nested under a section that already has an `h2` passes `3`.

```jsx
<SettingsCard
	title="Expiration"
	description="Which lifetimes a sender may choose, and which is pre-selected."
>
	<CheckboxControl … />
	<SelectControl … />
</SettingsCard>
```

### The danger zone

Every plugin grows one — uninstall behaviour, reset settings, purge a log, disconnect a site —
and each drew it differently. Psst's uninstall toggle was an ordinary card, indistinguishable
from the settings above it; Mantle's reset was a card with a standing error notice and a
destructive button. Mantle was right, so `<DangerZone>` is Mantle's shape with the varying
parts as props.

It stays a panel: a stroke, a tinted head and one standing warning. Enough to read differently
at a glance, not so much that a screen with two of them looks like a failure state. The stroke
is the design system's *strong* error token at 2px, on all four sides — at 1px in the ordinary
error colour the panel read as a card with a faintly pink header rather than as the one
section on the screen that can destroy something.

The standing warning is rendered but **not announced**. `Notice` speaks its children on mount,
and an `error` status speaks them assertively, so the panel interrupted a screen reader on
every page load to read a sentence that had not changed and was already on screen. It
describes a risk; it does not report an event. Announcing belongs to whatever the plugin's
destructive action actually does.

It does not confirm anything on the plugin's behalf — whether an action needs a modal, a typed
confirmation or nothing depends on what it destroys. Put the buttons in `actions`, carrying
`isDestructive`, and own the consequences.

```jsx
<DangerZone
	title="Uninstall"
	description="What Psst leaves behind when the plugin is deleted."
	warning="Deleting the plugin with this on removes every stored secret."
>
	<ToggleControl __nextHasNoMarginBottom label="Delete all secrets on uninstall" … />
</DangerZone>
```

### Two levels of navigation

A plugin with three screens needs one level: the tab strip above. A plugin with eight needs
two — Mantle has a vertical menu for Dashboard, Client Info, Monitoring, Plugins & Themes,
Security, Tools and Settings, **and** a tab strip inside a screen for its subsections, so
Security carries Admin and Frontend under it.

Both exist here, and they compose in that order: the menu is a column of the layout, and the
tabs belong to the page inside it.

```jsx
<LinchpinAdminFrame plugin={ PLUGIN } brand={ BRAND } topBar={ <LinchpinAdminTopBar /> }>
	<LinchpinAdminLayout
		nav={
			<LinchpinAdminNav
				items={ SECTIONS }
				current={ current }
				onNavigate={ setCurrent }
				header={ <ClientCard /> }
			/>
		}
		sidebar={ <HelpCard /> }
	>
		<LinchpinAdminPage title="Security" navigation={ SUBSECTION_TABS }>
			{ /* the screen */ }
		</LinchpinAdminPage>
	</LinchpinAdminLayout>
</LinchpinAdminFrame>
```

Each item may carry an `icon`, which is how Mantle's menu reads at a glance:

```jsx
import { cog, grid, shield } from '@wordpress/icons';

const SECTIONS = [
	{ name: 'dashboard', label: 'Dashboard', href: '#dashboard', icon: grid },
	{ name: 'security', label: 'Security', href: '#security', icon: shield },
	{ name: 'settings', label: 'Settings', href: '#settings', icon: cog },
];
```

The plugin supplies the artwork — this is the agency's chrome, not an icon set — in whatever
form it has: an `@wordpress/icons` export, a component of its own, or a dashicon name. All
three are sized to a 24px box and painted in the row's own colour, so the selected row gets an
inverted icon without being told.

A menu long enough to need sorting passes `groups` in place of `items`: the same rows, under
a heading each.

```jsx
const GROUPS = [
	{ name: 'portal', label: 'Client portal', items: [ GENERAL, WELCOME, ROLLOUT ] },
	{ name: 'pricing', label: 'Pricing', items: [ SERVICES, PACKAGES ] },
];

<LinchpinAdminNav groups={ GROUPS } current={ current } onNavigate={ setCurrent } />;
```

Each group renders as its own list, named by its heading, so a screen reader announces
"Pricing, list, 2 items" rather than one long run of links. The headings are labels rather
than `<h2>`s: the page owns the heading outline, and a sidebar that added levels of its own
would break it. `current` finds its row in any group, and the narrow-screen toggle folds every
group at once.

Note the nesting is the other way round from a screen with no menu, where the page wraps the
layout. Both are fine: they are independent components, and which contains which is decided
by whether the menu should sit beside the page header or below it. Beside, for a menu.

The menu is **links**, for the same reason the tabs are — with one refinement Mantle learned:
a modified click (⌘, Ctrl, Shift, middle) is left to the browser even when `onNavigate` is
routing in-app, or the address each row advertises becomes a lie. Pass `linkComponent` to
render a router link instead of an `<a>`.

The columns a layout renders are the ones it is given. Below 1400px the help column goes
first, because it is context rather than the work; below 782px the menu stacks above the
screen rather than squeezing it.

### A page per record, without a reload

A screen that lists records — sites, clients, packages — eventually wants each record to have
a page of its own: something to bookmark, paste into Slack, open in a second tab or link to
from an alert email. In wp-admin that page is the same screen with the record in the query
string: `admin.php?page=sites&site=35`. What is left is not reloading the whole of wp-admin on
every click.

`<AdminRouter>` does that and nothing else. There is no route table: the screen reads the
query string and renders what it names, as it would on a full load, and the address bar stays
the only state.

```jsx
import {
	AdminLink,
	AdminRouter,
	adminUrl,
	sectionNavigation,
	useAdminLocation,
} from '@linchpinagency/ui';

function Sites() {
	const location = useAdminLocation();
	const site = location.query.get( 'site' );

	if ( site ) {
		return (
			<LinchpinAdminPage
				title={ null }
				breadcrumbs={
					<LinchpinBreadcrumbs
						headingLevel={ 1 }
						linkComponent={ AdminLink }
						items={ [
							{ label: 'Sites', href: adminUrl() },
							{ label: hostname },
						] }
					/>
				}
				components={ { link: AdminLink } }
				navigation={ sectionNavigation( {
					sections: SITE_SECTIONS,
					keep: [ 'site' ],
					location,
				} ) }
			>
				…
			</LinchpinAdminPage>
		);
	}

	return <SitesList renderItemLink={ ( { item, ...props } ) => (
		<AdminLink href={ adminUrl( { site: item.id } ) } { ...props } />
	) } />;
}

<LinchpinAdminFrame plugin={ PLUGIN }>
	<AdminRouter onChange={ () => ( document.title = … ) }>
		<Sites />
	</AdminRouter>
</LinchpinAdminFrame>
```

- **`adminUrl( args, { keep, path, from } )`** builds an address from the screen — its file and
  its `page` — plus the arguments you name. It does **not** carry the rest of the current
  address unless you ask (`keep: [ 'site' ]`, or `keep: true` for all of it), which is what
  stops a search typed on one list arriving as a search on the next. `null`, `false` and `''`
  remove an argument; `path` points at another wp-admin file.
- **`useNavigate()`** follows an address: in place when it is the same screen (same file, same
  `page`), as a normal page load when it is not, so a link to another menu item still gets
  wp-admin's menu, capability check and scripts. `{ replace: true }` changes the address
  without a history entry — recording a filter, say.
- **`<AdminLink>`** is an `<a>` that does the same for a click. ⌘, Ctrl, Shift, Alt, the
  middle button, `target` and `download` are left to the browser. It forwards its ref and
  every prop, so it is the `components.link` for `<LinchpinAdminPage>`, the `linkComponent`
  for the nav and the breadcrumbs, and the anchor for DataViews' `renderItemLink`.
- **`useAdminLocation()`** is the current address, with `query` as `URLSearchParams`.
  Components that read it re-render on every navigation, Back and Forward included.

Without an `<AdminRouter>` above them, all four still work, as plain links and page loads.

`sectionNavigation()` takes the same `keep`. Its default is still to carry every argument,
which is right for a settings screen and wrong for sections that hold different lists.

## Records

### Stat tiles

The counts above a list. `<StatTile>` is one of three things, and its props say which:

| Props | It is | Renders |
| --- | --- | --- |
| `onClick`, `isPressed` | A filter on the list beneath it | A toggle button (`aria-pressed`) |
| `href` | A way to the list it counts | An `<AdminLink>` |
| neither | A fact | Text |

`tone` is the number's reading, not decoration: `error` for something that needs a person
now, `warning` for drift, `success` for good news, `brand` or `neutral` otherwise. `footer`
sits outside the clickable part, for anything interactive of its own, such as a breakdown of
the count into links. `isLoading` holds the tile's height with a placeholder.

Wrap a row in `<StatTiles label="…">`: a named group that wraps to the width it is given.

```jsx
<StatTiles label="Site summary">
	<StatTile value={ 73 } label="Total sites" detail="20 clients" onClick={ clear } isPressed={ ! filter } />
	<StatTile value={ 39 } label="Needs updates" tone="warning" onClick={ toggle( 'needs_update' ) } isPressed={ filter === 'needs_update' } />
	<StatTile value={ 9 } label="Not reporting" tone="error" href={ adminUrl( { filter: 'not_reporting' } ) } />
</StatTiles>
```

### Facts

`<FactList>` is read-only label and value pairs: a record's overview, a health check, the
strip under a record's title. `layout="rows"` (the default) puts one fact per line;
`layout="inline"` runs them along one wrapping line, label over value.

Each item is `{ id, label, value, tone, help }`. `tone` is `ok` or `success` (a quiet mark
before the value), `warning`, `error` or `info`. An item with no value is left out rather than
drawn as an empty row.

### Status badges

`<StatusBadge>` is the state of something as a short toned pill: whether a site is reporting,
a run passed, a check is missing. It is `@wordpress/ui`'s `Badge` with one tone vocabulary,
so every plugin says the same thing in the same colour:

| `tone` | For | Badge intent |
| --- | --- | --- |
| `success` | Fine: up to date, passing, reporting | `stable` |
| `info` | Worth knowing, nothing to do: scheduled, running | `informational` |
| `caution` | Something to get to: an update waiting | `low` |
| `warning` | Going wrong: late, degraded | `medium` |
| `error` | Broken or unsafe: failed, vulnerable, silent | `high` |
| `neutral` | No judgement: unknown, not applicable, paused | `draft` |
| `outline` | No judgement, outlined rather than filled: a state not read yet | `none` |

`ok`, `danger` and `problem` are accepted as aliases. `description` says why: it shows in a
tooltip on hover and keyboard focus and is read with the label, so it replaces a `title`
attribute (the badge is focusable only when it has one). `quiet` dims a status that is shown
but not held against anything, `size="lg"` is for a headline such as a grade, and `isGoing`
adds a breathing dot for work in progress. With no label it renders a muted dash.

Use it for states, not categories: a license type, an environment or a version is a label,
not a judgement. And an ordinary state may read better as plain text than as a column of
green pills that drowns the ones that matter. `<StatusBadges label="…">` is the wrapping row
for more than one.

```jsx
<StatusBadges label="Site status">
	<StatusBadge tone="error" description="Silent for 5 days">Not reporting</StatusBadge>
	<StatusBadge tone="caution">2 updates</StatusBadge>
	<StatusBadge tone="info" isGoing>Nightly run</StatusBadge>
</StatusBadges>
```

### Attention markers

`<AttentionMarker>` puts a row's problems beside its name instead of in a column of their own
(the client with no account owner, the site that stopped reporting), and replaces a header
badge that only says how many there are. It is one small icon in the colour of the worst
problem. Resting the pointer on it, or pressing it, opens a card listing every problem, worst
first, each with the step that fixes it as a link to where that is done. Screen readers hear
the list as the marker's name. With nothing to report it renders nothing, so a list of healthy
rows stays quiet.

Each item is `{ key, label, tone, action, href }`. `label` says what is wrong; `tone` is one of
`error`, `warning`, `caution` or `info` (`ATTENTION_TONES`, most pressing first), and
StatusBadge's aliases work, with anything else read as `caution`. `action` and `href` say what
to do and where; the link is an `AdminLink`, so it stays on the screen under an `AdminRouter`,
and without `action` it reads "Fix it". An item with no `href` is only described.

In a row the icon carries the count when there is more than one item. `showSummary` says the
count in words instead ("2 things need attention"), as a toned pill, for a page header.

`attentionRank( items )` turns a row's problems into a number to sort by: the worst tone first,
then how many. `attentionTone( items )` is the worst tone alone, or `''`.

```jsx
<AttentionMarker
	showSummary
	items={ [
		{
			key: 'owner',
			label: 'No account owner yet',
			tone: 'error',
			action: 'Make someone the account owner',
			href: clientUrl( client.id, 'people' ),
		},
		{
			key: 'billing',
			label: '1 active package has no billing contact',
			tone: 'caution',
			action: 'Set a billing contact',
			href: clientUrl( client.id, 'packages' ),
		},
	] }
/>
```

### Checklists

`<Checklist>` is the other half of a status screen. A FactList says what is true; a checklist
says what is done, what isn't and what to do about it: a site's setup audit, a plugin's health
checks, an access gate, a setup wizard's steps. Each row is a status marker, then the label,
then what was found (`detail`), a muted line (`meta`) and the action that fixes it.

Each item is `{ id, status, label, detail, meta, action, actions, children, group, tone,
statusLabel, description, isGoing, current, onSelect, items }`. `status` is a key into
`statuses`, a map of the caller's own words to `{ label, tone, quiet, isGoing }` with StatusBadge
tones; it defaults to `CHECKLIST_STATUSES` (`fail`, `warning`, `running`, `pending`, `unknown`,
`pass`, `na`), and its key order is the order `sortByStatus` puts rows in. An item can override
its `tone` or `statusLabel` (a recommended check failing is a caution, not an error) and carry a
`description` for the badge's tooltip.

An `action` is a node, or `{ label, href, onClick, primary, external }`: a button for `onClick`,
an `AdminLink` for an address on this site, a new tab for one that leaves it, and plain text
for a label alone. `actions` takes more than one.

- `marker="badge"` (the default) leads with a StatusBadge in a column of its own;
  `marker="icon"` with a round icon.
- `ordered` makes it an `<ol>`, and with the icon marker numbers the steps still to do (neutral
  or info); a step that passed, failed or warned keeps its icon. A
  `current` item is the step being worked on (`aria-current="step"`), `onSelect` makes an
  item's label a button (reopening a finished step), and `items` nests sub-steps.
- `groups` (`[ { id, title, description } ]`) splits the list under headings at
  `headingLevel`; items name theirs with `group`.
- `summary` adds "n of m done", leaving out statuses that are `quiet`, or shows a node of your
  own. `isLoading` shows placeholders, and `emptyMessage` stands in for an empty list.

```jsx
<Checklist
	statuses={ { fail: { label: 'Missing', tone: 'error' }, pass: { label: 'Pass', tone: 'success' } } }
	sortByStatus
	groups={ [ { id: 'baseline', title: 'Baseline' }, { id: 'recommended', title: 'Recommended' } ] }
	items={ checks.map( ( check ) => ( {
		id: check.key,
		group: check.tier,
		status: check.status,
		tone: 'recommended' === check.tier && 'fail' === check.status ? 'caution' : undefined,
		label: check.label,
		detail: check.detail,
		action: check.fix && { label: check.fix.text, href: check.fix.url },
	} ) ) }
/>
```

### Boards

`<Board>` lays items out in columns, a column for each stage they can be at: companies by how far
along their onboarding is, tasks by where the work is. `getItemColumn` reads which column an item
is in from what is true about it, so a card shows where it is; dragging one (below) asks the caller
to do what the move means, and the card follows. An item whose column is not on the board is left
off it.

`columns` is `[ { key, label, description, preview } ]`, in order. A `description` sits under the
heading, and `preview` shows that many cards with a button for the rest. Each heading carries the
column's count, at `headingLevel` (2 unless you say otherwise). The columns share the width at a
readable minimum, scroll sideways past it, and stack on a phone.

A card is a link with `getItemHref` (an `AdminLink`, or `linkComponent`), a button with
`onClickItem`, and plain content with neither. `renderItem` draws what is inside it, usually a
`<BoardCard>`: a `title`, a muted `meta` line, `badges`, and a `footer` ruled off from the rest.
Every part but the title is optional. `media` puts a logo or avatar beside the title and the line
under it; it is decorative and hidden from assistive technology, so the title has to say who it is.

Give it `dropFor` and `onDrop` and its cards can be dragged to another column.
`dropFor( item, columnKey )` says whether a column takes the item, returning `{ label }` (what
dropping it there does, shown in the column while the card is over the board) or `null` where it may
not land. Those columns dim while a card is in the air. `onDrop( item, columnKey, drop )` does it.
The board never moves the card itself: where an item is afterwards still comes from
`getItemColumn`, so the caller decides what a move means (a status written, a screen opened) and the
board follows the records. Dragging needs a pointer, so make whatever a drop does reachable another
way too, such as a link on the card. A `linkComponent` has to forward its ref for its cards to be
picked up; `AdminLink` does. The drag is Atlassian's Pragmatic drag and drop, the package's one
runtime dependency.

A card that is a link holds nothing interactive: no buttons, and no badge with a `description`,
whose tooltip trigger is focusable. A card with more than one place to go is not a link itself.
Leave out `getItemHref` and `onClickItem`, make the `title` a link to the item, and put the other
link where it belongs, such as the next step in the `footer`.

```jsx
<Board
	label="Companies by stage"
	columns={ [
		{ key: 'lead', label: 'Lead' },
		{ key: 'discovery', label: 'Discovery' },
		{ key: 'proposal', label: 'Proposal' },
	] }
	items={ companies }
	getItemColumn={ ( company ) => company.stage }
	getItemHref={ ( company ) => `admin.php?page=lp-onboarding&company=${ company.id }` }
	renderItem={ ( company ) => (
		<BoardCard
			title={ company.name }
			meta={ company.since }
			badges={ <StatusBadge tone="info">Waiting on us</StatusBadge> }
			footer={ `Next: ${ company.next }` }
		/>
	) }
/>
```

### A board inside DataViews

`<DataViewsBoard>` shows the rows of a DataViews view as a `<Board>`, so one screen can show the
same rows as a table or as a board. It is a layout for DataViews' free composition (Gutenberg's
"Layout custom" story): `<DataViews>` holds the view, and the board goes where
`<DataViews.Layout />` would, between `DataViews.Search`, `FiltersToggle`, `FiltersToggled` and
`ViewConfig` above and `DataViews.Footer` (or `Pagination`) below. Search, filters, sort, the
fields picked under View options, and pages are then the same in both, because both read the one
`view`. It takes the `data`, `fields` and `view` the `<DataViews>` around it takes and does not
import `@wordpress/dataviews`, so a plugin uses its own copy. Never register a layout into
DataViews' `VIEW_LAYOUTS`; that is not supported.

- **Columns** are the field the view is grouped by (`view.groupBy.field`), or `columnField` when
  the view is not grouped. Grouping a view groups its table too, so give `columnField` to keep the
  table flat. The columns are that field's `elements` in order (reversed for a `desc` grouping),
  with an element's `description` under its heading; a field with no elements gets a column for
  each value the rows have. A row whose value is no column is left off the board.
- **Cards** show the view's `titleField`, `mediaField` and `descriptionField` as a `<BoardCard>`'s
  title, media and line beneath (unless the view's `showTitle`, `showMedia` or `showDescription`
  is false), then each other field in `view.fields`, label beside value. Fields named in
  `badgeFields` go in the badge row without their labels, so their `render` should draw the badge,
  usually a `<StatusBadge>`, which the table shows too. A field with no value is left out, so a
  computed field needs a `getValue`. A field is drawn with its own `render`, or as the label of the
  element its value is, or as the value itself. DataViews formats a `date` field's value and the
  board does not, so give one a `render`.
- **Links, clicks and drops** are `<Board>`'s: `getItemHref`, `onClickItem`, `dropFor`, `onDrop`,
  `preview` and `linkComponent`, which has to forward its ref. `dropFor` and `onDrop` are given the
  column as the field's value, not as a column key.

`<DataViewsBoardToggle>` is the switch: two compact buttons, Table and Board, the size of the ones
DataViews puts beside its search. DataViews' own `LayoutSwitcher` lists only its built-in layouts,
so the view keeps `type: 'table'`, and the screen holds which of the two shows, in its state or its
address, and renders `<DataViews.Layout />` or `<DataViewsBoard>` to match.

```jsx
const [ layout, setLayout ] = useState( 'table' );
const { data, paginationInfo } = useMemo(
	() => filterSortAndPaginate( companies, view, fields ),
	[ companies, view ]
);

<DataViews
	data={ data }
	fields={ fields }
	view={ view }
	onChangeView={ setView }
	paginationInfo={ paginationInfo }
	defaultLayouts={ { table: {} } }
>
	<div className="dataviews__view-actions">
		<DataViews.Search />
		<DataViews.FiltersToggle />
		<DataViewsBoardToggle value={ layout } onChange={ setLayout } />
		<DataViews.ViewConfig />
	</div>
	<DataViews.FiltersToggled className="dataviews-filters__container" />
	{ 'board' === layout ? (
		<DataViewsBoard
			data={ data }
			fields={ fields }
			view={ view }
			columnField="stage"
			badgeFields={ [ 'waiting' ] }
			getItemHref={ ( company ) => company.href }
		/>
	) : (
		<DataViews.Layout />
	) }
	<DataViews.Footer />
</DataViews>;
```

### Features

`<FeatureList>` says what something does, a line each: an icon, a name and a sentence. It has
no card and no tile around a line, so it can sit on a page or inside a card -- the welcome
screen's grid of bordered tiles is the surface-in-a-surface it replaces. `columns` lays the
lines out in a grid that fills the width it is given; without it they stack.

Each item is `{ key, icon, title, text }`. The icon is decoration, hidden from assistive
technology, so the name has to say what the line is. Titles are `h3` unless `headingLevel`
says otherwise. `<FeatureListCard>` is the short single-column explainer for a sidebar.

## Notices

`<LinchpinNotice>` is the one shape for every message a plugin raises, in its own screens and
in wp-admin's notice area alike: the plugin's mark on a brand tile at the left, the content
beside it, and the actions in a column of their own on the right. The column drops beneath the
content when the notice is too narrow for it — a phone, a sidebar — by a container query on
the notice itself, not the viewport.

Every part of the content is optional, and the point is to give only what the notice needs:

| Prop | What it is | Leave it out when |
| --- | --- | --- |
| `eyebrow` | Who is speaking, small, above the title. | The title or the sentence already says so. "Linchpin" over "Linchpin can handle these updates" is the same word twice. |
| `title` | The point of the notice. | One sentence says everything. |
| `status` | A chip beside the title: *Needs an answer*, *Action needed*. | Nothing is waiting on the reader. |
| children | The detail. | The title is the whole message. |
| `actions` | Buttons, in the right-hand column. | There is nothing to do. |
| `onDismiss` | Shows the dismiss button in the corner. | It must stay until it is answered. |

Tone is never a stripe down one edge. `tone` (`info`, `success`, `warning`, `error`) sets the
chip's colour; `surface="tinted"` also gives the notice the tone's background — use it for a
notice that is waiting on the reader. A plain `error` notice draws its whole border in the
error stroke. `variant="banner"` is the full-bleed strip under a plugin's top bar: no corners,
no side strokes, inset by the frame's gutter.

`icon` is the mark on the tile. It defaults to the Linchpin mark; a plugin passes its own, in
white, and the tile paints it on the brand gradient (`--lp-brand-deep` to `--lp-brand-deep-end`).
`icon={ false }` drops the tile.

```jsx
<LinchpinNotice
	title="Linchpin can handle these updates for you"
	actions={ <Button variant="primary">Ask Linchpin to handle it</Button> }
	onDismiss={ dismiss }
>
	Each update is tested before it is applied.
</LinchpinNotice>

<LinchpinNotice
	variant="banner"
	surface="tinted"
	tone="warning"
	icon={ <img src={ markUrl } alt="" /> }
	title="Mantle is not connected to the API"
	actions={ <Button variant="primary" href={ reconnectUrl }>Reconnect this site</Button> }
	onDismiss={ dismiss }
>
	Monitoring and plugin reporting are switched off until this site reconnects.
</LinchpinNotice>
```

A notice present when the screen renders is read with the screen, so nothing is announced. A
message that appears because of something the reader just did is a snackbar from
`core/notices`, which `<LinchpinNotices>` renders.

### Rendering a notice from PHP

`admin_notices` output renders on every wp-admin screen, most of which load no plugin bundle,
so the notice is also a markup contract with a standalone stylesheet. Compile
`@linchpinagency/ui/notice.scss` (or enqueue `notice.css`) into the stylesheet the plugin loads
admin-wide, and print:

```html
<div class="notice lp-notice is-card is-tone-warning is-tinted is-dismissible">
	<div class="lp-notice__inner">
		<span class="lp-notice__icon" aria-hidden="true"><img src="…/mark-white.svg" alt=""></span>
		<div class="lp-notice__content">
			<p class="lp-notice__eyebrow">…</p>
			<div class="lp-notice__heading">
				<h2 class="lp-notice__title">…</h2>
				<span class="lp-notice__status">…</span>
			</div>
			<div class="lp-notice__body"><p>…</p></div>
		</div>
		<div class="lp-notice__actions"><a class="button button-primary" href="…">…</a></div>
	</div>
</div>
```

Leave out any part the notice doesn't need. `notice` is core's class and keeps core's handling:
the notice moves under the screen's heading, and with `is-dismissible` core appends its own
dismiss button, which the stylesheet puts in the corner. A notice that renders its own
`.notice-dismiss` (one posting a form, say) adds `has-dismiss` instead, so core doesn't add a
second. wp-admin's `.button-primary` takes the brand's primary colour, and other `.button`s are
outlined in it.

Outside a frame nothing sets `--lp-brand-*`, so a PHP notice paints in Linchpin's palette
unless the plugin sets them on its notices:

```scss
.lp-notice.is-brand-mantle {
	--lp-brand-primary: #c900ae;
	--lp-brand-deep: #c900ae;
	--lp-brand-deep-end: #7d58c6;
}
```

## Sidebar cards

| Export | Owns | Takes copy? |
| --- | --- | --- |
| `<FeatureListCard>` | A short explainer list, each line with an icon. | Yes — it is the plugin's own explanation. |
| `<HelpCard>` | Where to get help. | Yes — support routing genuinely differs per plugin. |
| `<AboutLinchpinCard>` | Who makes this. | **No.** |
| `<AboutLinchpinPage>` | The standard About Linchpin page. | **No.** |

## Primitives

| Export | Notes |
| --- | --- |
| `<LinchpinLogo>` | Two variants — `full` (the lockup) and `mark` (the brandmark) — and the brand's four tones: `primary`, `on-dark`, `white` and `black`. A fifth, `mono`, paints in `currentColor` for the top bar, whose colour the plugin chose. Artwork is generated from the brand file, so there is no SVGR loader and no runtime `plugin_url` lookup. **There is no recolouring hook** — see [the brand contract](../development/brand.md). |
| `<VersionBadge>` | Adds the `v`, once. Renders nothing without a version. |

## Helpers

| Export | Notes |
| --- | --- |
| `defineBrand()` | Validates and freezes a brand. See [the brand contract](../development/brand.md). |
| `brandStyle()` | A brand as `--lp-brand-*` custom properties. |
| `linchpinLinks()` | The standard links, UTM-tagged with the plugin slug. |
| `useAdminContext()` | Identity, brand and links from the nearest frame. |
| `usePlatformStatus()` | Polls status.linchpin.com. Opt-in; any monitor down reads as `down`, and a failed request or a summary without a `down` count as `unknown`, never `down`. |
| `sectionNavigation()` | Builds `Page`'s `navigation` config, varying one query argument and keeping the rest of the URL, or only what `keep` names. |
| `currentSection()` | Which section the URL asks for, falling back to the first. |
| `adminUrl()` | An address on this screen (or another, with `path`) carrying only the arguments named. See [A page per record](#a-page-per-record-without-a-reload). |
| `isSameScreen()` | Whether an address is the screen already loaded: same file, same `page`. |
| `useAdminLocation()`, `useNavigate()` | The current address, and a function that follows one. Under `<AdminRouter>`, both stay on the screen when they can. |
| `LINCHPIN_COLORS`, `colorVar()`, `colorVars()` | The agency palette, and the `--lp-color-*` properties that carry it. |
| `aboutBlurb()`, `aboutPageCopy()` | The agency copy, read-only. |
