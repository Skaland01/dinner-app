import type { PostgrestError } from '@supabase/supabase-js';
import type { Household, HouseholdMember, Profile } from '@/services/supabase';
import { supabase } from '@/services/supabase';

function mapError(error: PostgrestError): string {
  if (error.message.toLowerCase().includes('network')) {
    return 'Nettverksfeil. Prøv igjen.';
  }
  return 'Kunne ikke oppdatere husstanden. Prøv igjen.';
}

function mapRpcError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('not authenticated')) {
    return 'Du må være innlogget.';
  }
  if (m.includes('household not found') || m.includes('invalid invite')) {
    return 'Ugyldig invitasjonskode.';
  }
  if (m.includes('household name')) {
    return 'Gi husstanden et navn.';
  }
  return 'Noe gikk galt. Prøv igjen.';
}

export async function createHousehold(name: string): Promise<Household> {
  const { data: id, error } = await supabase.rpc('create_household_with_owner', {
    p_name: name.trim(),
  });
  if (error) {
    throw new Error(mapRpcError(error.message));
  }
  if (!id) {
    throw new Error('Kunne ikke opprette husstand.');
  }
  const household = await fetchHouseholdById(id);
  if (!household) {
    throw new Error('Kunne ikke hente ny husstand.');
  }
  return household;
}

export async function joinHousehold(inviteCode: string): Promise<Household> {
  const { data: id, error } = await supabase.rpc('join_household_by_code', {
    p_invite_code: inviteCode.trim(),
  });
  if (error) {
    throw new Error(mapRpcError(error.message));
  }
  if (!id) {
    throw new Error('Kunne ikke bli med i husstanden.');
  }
  const household = await fetchHouseholdById(id);
  if (!household) {
    throw new Error('Kunne ikke hente husstanden.');
  }
  return household;
}

async function fetchHouseholdById(id: string): Promise<Household | null> {
  const { data, error } = await supabase.from('households').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw new Error(mapError(error));
  }
  return data;
}

/** Første husstand brukeren er medlem av (appen forutsetter én aktiv husstand i UI). */
export async function fetchMyHousehold(): Promise<Household | null> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session?.user?.id) {
    return null;
  }
  const userId = sessionData.session.user.id;

  const { data, error } = await supabase
    .from('household_members')
    .select('household:households(*)')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(mapError(error));
  }

  const row = data as { household: Household | Household[] | null } | null;
  if (!row?.household) {
    return null;
  }
  const h = Array.isArray(row.household) ? row.household[0] : row.household;
  return h ?? null;
}

export type HouseholdMemberWithProfile = HouseholdMember & {
  profile: Pick<Profile, 'display_name' | 'email' | 'avatar_emoji'> | null;
};

export async function fetchHouseholdMembers(
  householdId: string
): Promise<HouseholdMemberWithProfile[]> {
  const { data: members, error } = await supabase
    .from('household_members')
    .select('household_id, user_id, role, joined_at')
    .eq('household_id', householdId)
    .order('joined_at', { ascending: true });

  if (error) {
    throw new Error(mapError(error));
  }

  const list = members ?? [];
  if (list.length === 0) {
    return [];
  }

  const ids = list.map((m) => m.user_id);
  const { data: profiles, error: profileError } = await supabase
    .from('profiles')
    .select('id, display_name, email, avatar_emoji')
    .in('id', ids);

  if (profileError) {
    throw new Error(mapError(profileError));
  }

  const profileById = new Map(
    (profiles ?? []).map((p) => [
      p.id,
      {
        display_name: p.display_name,
        email: p.email,
        avatar_emoji: p.avatar_emoji,
      } satisfies Pick<Profile, 'display_name' | 'email' | 'avatar_emoji'>,
    ])
  );

  return list.map((m) => ({
    household_id: m.household_id,
    user_id: m.user_id,
    role: m.role,
    joined_at: m.joined_at,
    profile: profileById.get(m.user_id) ?? null,
  }));
}

export async function leaveHousehold(householdId: string): Promise<void> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session?.user?.id) {
    throw new Error('Du må være innlogget.');
  }
  const userId = sessionData.session.user.id;

  const { error } = await supabase
    .from('household_members')
    .delete()
    .eq('household_id', householdId)
    .eq('user_id', userId);

  if (error) {
    throw new Error(mapError(error));
  }
}
