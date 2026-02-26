import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://tchumqyvjhflveiyftpf.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRjaHVtcXl2amhmbHZlaXlmdHBmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1ODI1OTMsImV4cCI6MjA4NTE1ODU5M30.1XstT8OsTeuNdV4fCaDJr8GKsAOTk6yGJ_Mcp7gV_Mk";

export const supabase = createClient(supabaseUrl, supabaseKey);
