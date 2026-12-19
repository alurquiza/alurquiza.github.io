// The address is the link text, so it also works on paper.
export const linkText = (href: string) => href.replace(/^(mailto:|https:\/\/(www\.)?)/, '').replace(/\/$/, '');
