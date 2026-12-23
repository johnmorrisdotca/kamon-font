// Made by vite.config.ts: each crest's character and names, so the embed page does not carry the whole catalogue.
declare module "virtual:embed-crests" {
  const crests: Record<string, [character: string, en: string, ja: string]>;
  export default crests;
}
