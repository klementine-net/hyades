import { defineConfig } from 'vite';

/* The plain-DOM example of Hyades' tabs (`pnpm dev` at the repo root). */
export default defineConfig({
	root: import.meta.dirname,
	server: { port: 5193, strictPort: true }
});
