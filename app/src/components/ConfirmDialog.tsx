import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ModalShell } from '@/components/ui/ModalShell';
import { Tappable } from '@/components/ui/Tappable';
import { colors, radius, space } from '@/theme';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({ visible, title, message, confirmLabel = 'Confirm', destructive, onCancel, onConfirm }: Props) {
  return (
    <ModalShell visible={visible} onClose={onCancel} maxWidth={430}>
      <View style={[styles.iconBadge, destructive && styles.iconBadgeDanger]}>
        <Feather name={destructive ? 'alert-triangle' : 'help-circle'} size={20} color={destructive ? colors.danger : colors.accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <View style={styles.actions}>
        <Pressable onPress={onCancel} style={styles.cancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Tappable onPress={onConfirm} style={[styles.confirm, destructive && styles.danger]} hoverStyle={destructive ? styles.dangerHover : styles.confirmHover}>
          <Text style={destructive ? styles.dangerText : styles.confirmText}>{confirmLabel}</Text>
        </Tappable>
      </View>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(124,130,255,0.14)',
    marginBottom: space.sm,
  },
  iconBadgeDanger: {
    backgroundColor: 'rgba(255,107,107,0.14)',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  message: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: space.sm,
    marginTop: space.lg,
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
  danger: {
    backgroundColor: colors.danger,
  },
  dangerHover: {
    backgroundColor: colors.dangerHover,
  },
  dangerText: {
    color: colors.onDanger,
    fontWeight: '800',
  },
});
