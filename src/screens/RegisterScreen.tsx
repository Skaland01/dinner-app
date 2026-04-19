import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Button, Input } from '@/components';
import { registerWithEmail } from '@/services/authService';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [nameBlurred, setNameBlurred] = useState(false);
  const [emailBlurred, setEmailBlurred] = useState(false);
  const [passwordBlurred, setPasswordBlurred] = useState(false);
  const [confirmBlurred, setConfirmBlurred] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameError =
    nameBlurred && name.trim().length > 0 && name.trim().length < 2
      ? 'Navn må ha minst 2 tegn.'
      : undefined;
  const emailError =
    emailBlurred && email.trim().length > 0 && !email.includes('@')
      ? 'Oppgi en gyldig e-postadresse.'
      : undefined;
  const passwordError =
    passwordBlurred && password.length > 0 && password.length < 6
      ? 'Passord må ha minst 6 tegn.'
      : undefined;
  const confirmError =
    confirmBlurred &&
    confirm.length > 0 &&
    confirm !== password
      ? 'Passordene er ikke like.'
      : undefined;

  const canSubmit =
    name.trim().length >= 2 &&
    email.includes('@') &&
    password.length >= 6 &&
    password === confirm &&
    terms;

  const handleRegister = async () => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      await registerWithEmail(email, password, name.trim());
      router.replace('/login');
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Kunne ikke opprette konto.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tilbake"
          onPress={() => router.back()}
          style={styles.back}
        >
          <Text style={styles.backText}>←</Text>
        </Pressable>

        <Text style={styles.title} accessibilityRole="header">
          Opprett konto
        </Text>
        <Text style={styles.subtitle}>Lag en konto for å komme i gang</Text>

        {submitError ? (
          <Text style={styles.submitErr} accessibilityRole="alert">
            {submitError}
          </Text>
        ) : null}

        <Input
          label="Fullt navn"
          value={name}
          onChangeText={setName}
          onBlur={() => setNameBlurred(true)}
          error={nameError}
        />
        <View style={styles.gap}>
          <Input
            label="E-post"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            onBlur={() => setEmailBlurred(true)}
            error={emailError}
          />
        </View>
        <View style={styles.gap}>
          <Input
            label="Passord"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            onBlur={() => setPasswordBlurred(true)}
            error={passwordError}
          />
        </View>
        <View style={styles.gap}>
          <Input
            label="Gjenta passord"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            onBlur={() => setConfirmBlurred(true)}
            error={confirmError}
          />
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: terms }}
          onPress={() => setTerms((t) => !t)}
          style={styles.termsRow}
        >
          <View style={[styles.checkbox, terms && styles.checkboxOn]}>
            {terms ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={styles.termsText}>
            Jeg godtar vilkårene for bruk og personvern.
          </Text>
        </Pressable>

        <View style={styles.btn}>
          <Button
            title="Opprett konto"
            onPress={handleRegister}
            disabled={!canSubmit}
            isLoading={submitting}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/login')}
          style={styles.loginRow}
        >
          <Text style={styles.loginMuted}>Har du allerede konto? </Text>
          <Text style={styles.loginBold}>Logg inn</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scroll: {
    paddingHorizontal: Spacing.pagePadding,
    paddingBottom: Spacing.xxl,
    paddingTop: Spacing.lg,
  },
  back: {
    marginBottom: Spacing.md,
    minHeight: Layout.minTouchTarget,
    justifyContent: 'center',
  },
  backText: {
    fontSize: FontSize.xl,
    color: Colors.textDarkest,
  },
  title: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxl,
    lineHeight: LineHeight.xxl,
    color: Colors.textDarkest,
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    color: Colors.textMid,
    marginBottom: Spacing.lg,
  },
  submitErr: {
    fontFamily: FontFamily.interMedium,
    fontSize: FontSize.sm,
    color: Colors.error,
    marginBottom: Spacing.md,
  },
  gap: {
    marginTop: Spacing.md,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.borderDark,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  checkboxOn: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkmark: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  termsText: {
    flex: 1,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    lineHeight: LineHeight.sm,
    color: Colors.textMid,
  },
  btn: {
    marginTop: Spacing.xl,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  loginMuted: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
  loginBold: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
});
