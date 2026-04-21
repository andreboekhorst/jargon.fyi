import { getSection, getSectionTerms } from '$lib/server/terms.js';
import type { LayoutServerLoad } from './$types.js';

const SECTION = 'fashion-tech';

export const load: LayoutServerLoad = async () => {
	const [section, terms] = await Promise.all([getSection(SECTION), getSectionTerms(SECTION)]);
	return { terms, section };
};
