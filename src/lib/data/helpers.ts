import type { GlossaryEntry } from './types.js';

export function sortedGlossary(entries: GlossaryEntry[]): GlossaryEntry[] {
	return [...entries].sort((a, b) => a.slug.localeCompare(b.slug));
}

export function filterByTypes(entries: GlossaryEntry[], types: string[]): GlossaryEntry[] {
	return entries.filter((e) => types.includes(e.type));
}

export function filterByCategories(
	entries: GlossaryEntry[],
	categories: string[]
): GlossaryEntry[] {
	return entries.filter((e) => categories.includes(e.category));
}
