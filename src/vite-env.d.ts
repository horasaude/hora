/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_WHATSAPP_NUMERO?: string
  /** '1' liga a entrada com código no WhatsApp em /entrar. */
  readonly VITE_ENTRAR_WHATSAPP?: string
}
