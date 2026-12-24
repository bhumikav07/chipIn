
import { supabase } from "@/lib/supabaseClient";

// Register a new user
export async function signUp(
  fullName: string,
  email: string,
  password: string
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: fullName,
      },
      emailRedirectTo: window.location.origin,
    },
  });

  if (error) throw error;

  return data;
}

// Login
export async function signIn(
  email: string,
  password: string
) {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) throw error;

  return data;
}

// Logout
export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

// Get current session
export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  return data.session;
}

// Listen for authentication changes
export function onAuthStateChange(
  callback: Parameters<
    typeof supabase.auth.onAuthStateChange
  >[0]
) {
  return supabase.auth.onAuthStateChange(callback);
}

// Request password reset email
export async function forgotPassword(email: string) {
  const { data, error } =
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

  if (error) throw error;

  return data;
}

// Update password after reset
export async function resetPassword(password: string) {
  const { data, error } = await supabase.auth.updateUser({
    password,
  });

  if (error) throw error;

  return data;
}
