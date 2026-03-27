import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://raopifqcjtufcvoyfpfb.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJhb3BpZnFjanR1ZmN2b3lmcGZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1OTM4ODQsImV4cCI6MjA4NzE2OTg4NH0.1iTtqJHHreMGt4MSYnc8lGiWCcGdR1mtXFpUk6RNpwk";

export const supabase = createClient(supabaseUrl, supabaseKey);