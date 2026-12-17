/*
 * Public runtime configuration only.
 * Copy config.example.js over this file after creating the Supabase project.
 * The anon key is designed for browser use; RLS remains the security boundary.
 */
window.CARD_ADVISOR_CONFIG = window.CARD_ADVISOR_CONFIG || {
  supabaseUrl: "",
  supabaseAnonKey: "",
  appUrl: window.location.origin === "null" ? "" : new URL(".", window.location.href).href
};
