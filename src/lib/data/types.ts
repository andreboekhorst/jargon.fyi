export type TermType = 'Tool' | 'Term' | 'Resource';
export type TermCategory = 'fashion' | 'tech' | 'business';

export interface GlossaryEntry {
	slug: string;
	term: string;
	type: TermType;
	category: TermCategory | '';
	acronym: string;
	synonyms: string;
	explanation: string;
	link: string;
	related: string;
	tags: string;
	short_description: string;
	priority: number;
	updated: string;
}
