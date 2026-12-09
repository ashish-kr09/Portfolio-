/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional GitHub token for higher API rate limits. See .env.example */
  readonly VITE_GITHUB_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
