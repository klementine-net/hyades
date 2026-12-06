import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import * as optical from '../src/optical/index.ts';
import * as tabs from '../src/tabs/index.ts';

/*
 * The package as a whole: its tools, what each offers by name, and that it stands alone.
 * Headless means a tool's source imports nothing but its own files, and the package depends
 * on nothing.
 */

// Every tool of the set, with the names its entry offers. A name here is a promise to whoever
// imports it: add to a list, never rename in it.
const tools: Record<string, { entry: object; names: string[] }> = {
	optical: {
		entry: optical,
		names: ['NONE', 'PULL', 'block', 'combined', 'inked', 'missing', 'offset', 'shifted', 'weighed']
	},
	tabs: {
		entry: tabs,
		names: [
			'SLOP',
			'activated',
			'aside',
			'dragged',
			'moved',
			'nudge',
			'pressed',
			'shifted',
			'stepped'
		]
	}
};

const src = new URL('../src/', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('each tool is a folder of the source and an entry of the package, and nothing else is', () => {
	const names = Object.keys(tools).sort();
	const found = readdirSync(src, { withFileTypes: true });
	const folders = found.filter((f) => f.isDirectory()).map((f) => f.name);
	assert.deepEqual(folders.sort(), names);
	// No file lies beside the tools' folders: the package has no entry of its own.
	const files = found.filter((f) => !f.isDirectory()).map((f) => f.name);
	assert.deepEqual(files, []);

	const entries = names.map((name) => [
		`./${name}`,
		{ types: `./dist/${name}/index.d.ts`, default: `./dist/${name}/index.js` }
	]);
	assert.deepEqual(pkg.exports, {
		...Object.fromEntries(entries),
		'./package.json': './package.json'
	});
});

test('a tool offers these names, and no others', () => {
	for (const [name, tool] of Object.entries(tools))
		assert.deepEqual(Object.keys(tool.entry).sort(), tool.names, name);
});

test("nothing in a tool's source reaches outside its folder", () => {
	for (const name of Object.keys(tools)) {
		const dir = new URL(`${name}/`, src);
		const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) =>
			/\.(ts|js)$/.test(f)
		);
		assert.ok(files.includes('index.ts'), `${name} has no index.ts`);
		for (const file of files) {
			const source = readFileSync(new URL(file, dir), 'utf8');
			const imports = [...source.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map(
				(m) => m[1]
			);
			// Only its own neighbours: no framework, no package, nothing of Node's, no other tool.
			for (const from of imports)
				assert.match(from, /^\.\/[\w.-]+\.ts$/, `${name}/${file} imports ${from}`);
		}
	}
});

test('the package depends on nothing when it runs', () => {
	assert.equal(pkg.dependencies, undefined);
	assert.equal(pkg.peerDependencies, undefined);
	assert.equal(pkg.optionalDependencies, undefined);
});
