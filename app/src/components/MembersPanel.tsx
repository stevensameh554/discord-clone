import { Feather } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pulse } from '@/components/ui/Pulse';
import { colors, initials, radius, serverTint, space } from '@/theme';
import type { Member, Presence } from '@/types';

type Props = {
  members: Member[];
  presence: Record<string, Presence>;
  ownerId?: string;
};

export function MembersPanel({ members, presence, ownerId }: Props) {
  const withStatus = members.map((member) => ({ member, online: presence[member.id] === 'ONLINE' }));
  const onlineCount = withStatus.filter((entry) => entry.online).length;
  const ordered = [...withStatus].sort((a, b) => Number(b.online) - Number(a.online));

  return (
    <View style={styles.panel}>
      <View style={styles.titleRow}>
        <Feather name="users" size={13} color={colors.textMuted} />
        <Text style={styles.title}>Members</Text>
        <Text style={styles.count}>{members.length}</Text>
      </View>
      <View style={styles.onlineRow}>
        <Pulse color={colors.live} size={6} active={onlineCount > 0} />
        <Text style={styles.subtitle}>{onlineCount} online now</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {ordered.map(({ member, online }) => {
          const [tint] = serverTint(member.id);
          return (
            <View key={member.id} style={styles.row}>
              <View style={styles.avatarWrap}>
                <View style={[styles.avatar, { backgroundColor: tint }, !online && styles.avatarDim]}>
                  <Text style={styles.avatarText}>{initials(member.username)}</Text>
                </View>
                <View style={styles.statusHolder}>
                  {online ? <Pulse color={colors.online} size={9} /> : <View style={styles.offlineDot} />}
                </View>
              </View>
              <Text style={[styles.name, !online && styles.nameOffline]} numberOfLines={1}>
                {member.username}
              </Text>
              {member.id === ownerId ? <Feather name="star" size={12} color={colors.owner} /> : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: 220,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: space.md,
    paddingTop: space.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  title: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  count: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
    marginBottom: space.md,
    paddingLeft: 1,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  list: {
    gap: 4,
    paddingBottom: space.md,
  },
  row: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: 4,
    borderRadius: radius.sm,
  },
  avatarWrap: {
    width: 32,
    height: 32,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarDim: {
    opacity: 0.55,
  },
  avatarText: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 12,
  },
  statusHolder: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 13,
    height: 13,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineDot: {
    width: 9,
    height: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.offline,
  },
  name: {
    flex: 1,
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  nameOffline: {
    color: colors.textSecondary,
  },
})
