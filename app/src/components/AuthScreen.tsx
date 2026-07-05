import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMutation } from 'urql';
import { Tappable } from '@/components/ui/Tappable';
import { useEntrance } from '@/components/ui/motion';
import { SIGN_IN_MUTATION, SIGN_UP_MUTATION } from '@/graphql/operations';
import { AuthState, setAuthToken } from '@/state/auth';
import { colors, radius, shadowCard, space } from '@/theme';

type AuthMode = 'signin' | 'signup';

function cleanError(message?: string) {
  if (!message) {
    return '';
  }
  return message.replace(/^\[[^\]]*\]\s*/, '').replace(/^GraphQL error:?\s*/i, '').trim();
}

export function AuthScreen({ onSignedIn }: { onSignedIn: (auth: AuthState) => void }) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('owner@example.com');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [signInResult, signIn] = useMutation(SIGN_IN_MUTATION);
  const [signUpResult, signUp] = useMutation(SIGN_UP_MUTATION);
  const entrance = useEntrance(0, 14);

  const signUpMode = mode === 'signup';
  const busy = signInResult.fetching || signUpResult.fetching;

  function switchMode(next: AuthMode) {
    setMode(next);
    setError('');
  }

  function useReviewerAccount() {
    setMode('signin');
    setEmail('owner@example.com');
    setPassword('password123');
    setError('');
  }

  async function submit() {
    setError('');
    const trimmedEmail = email.trim().toLowerCase();

    if (signUpMode) {
      if (username.trim().length < 2) {
        setError('Choose a username with at least 2 characters.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      const response = await signUp({ email: trimmedEmail, username: username.trim(), password });
      const token = response.data?.signUp.token;
      if (token) {
        setAuthToken(token);
        onSignedIn({ token });
        return;
      }
      setError(cleanError(response.error?.message) || 'Could not create the account. That email may already be taken.');
      return;
    }

    const response = await signIn({ email: trimmedEmail, password });
    const token = response.data?.signIn.token;
    if (token) {
      setAuthToken(token);
      onSignedIn({ token });
      return;
    }
    setError(cleanError(response.error?.message) || 'Invalid email or password.');
  }

  return (
    <View style={styles.page}>
      <Animated.View style={[styles.panel, shadowCard, entrance]}>
        <View style={styles.brandRow}>
          <View style={styles.mark}>
            <Feather name="radio" size={18} color={colors.onAccent} />
          </View>
          <Text style={styles.brandName}>Nexus</Text>
        </View>

        <Text style={styles.title}>{signUpMode ? 'Create your account.' : 'Welcome back.'}</Text>
        <Text style={styles.copy}>One Expo app for web, iOS, and Android — talking to a Go + GraphQL backend over live subscriptions.</Text>

        <View style={styles.tabRow}>
          <Pressable onPress={() => switchMode('signin')} style={[styles.tab, !signUpMode && styles.tabActive]}>
            <Text style={[styles.tabText, !signUpMode && styles.tabTextActive]}>Sign in</Text>
          </Pressable>
          <Pressable onPress={() => switchMode('signup')} style={[styles.tab, signUpMode && styles.tabActive]}>
            <Text style={[styles.tabText, signUpMode && styles.tabTextActive]}>Create account</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Email</Text>
        <View style={styles.inputWrap}>
          <Feather name="mail" size={15} color={colors.textMuted} />
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </View>

        {signUpMode ? (
          <>
            <Text style={styles.label}>Username</Text>
            <View style={styles.inputWrap}>
              <Feather name="user" size={15} color={colors.textMuted} />
              <TextInput
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
                placeholder="How you'll appear in chat"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
              />
            </View>
          </>
        ) : null}

        <Text style={styles.label}>Password</Text>
        <View style={styles.inputWrap}>
          <Feather name="lock" size={15} color={colors.textMuted} />
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder={signUpMode ? 'At least 8 characters' : 'Your password'}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </View>

        {error ? (
          <View style={styles.errorRow}>
            <Feather name="alert-circle" size={14} color={colors.danger} />
            <Text style={styles.error}>{error}</Text>
          </View>
        ) : null}

        <Tappable onPress={submit} disabled={busy} style={[styles.button, busy && styles.buttonDisabled]} hoverStyle={styles.buttonHover}>
          <Text style={styles.buttonText}>{busy ? 'Please wait…' : signUpMode ? 'Create account' : 'Sign in'}</Text>
        </Tappable>

        <Pressable onPress={useReviewerAccount} style={styles.reviewer}>
          <Text style={styles.reviewerHint}>Reviewer? Use the seeded owner@example.com account</Text>
          <Feather name="arrow-right" size={13} color={colors.accent} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    minHeight: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.appBg,
    padding: space.xl,
  },
  panel: {
    width: '100%',
    maxWidth: 440,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    padding: space.xl,
    gap: space.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: space.xs,
  },
  mark: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  copy: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 4,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.surfaceInput,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
  },
  tab: {
    flex: 1,
    minHeight: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.surfaceRaised,
  },
  tabText: {
    color: colors.textSecondary,
    fontWeight: '700',
  },
  tabTextActive: {
    color: colors.textPrimary,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: 4,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceInput,
    paddingHorizontal: 14,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    minHeight: 44,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 2,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    flex: 1,
  },
  button: {
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    marginTop: 8,
  },
  buttonHover: {
    backgroundColor: colors.accentHover,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.onAccent,
    fontWeight: '800',
    fontSize: 15,
  },
  reviewer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  reviewerHint: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
});
