import { Feather } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/ui/Avatar';
import { Tappable } from '@/components/ui/Tappable';
import { colors, initials, radius, space } from '@/theme';
import type { ServerSummary } from '@/types';

type Props = {
  servers: ServerSummary[];
  activeServerId: string | null;
  username?: string;
  onSelectServer: (id: string) => void;
  onCreate: () => void;
  onDiscover: () => void;
  onSignOut: () => void;
};

export function ServerRail({ servers, activeServerId, username, onSelectServer, onCreate, onDiscover, onSignOut }: Props) {
  return (
    <View style={styles.rail}>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {servers.map((server) => {
          const active = server.id === activeServerId;
          return (
            <View key={server.id} style={styles.iconWrap}>
              <View style={[styles.pill, active && styles.pillActive]} />
              <Tappable
                onPress={() => onSelectServer(server.id)}
                accessibilityLabel={`Open ${server.name}`}
                hoverStyle={styles.hoverRing}
                style={[styles.avatarHolder, active && styles.avatarActive]}
              >
                <Avatar seed={server.id} label={server.name} size={46} cornerRadius={active ? 15 : 22} />
                {!server.isPublic ? (
                  <View style={styles.lock}>
                    <Feather name="lock" size={8} color={colors.textPrimary} />
                  </View>
                ) : null}
              </Tappable>
            </View>
          );
        })}

        <View style={styles.divider} />

        <View style={styles.iconWrap}>
          <Tappable onPress={onCreate} accessibilityLabel="Create a server" style={styles.action} hoverStyle={styles.actionHover}>
            <Feather name="plus" size={22} color={colors.accent} />
          </Tappable>
        </View>
        <View style={styles.iconWrap}>
          <Tappable onPress={onDiscover} accessibilityLabel="Discover servers" style={styles.action} hoverStyle={styles.actionHover}>
            <Feather name="compass" size={20} color={colors.accent} />
          </Tappable>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.userAvatar}>
          <Text style={styles.userText}>{initials(username ?? '?')}</Text>
        </View>
        <Tappable onPress={onSignOut} accessibilityLabel="Sign out" style={styles.signOut} hoverStyle={styles.signOutHover}>
          <Feather name="log-out" size={16} color={colors.textMuted} />
        </Tappable>
      </View>
    </View>
  );
}

const ICON = 46;

const styles = StyleSheet.create({
  rail: {
    width: 78,
    backgroundColor: colors.rail,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingVertical: space.md,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  list: {
    alignItems: 'center',
    gap: space.sm,
    paddingBottom: space.sm,
  },
  iconWrap: {
    height: ICON,
    width: ICON + 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    position: 'absolute',
    left: 0,
    width: 4,
    height: 8,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: 'transparent',
  },
  pillActive: {
    height: 30,
    backgroundColor: colors.textPrimary,
  },
  avatarHolder: {
    borderRadius: 22,
  },
  avatarActive: {
    borderRadius: 15,
  },
  hoverRing: {
    // subtle lift on hover
    shadowColor: colors.accent,
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  lock: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 15,
    height: 15,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.rail,
    backgroundColor: colors.offline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    width: 30,
    height: 2,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  action: {
    width: ICON,
    height: ICON,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionHover: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  footer: {
    alignItems: 'center',
    gap: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: space.md,
    width: '100%',
  },
  userAvatar: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userText: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 13,
  },
  signOut: {
    width: 34,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutHover: {
    backgroundColor: colors.surfaceHover,
  },
});
