interface ImportMetaEnv {
  /** "true" only for the public production build. Anything else = noindex everywhere. */
  readonly PUBLIC_ALLOW_INDEXING?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
