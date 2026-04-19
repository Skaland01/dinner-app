import type { AuthError, Session, User } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase';

function mapAuthError(error: AuthError): string {
  const msg = error.message.toLowerCase();
  if (msg.includes('invalid login') || msg.includes('invalid credentials')) {
    return 'Ugyldig e-post eller passord.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Bekreft e-posten din før du logger inn.';
  }
  if (msg.includes('user already registered')) {
    return 'Denne e-postadressen er allerede registrert.';
  }
  if (msg.includes('password')) {
    return 'Passordet oppfyller ikke kravene.';
  }
  if (msg.includes('network') || msg.includes('fetch')) {
    return 'Nettverksfeil. Sjekk tilkoblingen og prøv igjen.';
  }
  return 'Noe gikk galt. Prøv igjen.';
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<{ session: Session; user: User }> {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    throw new Error(mapAuthError(error));
  }
  if (!data.session || !data.user) {
    throw new Error('Kunne ikke fullføre innlogging.');
  }
  return { session: data.session, user: data.user };
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<{ session: Session | null; user: User | null }> {
  const trimmedName = displayName.trim();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { display_name: trimmedName },
    },
  });
  if (error) {
    throw new Error(mapAuthError(error));
  }
  return {
    session: data.session,
    user: data.user,
  };
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error('Kunne ikke logge ut. Prøv igjen.');
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
  if (error) {
    throw new Error(mapAuthError(error));
  }
}
