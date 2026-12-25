/** A greeting with the first name at the end, or without it when we do not know the name. */
export const withName = (words: string, firstName: string): string =>
  firstName ? `${words}, ${firstName}` : words;
