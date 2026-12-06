import { defineConfig } from 'vite';

/* Hyades' demo, in plain DOM (`pnpm dev` at the repo root). */
export default defineConfig({
	root: import.meta.dirname,
	server: { port: 5193, strictPort: true }
});
