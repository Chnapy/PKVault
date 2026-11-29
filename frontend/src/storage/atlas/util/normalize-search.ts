/** Case and accents insensitive form of a text, for searching. */
export const normalizeSearch = (value: string) => value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
