/**
 * Pragmatic drag and drop's element adapter, from its CommonJS build.
 *
 * The package publishes each entry point as a folder with a package.json of its
 * own and no `exports` map. A bundler follows that, but Node's ESM resolver will
 * not load a folder, and `npm run verify:esm` imports this package under Node.
 * The CommonJS build is a file Node can import, and webpack (through
 * wp-scripts) and Vite bundle it as they would the ESM one. The path is the
 * package's build layout rather than its public entry point, so check it on a
 * major release.
 */
export {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from '@atlaskit/pragmatic-drag-and-drop/dist/cjs/entry-point/element/adapter.js';
