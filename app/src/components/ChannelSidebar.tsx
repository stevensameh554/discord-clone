import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Tappable } from '@/components/ui/Tappable';
import { colors, mono, radius, space } from '@/theme';
import type { Channel } from '@/types';

type Props = {
  serverName: string;
  isPublic: boolean;
  inviteCode?: string | null;
  viewerIsOwner: boolean;
  channels: Channel[];
  activeChannelId: string | null;
  fullWidth?: boolean;
  onSelectChannel: (id: string) => void;
  onCreateChannel: (name: string) => Promise<void>;
  onRequestDeleteChannel: (channel: Channel) => void;
  onRequestDeleteServer: () => void;
};

export function ChannelSidebar({
  serverName,
  isPublic,
  inviteCode,
  viewerIsOwner,
  channels,
  activeChannelId,
  fullWidth,
  onSelectChannel,
  onCreateChannel,
  onRequestDeleteChannel,
  onRequestDeleteServer,
}: Props) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);

  async function submitChannel() {
    const name = draft.trim();
    if (!name) {
      return;
    }
    setDraft('');
    setAdding(false);
    await onCreateChannel(name);
  }

  function copyInvite() {
    if (!inviteCode) {
      return;
    }
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(inviteCode).catch(() => undefined);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <View style={[styles.sidebar, fullWidth && styles.sidebarFull]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.serverName} numberOfLines={1}>
            {serverName}
          </Text>
          <View style={styles.metaRow}>
            <Feather name={isPublic ? 'globe' : 'lock'} size={11} color={colors.textMuted} />
            <Text style={styles.serverMeta}>{isPublic ? 'Public server' : 'Private server'}</Text>
          </View>
        </View>
        {viewerIsOwner ? (
          <Tappable onPress={onRequestDeleteServer} accessibilityLabel="Delete server" style={styles.headerBtn} hoverStyle={styles.headerBtnHover}>
            <Feather name="trash-2" size={15} color={colors.textMuted} />
          </Tappable>
        ) : null}
      </View>

      {inviteCode ? (
        <Tappable onPress={copyInvite} accessibilityLabel="Copy invite code" style={styles.invite} hoverStyle={styles.inviteHover}>
          <View style={styles.inviteLeft}>
            <Text style={styles.inviteLabel}>Invite code</Text>
            <Text style={styles.inviteCode}>{inviteCode}</Text>
          </View>
          <Feather name={copied ? 'check' : 'copy'} size={16} color={copied ? colors.live : colors.textSecondary} />
        </Tappable>
      ) : null}

      <View style={styles.channelsHead}>
        <Text style={styles.channelsTitle}>Channels</Text>
        {viewerIsOwner ? (
          <Tappable onPress={() => setAdding((value) => !value)} accessibilityLabel="Add channel" style={styles.addBtn} hoverStyle={styles.addBtnHover}>
            <Feather name={adding ? 'x' : 'plus'} size={16} color={colors.textSecondary} />
          </Tappable>
        ) : null}
      </View>

      {adding ? (
        <View style={styles.addInputWrap}>
          <Feather name="hash" size={13} color={colors.textMuted} />
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={submitChannel}
            autoFocus
            placeholder="new-channel"
            placeholderTextColor={colors.textMuted}
            style={styles.addInput}
          />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.channelList} showsVerticalScrollIndicator={false}>
        {channels.length === 0 ? <Text style={styles.empty}>No channels yet.</Text> : null}
        {channels.map((channel) => {
          const active = channel.id === activeChannelId;
          return (
            <Tappable
              key={channel.id}
              onPress={() => onSelectChannel(channel.id)}
              scaleTo={0.99}
              style={[styles.channelRow, active && styles.channelRowActive]}
              hoverStyle={styles.channelRowHover}
            >
              <View style={styles.channelMain}>
                <Feather name="hash" size={15} color={active ? colors.textPrimary : colors.textMuted} />
                <Text style={[styles.channelText, active && styles.channelTextActive]} numberOfLines={1}>
                  {channel.name}
                </Text>
              </View>
              {viewerIsOwner ? (
                <Pressable
                  onPress={() => onRequestDeleteChannel(channel)}
                  accessibilityLabel={`Delete ${channel.name}`}
                  style={styles.channelDelete}
                >
                  <Feather name="x" size={14} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </Tappable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 250,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  sidebarFull: {
    flex: 1,
    width: '100%',
    borderRightWidth: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: space.sm,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  serverName: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
  },
  serverMeta: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  headerBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBtnHover: {
    backgroundColor: 'rgba(255,107,107,0.12)',
  },
  invite: {
    marginHorizontal: space.md,
    marginTop: space.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInput,
    paddingHorizontal: space.sm,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inviteHover: {
    borderColor: colors.borderStrong,
  },
  inviteLeft: {
    flex: 1,
  },
  inviteLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inviteCode: {
    color: colors.textPrimary,
    fontSize: 15,
    fontFamily: mono,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  channelsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.xs,
  },
  channelsTitle: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  addBtn: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnHover: {
    backgroundColor: colors.surfaceHover,
  },
  addInputWrap: {
    marginHorizontal: space.md,
    marginBottom: space.xs,
    minHeight: 38,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceInput,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addInput: {
    flex: 1,
    color: colors.textPrimary,
    minHeight: 36,
  },
  channelList: {
    paddingHorizontal: space.sm,
    paddingBottom: space.md,
    gap: 3,
  },
  empty: {
    color: colors.textMuted,
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
  },
  channelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.sm,
    minHeight: 38,
    paddingHorizontal: 10,
    justifyContent: 'space-between',
  },
  channelRowHover: {
    backgroundColor: colors.surfaceHover,
  },
  channelRowActive: {
    backgroundColor: colors.surfaceRaised,
  },
  channelMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
  },
  channelText: {
    flex: 1,
    color: colors.textSecondary,
    fontWeight: '700',
    fontSize: 14,
  },
  channelTextActive: {
    color: colors.textPrimary,
  },
  channelDelete: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
});
