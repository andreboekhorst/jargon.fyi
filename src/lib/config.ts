import { env } from '$env/dynamic/public';

export const SITE_URL = (env.PUBLIC_SITE_URL ?? 'https://jargon.fyi').replace(/\/$/, '');
export const SITE_NAME = env.PUBLIC_SITE_NAME ?? 'jargon.fyi';
