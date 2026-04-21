import { getSectionTerms } from '$lib/server/terms.js';
import { SITE_URL } from '$lib/config.js';
import type { RequestHandler } from './$types.js';

export const prerender = true;

const SITE = SITE_URL;
const SECTION = 'fashion-tech';

export const GET: RequestHandler = async ({ setHeaders }) => {
	const terms = await getSectionTerms(SECTION);

	const urls: { loc: string; lastmod?: string }[] = [
		{ loc: `${SITE}/` },
		...terms.map((t) => ({
			loc: `${SITE}/${t.slug}`,
			lastmod: t.updated || undefined
		}))
	];

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		({ loc, lastmod }) =>
			`\t<url>\n\t\t<loc>${loc}</loc>${lastmod ? `\n\t\t<lastmod>${lastmod}</lastmod>` : ''}\n\t</url>`
	)
	.join('\n')}
</urlset>`;

	setHeaders({
		'content-type': 'application/xml',
		'cache-control': 'max-age=0, s-maxage=3600'
	});

	return new Response(xml);
};
