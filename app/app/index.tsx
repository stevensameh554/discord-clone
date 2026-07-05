import { useEffect, useMemo, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useMutation, useQuery, useSubscription } from 'urql';
import {
  CREATE_CHANNEL_MUTATION,
  CREATE_SERVER_MUTATION,
  DELETE_CHANNEL_MUTATION,
  DELETE_SERVER_MUTATION,
  MESSAGES_QUERY,
  MESSAGE_ADDED_SUBSCRIPTION,
  MY_SERVERS_QUERY,
  PRESENCE_CHANGED_SUBSCRIPTION,
  SEND_MESSAGE_MUTATION,
  SERVER_QUERY,
} from '@/graphql/operations';
import { AuthScreen } from '@/components/AuthScreen';
import { ServerRail } from '@/components/ServerRail';
import { ChannelSidebar } from '@/components/ChannelSidebar';
import { MessagePane } from '@/components/MessagePane';
import { MembersPanel } from '@/components/MembersPanel';
import { CreateServerModal } from '@/components/CreateServerModal';
import { DiscoverModal } from '@/components/DiscoverModal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AuthState, clearAuthToken, getAuthToken } from '@/state/auth';
import { colors, radius, space } from '@/theme';
import type { Channel, Message, Presence, ServerDetail, ServerSummary } from '@/types';

function cleanError(message?: string) {
  if (!message) {
    return '';
  }
  return message.replace(/^\[[^\]]*\]\s*/, '').replace(/^GraphQL error:?\s*/i, '').trim();
}

export default function Index() {
  const [auth, setAuth] = useState<AuthState>(() => ({ token: getAuthToken() }));

  if (!auth.token) {
    return <AuthScreen onSignedIn={setAuth} />;
  }

  return (
    <Workspace
      key={auth.token}
      onSignOut={() => {
        clearAuthToken();
        setAuth({ token: null });
      }}
    />
  );
}

function Workspace({ onSignOut }: { onSignOut: () => void }) {
  const { width } = useWindowDimensions();
  const compact = width < 760;

  const [activeServerId, setActiveServerId] = useState<string | null>(null);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [presence, setPresence] = useState<Record<string, Presence>>({});
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);
  const [mobileView, setMobileView] = useState<'channels' | 'chat'>('channels');

  const [showCreate, setShowCreate] = useState(false);
  const [showDiscover, setShowDiscover] = useState(false);
  const [deleteServerOpen, setDeleteServerOpen] = useState(false);
  const [channelPendingDelete, setChannelPendingDelete] = useState<Channel | null>(null);

  const [serversResult, refetchServers] = useQuery({ query: MY_SERVERS_QUERY, requestPolicy: 'cache-and-network' });
  const servers: ServerSummary[] = serversResult.data?.myServers ?? [];
  const me = serversResult.data?.me;

  const [serverResult, refetchServer] = useQuery({
    query: SERVER_QUERY,
    variables: { serverId: activeServerId ?? '' },
    pause: !activeServerId,
    requestPolicy: 'cache-and-network',
  });
  const server: ServerDetail | undefined = serverResult.data?.server;

  const [messagesResult] = useQuery({
    query: MESSAGES_QUERY,
    variables: { channelId: activeChannelId ?? '' },
    pause: !activeChannelId,
    requestPolicy: 'cache-and-network',
  });

  const [, createServerMut] = useMutation(CREATE_SERVER_MUTATION);
  const [, deleteServerMut] = useMutation(DELETE_SERVER_MUTATION);
  const [, createChannelMut] = useMutation(CREATE_CHANNEL_MUTATION);
  const [, deleteChannelMut] = useMutation(DELETE_CHANNEL_MUTATION);
  const [, sendMessageMut] = useMutation(SEND_MESSAGE_MUTATION);

  useSubscription(
    { query: MESSAGE_ADDED_SUBSCRIPTION, variables: { channelId: activeChannelId ?? '' }, pause: !activeChannelId },
    (_prev, data) => {
      const message: Message | undefined = data?.messageAdded;
      if (message) {
        setLiveMessages((current) => (current.some((item) => item.id === message.id) ? current : [...current, message]));
      }
      return data;
    },
  );

  useSubscription(
    { query: PRESENCE_CHANGED_SUBSCRIPTION, variables: { serverId: activeServerId ?? '' }, pause: !activeServerId },
    (_prev, data) => {
      const event = data?.presenceChanged;
      if (event?.user?.id && event.status) {
        setPresence((current) => ({ ...current, [event.user.id]: event.status }));
      }
      return data;
    },
  );

  // Default to the first server the user belongs to.
  useEffect(() => {
    if (!activeServerId && servers.length > 0) {
      setActiveServerId(servers[0].id);
    }
  }, [servers, activeServerId]);

  // Keep an active channel that actually exists in the current server.
  useEffect(() => {
    if (!server) {
      return;
    }
    const channels = server.channels ?? [];
    if (channels.length === 0) {
      setActiveChannelId(null);
      return;
    }
    if (!activeChannelId || !channels.some((channel) => channel.id === activeChannelId)) {
      setActiveChannelId(channels[0].id);
    }
  }, [server, activeChannelId]);

  // Reset transient realtime state when switching context.
  useEffect(() => setLiveMessages([]), [activeChannelId]);
  useEffect(() => setPresence({}), [activeServerId]);

  const messages = useMemo(() => {
    const base: Message[] = messagesResult.data?.messages?.edges ?? [];
    const map = new Map<string, Message>();
    for (const message of base) {
      map.set(message.id, message);
    }
    for (const message of liveMessages) {
      map.set(message.id, message);
    }
    return [...map.values()].sort((a, b) => {
      if (a.createdAt === b.createdAt) {
        return a.id < b.id ? -1 : 1;
      }
      return a.createdAt < b.createdAt ? -1 : 1;
    });
  }, [messagesResult.data, liveMessages]);

  const activeChannel = server?.channels.find((channel) => channel.id === activeChannelId) ?? null;

  function selectServer(id: string) {
    if (id !== activeServerId) {
      setActiveServerId(id);
      setActiveChannelId(null);
    }
    setMobileView('channels');
  }

  function selectChannel(id: string) {
    setActiveChannelId(id);
    setMobileView('chat');
  }

  async function handleCreateServer(name: string, isPublic: boolean, channels: string[]) {
    const response = await createServerMut({ name, isPublic, channels });
    const id = response.data?.createServer?.id;
    if (!id) {
      return cleanError(response.error?.message) || 'Could not create the server.';
    }
    refetchServers({ requestPolicy: 'network-only' });
    setActiveServerId(id);
    setActiveChannelId(null);
    setMobileView('channels');
    return null;
  }

  function confirmDeleteServer() {
    const id = activeServerId;
    setDeleteServerOpen(false);
    if (!id) {
      return;
    }
    deleteServerMut({ id }).then(() => {
      setActiveServerId(null);
      setActiveChannelId(null);
      refetchServers({ requestPolicy: 'network-only' });
    });
  }

  async function handleCreateChannel(name: string) {
    if (!activeServerId) {
      return;
    }
    await createChannelMut({ serverId: activeServerId, name });
    refetchServer({ requestPolicy: 'network-only' });
  }

  function confirmDeleteChannel() {
    const channel = channelPendingDelete;
    setChannelPendingDelete(null);
    if (!channel) {
      return;
    }
    deleteChannelMut({ id: channel.id }).then(() => {
      if (activeChannelId === channel.id) {
        setActiveChannelId(null);
      }
      refetchServer({ requestPolicy: 'network-only' });
    });
  }

  async function handleSend(content: string) {
    if (activeChannelId) {
      await sendMessageMut({ channelId: activeChannelId, content });
    }
  }

  function handleJoined(serverId: string) {
    refetchServers({ requestPolicy: 'network-only' });
    setActiveServerId(serverId);
    setActiveChannelId(null);
    setMobileView('channels');
  }

  const rail = (
    <ServerRail
      servers={servers}
      activeServerId={activeServerId}
      username={me?.username}
      onSelectServer={selectServer}
      onCreate={() => setShowCreate(true)}
      onDiscover={() => setShowDiscover(true)}
      onSignOut={onSignOut}
    />
  );

  const modals = (
    <>
      <CreateServerModal visible={showCreate} onClose={() => setShowCreate(false)} onSubmit={handleCreateServer} />
      <DiscoverModal visible={showDiscover} onClose={() => setShowDiscover(false)} onJoined={handleJoined} />
      <ConfirmDialog
        visible={deleteServerOpen}
        title="Delete this server?"
        message={`“${server?.name ?? ''}” and all of its channels and messages will be permanently removed.`}
        confirmLabel="Delete server"
        destructive
        onCancel={() => setDeleteServerOpen(false)}
        onConfirm={confirmDeleteServer}
      />
      <ConfirmDialog
        visible={!!channelPendingDelete}
        title="Delete this channel?"
        message={`#${channelPendingDelete?.name ?? ''} and its messages will be permanently removed.`}
        confirmLabel="Delete channel"
        destructive
        onCancel={() => setChannelPendingDelete(null)}
        onConfirm={confirmDeleteChannel}
      />
    </>
  );

  if (serversResult.fetching && !serversResult.data) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (servers.length === 0) {
    return (
      <View style={styles.root}>
        {rail}
        <View style={styles.emptyWorkspace}>
          <View style={styles.emptyBadge}>
            <Feather name="compass" size={26} color={colors.accent} />
          </View>
          <Text style={styles.emptyTitle}>You're not in any servers yet</Text>
          <Text style={styles.emptyCopy}>Create your own space or discover a public one to join.</Text>
          <View style={styles.emptyActions}>
            <Pressable onPress={() => setShowCreate(true)} style={styles.primaryBtn}>
              <Feather name="plus" size={16} color={colors.onAccent} />
              <Text style={styles.primaryText}>Create a server</Text>
            </Pressable>
            <Pressable onPress={() => setShowDiscover(true)} style={styles.secondaryBtn}>
              <Feather name="compass" size={16} color={colors.textSecondary} />
              <Text style={styles.secondaryText}>Discover servers</Text>
            </Pressable>
          </View>
        </View>
        {modals}
      </View>
    );
  }

  const showSidebar = !compact || mobileView === 'channels';
  const showChat = !compact || mobileView === 'chat';

  return (
    <View style={styles.root}>
      {rail}

      {showSidebar && server ? (
        <ChannelSidebar
          fullWidth={compact}
          serverName={server.name}
          isPublic={server.isPublic}
          inviteCode={server.inviteCode}
          viewerIsOwner={server.viewerIsOwner}
          channels={server.channels}
          activeChannelId={activeChannelId}
          onSelectChannel={selectChannel}
          onCreateChannel={handleCreateChannel}
          onRequestDeleteChannel={setChannelPendingDelete}
          onRequestDeleteServer={() => setDeleteServerOpen(true)}
        />
      ) : null}

      {showChat ? (
        <View style={styles.chatColumn}>
          {compact ? (
            <Pressable onPress={() => setMobileView('channels')} style={styles.backBar}>
              <Feather name="chevron-left" size={18} color={colors.accent} />
              <Text style={styles.backText}>{server?.name ?? 'Channels'}</Text>
            </Pressable>
          ) : null}
          <MessagePane
            channelName={activeChannel?.name}
            currentUserId={me?.id}
            messages={messages}
            canSend={!!server?.viewerIsMember && !!activeChannelId}
            onSend={handleSend}
          />
        </View>
      ) : null}

      {!compact && server ? <MembersPanel members={server.members} presence={presence} ownerId={server.owner?.id} /> : null}

      {modals}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.appBg,
    minHeight: '100%',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.appBg,
    minHeight: '100%',
  },
  chatColumn: {
    flex: 1,
    minWidth: 0,
  },
  backBar: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backText: {
    color: colors.accent,
    fontWeight: '800',
    fontSize: 14,
  },
  emptyWorkspace: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xl,
    gap: space.sm,
  },
  emptyBadge: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: space.xs,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyCopy: {
    color: colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: space.sm,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: space.sm,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  primaryBtn: {
    minHeight: 46,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
  },
  primaryText: {
    color: colors.onAccent,
    fontWeight: '800',
  },
  secondaryBtn: {
    minHeight: 46,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryText: {
    color: colors.textSecondary,
    fontWeight: '800',
  },
});
