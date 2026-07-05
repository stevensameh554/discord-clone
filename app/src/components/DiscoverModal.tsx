import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery } from 'urql';
import { ModalShell } from '@/components/ui/ModalShell';
import { Avatar } from '@/components/ui/Avatar';
import { Tappable } from '@/components/ui/Tappable';
import { JOIN_BY_INVITE_MUTATION, JOIN_SERVER_MUTATION, SEARCH_SERVERS_QUERY } from '@/graphql/operations';
import { colors, radius, space } from '@/theme';
import type { DiscoverResult } from '@/types';

type Props = {
  visible: boolean;
  onClose: () => void;
  onJoined: (serverId: string) => void;
};

function cleanError(message?: string) {
  if (!message) {
    return '';
  }
  return message.replace(/^\[[^\]]*\]\s*/, '').replace(/^GraphQL error:?\s*/i, '').trim();
}

export function DiscoverModal({ visible, onClose, onJoined }: Props) {
  const [query, setQuery] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const trimmed = query.trim();
  const [result] = useQuery({
    query: SEARCH_SERVERS_QUERY,
    variables: { query: trimmed },
    pause: !visible || trimmed.length === 0,
  });
  const [, joinServer] = useMutation(JOIN_SERVER_MUTATION);
  const [, joinByInvite] = useMutation(JOIN_BY_INVITE_MUTATION);

  const results: DiscoverResult[] = result.data?.searchServers ?? [];

  function close() {
    setQuery('');
    setCode('');
    setError('');
    onClose();
  }

  async function join(serverId: string) {
    setError('');
    const response = await joinServer({ serverId });
    if (response.error) {
      setError(cleanError(response.error.message));
      return;
    }
    onJoined(serverId);
    close();
  }

  async function joinCode() {
    setError('');
    const value = code.trim();
    if (!value) {
      return;
    }
    const response = await joinByInvite({ code: value });
    const joinedId = response.data?.joinByInvite?.id;
    if (!joinedId) {
      setError(cleanError(response.error?.message) || 'Invalid invite code.');
      return;
    }
    onJoined(joinedId);
    close();
  }

  return (
    <ModalShell visible={visible} onClose={close} maxWidth={500}>
      <Text style={styles.title}>Discover servers</Text>
      <Text style={styles.subtitle}>Search public servers by name, or join a private one with an invite code.</Text>

      <View style={styles.searchWrap}>
        <Feather name="search" size={16} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search server names…"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
          autoFocus
        />
      </View>

      <ScrollView style={styles.results} contentContainerStyle={styles.resultsContent} showsVerticalScrollIndicator={false}>
        {result.fetching ? <ActivityIndicator color={colors.accent} style={styles.loading} /> : null}
        {!result.fetching && trimmed.length > 0 && results.length === 0 ? (
          <View style={styles.emptyResults}>
            <Feather name="search" size={18} color={colors.textMuted} />
            <Text style={styles.empty}>No public servers match “{trimmed}”.</Text>
          </View>
        ) : null}
        {results.map((server) => (
          <View key={server.id} style={styles.row}>
            <Avatar seed={server.id} label={server.name} size={40} cornerRadius={12} />
            <View style={styles.rowText}>
              <Text style={styles.rowName} numberOfLines={1}>
                {server.name}
              </Text>
              <Text style={styles.rowMeta}>
                {server.memberCount} member{server.memberCount === 1 ? '' : 's'} · owned by {server.owner.username}
              </Text>
            </View>
            {server.viewerIsMember ? (
              <View style={styles.joined}>
                <Feather name="check" size={14} color={colors.textMuted} />
                <Text style={styles.joinedText}>Joined</Text>
              </View>
            ) : (
              <Tappable onPress={() => join(server.id)} style={styles.joinBtn} hoverStyle={styles.joinHover}>
                <Text style={styles.joinText}>Join</Text>
              </Tappable>
            )}
          </View>
        ))}
      </ScrollView>

      <View style={styles.codeRow}>
        <View style={[styles.searchWrap, styles.codeInputWrap]}>
          <Feather name="key" size={15} color={colors.textMuted} />
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="Invite code"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="characters"
            style={styles.searchInput}
            onSubmitEditing={joinCode}
          />
        </View>
        <Tappable onPress={joinCode} style={styles.codeBtn} hoverStyle={styles.codeBtnHover}>
          <Text style={styles.joinText}>Join</Text>
        </Tappable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable onPress={close} style={styles.doneBtn}>
        <Text style={styles.doneText}>Done</Text>
      </Pressable>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    marginBottom: space.sm,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceInput,
    paddingHorizontal: space.md,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    minHeight: 44,
  },
  results: {
    marginTop: space.sm,
    maxHeight: 300,
  },
  resultsContent: {
    gap: space.xs,
    paddingVertical: space.xs,
  },
  loading: {
    paddingVertical: space.md,
  },
  emptyResults: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: space.lg,
  },
  empty: {
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInput,
    padding: space.sm,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowName: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 15,
  },
  rowMeta: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  joinBtn: {
    minHeight: 36,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  joinHover: {
    backgroundColor: colors.accentHover,
  },
  joinText: {
    color: colors.onAccent,
    fontWeight: '800',
  },
  joined: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: space.sm,
    minHeight: 36,
  },
  joinedText: {
    color: colors.textMuted,
    fontWeight: '800',
  },
  codeRow: {
    flexDirection: 'row',
    gap: space.sm,
    marginTop: space.sm,
  },
  codeInputWrap: {
    flex: 1,
  },
  codeBtn: {
    minHeight: 46,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  codeBtnHover: {
    borderColor: colors.accent,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: space.sm,
  },
  doneBtn: {
    marginTop: space.md,
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: space.md,
  },
  doneText: {
    color: colors.textSecondary,
    fontWeight: '800',
  },
});
