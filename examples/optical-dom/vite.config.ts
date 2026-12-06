import { defineConfig } from 'vite';

/* The plain-DOM example of Hyades' optical tool (`pnpm dev` at the repo root). */
export default defineConfig({
	root: import.meta.dirname,
	server: { port: 5194, strictPort: true }
});
