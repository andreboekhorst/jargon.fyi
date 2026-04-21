import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Papa from 'papaparse';
import type { GlossaryEntry, TermCategory, TermType } from '$lib/data/types.js';
import sectionsMeta from '$lib/data/sections.json' with { type: 'json' };

export type SectionMeta = {
	slug: string;
	title: string;
	description: string | null;
};

type CsvRow = {
	slug: string;
	term: string;
	type: string;
	category: string;
	acronym: string;
	synonyms: string;
	related: string;
	tags: string;
	explanation: string;
	short_description: string;
	link: string;
	priority: string;
	updated: string;
};

const normalizeType = (t: string): TermType => {
	const v = t.trim();
	return v === 'Tool' || v === 'Resource' ? v : 'Term';
};

const normalizeCategory = (c: string): TermCategory | '' => {
	const v = c.trim().toLowerCase();
	return v === 'fashion' || v === 'tech' || v === 'business' ? v : '';
};

const toEntry = (r: CsvRow): GlossaryEntry => ({
	slug: r.slug.trim(),
	term: r.term.trim(),
	type: normalizeType(r.type),
	category: normalizeCategory(r.category),
	acronym: r.acronym?.trim() ?? '',
	synonyms: r.synonyms?.trim() ?? '',
	explanation: r.explanation ?? '',
	link: r.link?.trim() ?? '',
	related: r.related?.trim() ?? '',
	tags: r.tags?.trim() ?? '',
	short_description: r.short_description ?? '',
	priority: Number.parseInt(r.priority, 10) || 0,
	updated: r.updated?.trim() ?? ''
});

const termsCache = new Map<string, GlossaryEntry[]>();

function loadSectionTerms(sectionSlug: string): GlossaryEntry[] {
	const cached = termsCache.get(sectionSlug);
	if (cached) return cached;

	const csvPath = resolve('src/lib/data', `${sectionSlug}.csv`);
	let csv: string;
	try {
		csv = readFileSync(csvPath, 'utf8');
	} catch {
		termsCache.set(sectionSlug, []);
		return [];
	}

	const parsed = Papa.parse<CsvRow>(csv, { header: true, skipEmptyLines: true });
	const entries = parsed.data
		.filter((r) => r.slug?.trim() && r.term?.trim())
		.map(toEntry)
		.sort((a, b) => a.slug.localeCompare(b.slug));

	termsCache.set(sectionSlug, entries);
	return entries;
}

export async function getSection(sectionSlug: string): Promise<SectionMeta | null> {
	const meta = (sectionsMeta as SectionMeta[]).find((s) => s.slug === sectionSlug);
	return meta ?? null;
}

export async function getSectionTerms(sectionSlug: string): Promise<GlossaryEntry[]> {
	return loadSectionTerms(sectionSlug);
}

export async function getSectionTerm(
	sectionSlug: string,
	termSlug: string
): Promise<GlossaryEntry | null> {
	const terms = loadSectionTerms(sectionSlug);
	return terms.find((t) => t.slug === termSlug) ?? null;
}
