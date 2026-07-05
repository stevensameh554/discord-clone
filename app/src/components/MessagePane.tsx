import { useRef, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { Animated, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Tappable } from '@/components/ui/Tappable';
import { useEntrance } from '@/components/ui/motion';
import { colors, initials, mono, radius, serverTint, space } from '@/theme';
import type { Message } from '@/types';

type Props = {
  channelName?: string;
  currentUserId?: string;
  messages: Message[];
  canSend: boolean;
  onSend: (content: string) => Promise<void>;
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessagePane({ channelName, currentUserId, messages, canSend, onSend }: Props) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  async function submit() {
    const content = draft.trim();
    if (!content || sending) {
      return;
    }
    setDraft('');
    setSending(true);
    try {
      await onSend(content);
    } finally {
      setSending(false);
    }
  }

  const canSubmit = canSend && !!draft.trim() && !sending;

  return (
    <View style={styles.main}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Feather name="hash" size={18} color={colors.textMuted} />
          <Text style={styles.headerTitle}>{channelName ?? 'general'}</Text>
        </View>
      </View>

      <MessageList key={channelName ?? 'none'} messages={messages} currentUserId={currentUserId} channelName={channelName} />

      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          editable={canSend}
          placeholder={canSend ? `Message #${channelName ?? 'general'}` : 'Join this server to chat'}
          placeholderTextColor={colors.textMuted}
          style={[styles.composerInput, !canSend && styles.composerDisabled]}
          multiline
          onSubmitEditing={submit}
        />
        <Tappable onPress={submit} disabled={!canSubmit} style={[styles.sendButton, !canSubmit && styles.sendButtonDisabled]} hoverStyle={styles.sendHover}>
          {sending ? (
            <Feather name="loader" size={18} color={colors.onAccent} />
          ) : (
            <Feather name="arrow-up" size={20} color={colors.onAccent} />
          )}
        </Tappable>
      </View>
    </View>
  );
}

function MessageList({ messages, currentUserId, channelName }: { messages: Message[]; currentUserId?: string; channelName?: string }) {
  const listRef = useRef<ScrollView>(null);
  const entrance = useEntrance(0, 8);

  return (
    <Animated.View style={[styles.listWrap, entrance]}>
      <ScrollView
        ref={listRef}
        contentContainerStyle={styles.messages}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIcon}>
              <Feather name="message-circle" size={22} color={colors.accent} />
            </View>
            <Text style={styles.emptyTitle}>Welcome to #{channelName ?? 'general'}</Text>
            <Text style={styles.emptyCopy}>This is the beginning of the channel. Send the first message — it reaches every connected client instantly.</Text>
          </View>
        ) : null}

        {messages.map((message, index) => {
          const prev = messages[index - 1];
          const grouped = !!prev && prev.author.id === message.author.id;
          const mine = message.author.id === currentUserId;
          const [tint] = serverTint(message.author.id);

          if (grouped) {
            return (
              <View key={message.id} style={styles.grouped}>
                <Text style={styles.messageText}>{message.content}</Text>
              </View>
            );
          }

          return (
            <View key={message.id} style={styles.messageRow}>
              <View style={[styles.msgAvatar, { backgroundColor: tint }]}>
                <Text style={styles.msgAvatarText}>{initials(message.author.username)}</Text>
              </View>
              <View style={styles.messageBody}>
                <View style={styles.messageHead}>
                  <Text style={[styles.author, mine && styles.authorMine]}>{message.author.username}</Text>
                  <Text style={styles.time}>{formatTime(message.createdAt)}</Text>
                </View>
                <Text style={styles.messageText}>{message.content}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Animated.View>
  );
}

const AVATAR = 38;

const styles = StyleSheet.create({
  main: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colors.appBg,
  },
  header: {
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    gap: space.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  listWrap: {
    flex: 1,
  },
  messages: {
    padding: space.lg,
    flexGrow: 1,
  },
  messageRow: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.md,
  },
  msgAvatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgAvatarText: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 13,
  },
  messageBody: {
    flex: 1,
    minWidth: 0,
  },
  messageHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 3,
  },
  author: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  authorMine: {
    color: colors.accentHover,
  },
  time: {
    color: colors.textMuted,
    fontSize: 11,
    fontFamily: mono,
  },
  grouped: {
    paddingLeft: AVATAR + space.sm,
    marginTop: 2,
  },
  messageText: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingVertical: space.xl,
    gap: 10,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  emptyCopy: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 460,
  },
  composer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: space.md,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'flex-end',
  },
  composerInput: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceInput,
    color: colors.textPrimary,
    paddingHorizontal: space.md,
    paddingVertical: 13,
    fontSize: 15,
  },
  composerDisabled: {
    opacity: 0.6,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  sendHover: {
    backgroundColor: colors.accentHover,
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
});
