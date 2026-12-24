export function omitPerfectCategoryIssues<T extends { score?: number | null; issues?: unknown[] }>(categories: T[]): T[] {
  return categories.map(category => category.score === 100 ? { ...category, issues: [] } : category);
}