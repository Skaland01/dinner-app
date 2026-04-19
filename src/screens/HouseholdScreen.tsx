import { useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Divider, EmptyState, Input, ListItem } from '@/components';
import { logout as logoutApi } from '@/services/authService';
import { useProfile } from '@/hooks/useProfile';
import { useHousehold } from '@/hooks/useHousehold';
import { useAuthStore, resetDomainStores } from '@/store';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

export default function HouseholdScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const {
    household,
    members,
    createHousehold,
    joinHousehold,
    leaveHousehold,
  } = useHousehold();

  const [mode, setMode] = useState<'none' | 'create' | 'join'>('none');
  const [houseName, setHouseName] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  const initials = profile?.display_name?.trim()
    ? profile.display_name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase()
    : '?';

  const handleLogout = () => {
    Alert.alert('Logge ut?', '', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Logg ut',
        style: 'destructive',
        onPress: async () => {
          await logoutApi();
          resetDomainStores();
          useAuthStore.getState().reset();
          router.replace('/login');
        },
      },
    ]);
  };

  const handleLeave = () => {
    Alert.alert('Forlate husstand?', '', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Forlat',
        style: 'destructive',
        onPress: async () => {
          try {
            await leaveHousehold();
          } catch {
            /* feil fra hook */
          }
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.profileCard}>
        <View style={styles.avatarLg}>
          <Text style={styles.avatarLgText}>{initials}</Text>
        </View>
        <Text style={styles.profileName}>{profile?.display_name ?? '—'}</Text>
        <Text style={styles.profileEmail}>{profile?.email ?? ''}</Text>
        <Button
          title="Rediger profil"
          variant="secondary"
          onPress={() => Alert.alert('Kommer snart', 'Profilredigering kommer i en senere versjon.')}
        />
      </View>

      <Divider spacing={Spacing.lg} />

      {!household ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Husstand</Text>
          <EmptyState
            icon="🏠"
            title="Ingen husstand ennå"
            message="Opprett en ny husstand eller bli med med en kode."
          />
          <View style={styles.rowGap}>
            <Button title="Opprett husstand" onPress={() => setMode(mode === 'create' ? 'none' : 'create')} />
            <Button
              title="Bli med"
              variant="secondary"
              onPress={() => setMode(mode === 'join' ? 'none' : 'join')}
            />
          </View>
          {mode === 'create' ? (
            <View style={styles.form}>
              <Input label="Navn på husstand" value={houseName} onChangeText={setHouseName} />
              <Button
                title="Opprett"
                onPress={async () => {
                  await createHousehold(houseName);
                  setHouseName('');
                  setMode('none');
                }}
                disabled={houseName.trim().length < 1}
              />
            </View>
          ) : null}
          {mode === 'join' ? (
            <View style={styles.form}>
              <Input label="Invitasjonskode" value={inviteCode} onChangeText={setInviteCode} autoCapitalize="characters" />
              <Button
                title="Bli med"
                onPress={async () => {
                  await joinHousehold(inviteCode);
                  setInviteCode('');
                  setMode('none');
                }}
                disabled={inviteCode.trim().length !== 6}
              />
            </View>
          ) : null}
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{household.name}</Text>
          <Text style={styles.memberCount}>{members.length} medlemmer</Text>
          <View style={styles.avatarStack}>
            {members.slice(0, 5).map((m, i) => (
              <View key={m.user_id} style={[styles.stackCircle, { marginLeft: i === 0 ? 0 : -8 }]}>
                <Text style={styles.stackText}>
                  {(m.profile?.display_name ?? '?').slice(0, 1).toUpperCase()}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.codePanel}>
            <Text style={styles.codeLabel}>Invitasjonskode</Text>
            <Text style={styles.codeValue}>{household.invite_code}</Text>
            <Button
              title="Del kode"
              variant="secondary"
              onPress={() => {
                void Share.share({ message: `Bli med i ${household.name} på MatPlan! Kode: ${household.invite_code}` });
              }}
            />
          </View>
          <Text style={styles.subHead}>Medlemmer</Text>
          {members.map((m) => (
            <ListItem
              key={m.user_id}
              title={m.profile?.display_name ?? 'Bruker'}
              subtitle={m.profile?.email ?? undefined}
            />
          ))}
        </View>
      )}

      <Divider spacing={Spacing.lg} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fremtidige funksjoner</Text>
        <View style={styles.roadRow}>
          <Text style={styles.roadText}>Handleliste</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Kommer snart</Text>
          </View>
        </View>
        <View style={styles.roadRow}>
          <Text style={styles.roadText}>AI-næringsanalyse</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Kommer snart</Text>
          </View>
        </View>
        <View style={styles.roadRow}>
          <Text style={styles.roadText}>Oppskriftskanal</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Kommer snart</Text>
          </View>
        </View>
      </View>

      <Divider spacing={Spacing.lg} />

      <View style={styles.section}>
        {household ? (
          <Button title="Forlat husstand" variant="danger" onPress={handleLeave} />
        ) : null}
        <View style={styles.logoutWrap}>
          <Button title="Logg ut" variant="tertiary" onPress={handleLogout} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: Spacing.xxl,
  },
  profileCard: {
    alignItems: 'center',
    padding: Spacing.pagePadding,
    paddingTop: Spacing.lg,
  },
  avatarLg: {
    width: Layout.avatarMd,
    height: Layout.avatarMd,
    borderRadius: Layout.avatarMd / 2,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLgText: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.xl,
    color: Colors.primary,
  },
  profileName: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.lg,
    color: Colors.textDarkest,
  },
  profileEmail: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textMid,
    marginBottom: Spacing.md,
  },
  section: {
    paddingHorizontal: Spacing.pagePadding,
  },
  sectionTitle: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.lg,
    color: Colors.textDarkest,
  },
  memberCount: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
  rowGap: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  form: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  avatarStack: {
    flexDirection: 'row',
    marginTop: Spacing.md,
  },
  stackCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryMid,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  stackText: {
    fontFamily: FontFamily.interBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  codePanel: {
    marginTop: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: Colors.surface2,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  codeLabel: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
  codeValue: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxxl,
    letterSpacing: 4,
    color: Colors.textDarkest,
  },
  subHead: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.base,
    color: Colors.textDarkest,
  },
  roadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  roadText: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    color: Colors.textDarkest,
  },
  badge: {
    backgroundColor: Colors.warningLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  badgeText: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.xs,
    color: Colors.warning,
  },
  logoutWrap: {
    marginTop: Spacing.md,
  },
});
