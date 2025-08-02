export interface DatabaseFeatureOptions {
  tableName: string;
  columns: Record<string, string>; // ✅ added columns
}
