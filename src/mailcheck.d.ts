// LEGACY since 2026-11-24: old operator portal. Still works for existing
// operators, but it is being replaced by the paid listing flow (/list and
// /my-courts). Do not build on this file. Register: LEGACY.md at the repo root.

declare module "mailcheck" {
  interface Suggestion {
    address: string;
    domain: string;
    full: string;
  }
  interface RunOptions {
    email: string;
    suggested: (suggestion: Suggestion) => void;
    empty: () => void;
    domains?: string[];
    secondLevelDomains?: string[];
    topLevelDomains?: string[];
  }
  const Mailcheck: {
    run: (opts: RunOptions) => void;
  };
  export = Mailcheck;
}

declare module "disposable-email-domains" {
  const domains: string[];
  export default domains;
}
