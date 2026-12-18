
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const config = window.PARKS_SUPABASE_CONFIG;

if (!config?.url || !config?.publishableKey) {
  throw new Error("Supabase configuration is missing.");
}

export const supabase = createClient(
  config.url,
  config.publishableKey
);

// Sign in
export async function login(identifier, password) {
  const loginEmail = identifier.includes("@")
    ? identifier.trim().toLowerCase()
    : `${identifier.trim().toLowerCase()}@staff.parks.invalid`;

  const { data, error } = await supabase.auth.signInWithPassword({
    email: loginEmail,
    password
  });

  if (error) throw error;

  return await getUserProfile(data.user.id);
}
// Get signed-in user's role
export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, role")
    .eq("id", userId)
    .single();

  if (error) throw error;

  return data;
}

// Check current session
export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) return null;

  return await getUserProfile(data.user.id);
}

// Sign out
export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

// Invite a staff member
export async function createStaffAccount(username, password) {
  const profile = await getCurrentUser();

  if (
    !profile ||
    !["website_owner", "head_of_management"].includes(profile.role)
  ) {
    throw new Error("You are not authorized to create staff accounts.");
  }

  const { data, error } = await supabase.functions.invoke(
    "create-staff-account",
    {
      body: { username, password }
    }
  );

  if (error) throw error;
  if (data?.error) throw new Error(data.error);

  return data;
}
  const profile = await getCurrentUser();

  if (
    !profile ||
    !["website_owner", "head_of_management"].includes(profile.role)
  ) {
    throw new Error("You are not authorized to invite staff.");
  }

  const { data, error } = await supabase.functions.invoke(
    "create-staff-account",
    {
      body: { email }
    }
  );

  if (error) throw error;
  if (data?.error) throw new Error(data.error);

  return data;
}
