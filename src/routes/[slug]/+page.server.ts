import { error } from '@sveltejs/kit';
import { getSectionTerm, getSectionTerms } from '$lib/server/terms.js';
import type { EntryGenerator, PageServerLoad } from './$types.js';

const SECTION = 'fashion-tech';

export const entries: EntryGenerator = async () => {
	const terms = await getSectionTerms(SECTION);
	return terms.filter((t) => t.slug).map((t) => ({ slug: t.slug }));
};

export const load: PageServerLoad = async ({ params }) => {
	const entry = await getSectionTerm(SECTION, params.slug);
	if (!entry) throw error(404, 'Term not found');
	return { entry };
};
