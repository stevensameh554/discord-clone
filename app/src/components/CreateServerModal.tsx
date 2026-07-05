import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { ModalShell } from '@/components/ui/ModalShell';
import { Tappable } from '@/components/ui/Tappable';
import { colors, radius, space } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (name: string, isPublic: boolean, channels: string[]) => Promise<string | null>;
};

export function CreateServerModal({ visible, onClose, onSubmit }: Props) {
  const [name, setName] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [channels, setChannels] = useState<string[]>(['general', 'announcements']);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function reset() {
    setName('');
    setIsPublic(true);
    setChannels(['general', 'announcements']);
    setError('');
    setBusy(false);
  }

  function close() {
    reset();
    onClose();
  }

  function updateChannel(index: number, value: string) {
    setChannels((current) => current.map((item, i) => (i === index ? value : item)));
  }

  async function submit() {
    setError('');
    if (name.trim().length < 2) {
      setError('Give your server a name (2+ characters).');
      return;
    }
    const cleaned = channels.map((channel) => channel.trim()).filter(Boolean);
    setBusy(true);
    const result = await onSubmit(name.trim(), isPublic, cleaned.length ? cleaned : ['general']);
    setBusy(false);
    if (result) {
      setError(result);
      return;
    }
    close();
  }

  return (
    <ModalShell visible={visible} onClose={close} maxWidth={480}>
      <View style={styles.head}>
        <View style={styles.headIcon}>
          <Feather name="server" size={18} color={colors.accent} />
        </View>
        <View style={styles.headText}>
          <Text style={styles.title}>Create a server</Text>
          <Text style={styles.subtitle}>Spin up a space and seed it with channels.</Text>
        </View>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.label}>Server name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Portfolio HQ"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />

        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <View style={styles.switchLabelRow}>
              <Feather name={isPublic ? 'globe' : 'lock'} size={13} color={colors.textSecondary} />
              <Text style={styles.switchLabel}>{isPublic ? 'Public' : 'Private'}</Text>
            </View>
            <Text style={styles.hint}>
              {isPublic ? 'Anyone can find and join by name.' : 'Hidden from search — share the invite code to let people in.'}
            </Text>
          </View>
          <Switch value={isPublic} onValueChange={setIsPublic} trackColor={{ true: colors.accent, false: colors.borderStrong }} thumbColor={colors.textPrimary} />
        </View>

        <Text style={styles.label}>Channels</Text>
        {channels.map((channel, index) => (
          <View key={index} style={styles.channelRow}>
            <Feather name="hash" size={15} color={colors.textMuted} />
            <TextInput
              value={channel}
              onChangeText={(value) => updateChannel(index, value)}
              placeholder="channel-name"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.channelInput]}
            />
            {channels.length > 1 ? (
              <Pressable onPress={() => setChannels((current) => current.filter((_, i) => i !== index))} style={styles.remove}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        ))}
        <Pressable onPress={() => setChannels((current) => [...current, ''])} style={styles.addChannel}>
          <Feather name="plus" size={14} color={colors.accent} />
          <Text style={styles.addChannelText}>Add channel</Text>
        </Pressable>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>

      <View style={styles.actions}>
        <Pressable onPress={close} style={styles.cancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Tappable onPress={submit} disabled={busy} style={[styles.confirm, busy && styles.disabled]} hoverStyle={styles.confirmHover}>
          <Text style={styles.confirmText}>{busy ? 'Creating…' : 'Create server'}</Text>
        </Tappable>
      </View>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    marginBottom: space.sm,
  },
  headIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,130,255,0.14)',
  },
  headText: {
    flex: 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 1,
  },
  body: {
    flexGrow: 0,
  },
  bodyContent: {
    gap: space.xs,
    paddingVertical: space.xs,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginTop: space.xs,
  },
  hint: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 3,
    maxWidth: 300,
  },
  input: {
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceInput,
    color: colors.textPrimary,
    paddingHorizontal: space.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    marginVertical: space.sm,
  },
  switchText: {
    flex: 1,
  },
  switchLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  switchLabel: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 14,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  channelInput: {
    flex: 1,
  },
  remove: {
    padding: 6,
  },
  addChannel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  addChannelText: {
    color: colors.accent,
    fontWeight: '800',
    fontSize: 13,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: space.xs,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: space.sm,
    marginTop: space.md,
  },
  cancel: {
    minHeight: 42,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelText: {
    color: colors.textSecondary,
    fontWeight: '700',
  },
  confirm: {
    minHeight: 42,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  confirmHover: {
    backgroundColor: colors.accentHover,
  },
  confirmText: {
    color: colors.onAccent,
    fontWeight: '800',
  },
  disabled: {
    opacity: 0.5,
  },
});
