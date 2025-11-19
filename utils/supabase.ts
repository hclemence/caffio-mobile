import { createClient } from '@supabase/supabase-js';
import 'expo-sqlite/localStorage/install';

const supabaseUrl = "https://oepbussiqjaadmtcowjd.supabase.co";
const supabasePublishableKey = "sb_publishable_DfCzt-7bUEJDoodmMEFqdw_RDTP2gvj";

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
