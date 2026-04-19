import { useEffect, useState } from 'react';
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
import { Button, ErrorBanner, Input } from '@/components';
import { loginWithEmail } from '@/services/authService';
import { useAuthStore } from '@/store';
import {
  BorderRadius,
  Colors,
  FontFamily,
  FontSize,
  Layout,
  LineHeight,
  Spacing,
} from '@/theme';

export default function LoginScreen() {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailBlurred, setEmailBlurred] = useState(false);
  const [passwordBlurred, setPasswordBlurred] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailError =
    emailBlurred && email.trim().length > 0 && !email.includes('@')
      ? 'Oppgi en gyldig e-postadresse.'
      : undefined;
  const passwordError =
    passwordBlurred && password.length > 0 && password.length < 6
      ? 'Passord må ha minst 6 tegn.'
      : undefined;

  const canSubmit =
    email.trim().length > 0 &&
    password.length > 0 &&
    email.includes('@') &&
    password.length >= 6;

  useEffect(() => {
    if (session) {
      router.replace('/recipes');
    }
  }, [session, router]);

  const handleLogin = async () => {
    setServerError(null);
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      router.replace('/recipes');
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Innlogging feilet.');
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
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji} accessibilityLabel="MatPlan logo">
              🍽
            </Text>
          </View>
          <Text style={styles.brand}>
            <Text style={styles.brandMat}>Mat</Text>
            <Text style={styles.brandPlan}>Plan</Text>
          </Text>
          <Text style={styles.tagline}>Din personlige matdagbok og ukesplanlegger</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.welcome} accessibilityRole="header">
            Velkommen!
          </Text>

          {serverError ? (
            <View style={styles.banner}>
              <ErrorBanner message={serverError} />
            </View>
          ) : null}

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

          <View style={styles.inputGap}>
            <Input
              label="Passord"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              onBlur={() => setPasswordBlurred(true)}
              error={passwordError}
              rightIcon={
                <Pressable
                  accessibilityLabel={showPassword ? 'Skjul passord' : 'Vis passord'}
                  onPress={() => setShowPassword((v) => !v)}
                  style={styles.eyeHit}
                >
                  <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁'}</Text>
                </Pressable>
              }
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Glemt passord"
            onPress={() => {}}
            style={styles.forgotWrap}
          >
            <Text style={styles.forgot}>Glemt passord?</Text>
          </Pressable>

          <View style={styles.primaryBtn}>
            <Button
              title="Logg inn"
              onPress={handleLogin}
              disabled={!canSubmit}
              isLoading={submitting}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/register')}
            style={styles.registerRow}
          >
            <Text style={styles.registerMuted}>Ikke medlem? </Text>
            <Text style={styles.registerBold}>Registrer deg</Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Eller fortsett med</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.socialRow}>
            <View style={[styles.socialDot, { backgroundColor: Colors.error }]} />
            <View style={[styles.socialDot, { backgroundColor: Colors.textDarkest }]} />
            <View style={[styles.socialDot, { backgroundColor: Colors.primary }]} />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.primaryLight,
  },
  scroll: {
    flexGrow: 1,
  },
  hero: {
    alignItems: 'center',
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
  },
  logoCircle: {
    width: Layout.logoCircle,
    height: Layout.logoCircle,
    borderRadius: Layout.logoCircle / 2,
    backgroundColor: Colors.primaryMid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: {
    fontSize: 48,
  },
  brand: {
    marginTop: Spacing.md,
  },
  brandMat: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxxl,
    color: Colors.textDarkest,
  },
  brandPlan: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxxl,
    color: Colors.primary,
  },
  tagline: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.base,
    color: Colors.textMid,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.pagePadding,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  welcome: {
    fontFamily: FontFamily.interExtraBold,
    fontSize: FontSize.xxl,
    lineHeight: LineHeight.xxl,
    color: Colors.textDarkest,
    marginBottom: Spacing.md,
  },
  banner: {
    marginBottom: Spacing.md,
  },
  inputGap: {
    marginTop: Spacing.md,
  },
  eyeHit: {
    minWidth: Layout.minTouchTarget,
    minHeight: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeText: {
    fontSize: FontSize.md,
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginTop: Spacing.sm,
  },
  forgot: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  primaryBtn: {
    marginTop: Spacing.lg,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  registerMuted: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
  registerBold: {
    fontFamily: FontFamily.interSemiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.borderDark,
  },
  dividerText: {
    fontFamily: FontFamily.interRegular,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.lg,
  },
  socialDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
});
