import { readFileSync, writeFileSync } from 'fs';
import Papa from 'papaparse';
import slugify from '@sindresorhus/slugify';

interface CsvRow {
	type: string;
	term: string;
	link: string;
	related: string;
	acronym: string;
	synonyms: string;
	explanation: string;
	tags: string;
	short_description: string;
	priority: string;
	updated: string;
}

const csv = readFileSync('src/lib/data/AI Glossary.csv', 'utf-8');
const { data } = Papa.parse<CsvRow>(csv, { header: true, skipEmptyLines: true });

const glossary = data
	.filter((row) => row.term && row.term.trim() !== '')
	.map((row) => ({
		slug: slugify(row.term, { lowercase: true }),
		term: row.term.trim(),
		type: row.type?.trim() || '',
		acronym: row.acronym?.trim() || '',
		synonyms: row.synonyms?.trim() || '',
		explanation: row.explanation?.trim() || '',
		link: row.link?.trim() || '',
		related: row.related?.trim() || '',
		tags: row.tags?.trim() || '',
		short_description: row.short_description?.trim() || '',
		priority: parseInt(row.priority) || 0,
		updated: row.updated?.trim() || ''
	}));

writeFileSync('src/lib/data/glossary.json', JSON.stringify(glossary, null, 2));
console.log(`Wrote ${glossary.length} entries to src/lib/data/glossary.json`);
