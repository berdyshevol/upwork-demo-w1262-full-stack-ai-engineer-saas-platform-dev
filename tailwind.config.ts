// Tailwind v4 reads its config from app/globals.css (@import "tailwindcss").
// This file is kept for editors and tooling that look for it.
import type { Config } from 'tailwindcss';

export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'] } satisfies Config;
