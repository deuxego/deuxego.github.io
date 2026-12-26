/** True once src/pages/uk.astro exists. Then the home page links to it and both pages name each other for search engines. */
export const ukrainian = Object.keys(import.meta.glob('./pages/uk.astro')).length > 0;
