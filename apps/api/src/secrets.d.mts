export function analyzeSecrets(text: string): { blocked: boolean; types: string[]; describesAuthProblem: boolean };
export function describesAuthProblem(folded: string): boolean;
export function redactSecrets(text: string): string;
