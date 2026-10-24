import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import type { ComponentProps, ReactNode } from 'react';

import { colors, fonts, MAX_CONTENT_WIDTH, radius } from './theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Screen({
  children,
  edges = ['top'],
  maxWidth = MAX_CONTENT_WIDTH,
}: {
  children: ReactNode;
  edges?: Edge[];
  maxWidth?: number;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={[styles.content, { maxWidth }]}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'white' | 'outline' | 'ghost' | 'danger';
  disabled?: boolean;
  icon?: IconName;
}) {
  const textColor = {
    primary: colors.white,
    white: colors.green,
    outline: colors.white,
    ghost: colors.greenDark,
    danger: colors.danger,
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        variant === 'primary' && styles.btnPrimary,
        variant === 'white' && styles.btnWhite,
        variant === 'outline' && styles.btnOutline,
        variant === 'ghost' && styles.btnGhost,
        variant === 'danger' && styles.btnDanger,
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 },
      ]}>
      {icon ? <Ionicons name={icon} size={19} color={textColor} /> : null}
      <Text style={[styles.btnText, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

export function ProductIcon({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name as IconName} size={size * 0.52} color={colors.greenDark} />
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: colors.greenDark }]}>{label}</Text>
    </Pressable>
  );
}

export function RoundButton({ label, onPress, size = 36, a11y }: { label: string; onPress: () => void; size?: number; a11y: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11y}
      onPress={onPress}
      hitSlop={6}
      style={[styles.round, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.roundText, { fontSize: size * 0.5 }]}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string; error?: string }) {
  const { label, error, style, ...rest } = props;
  return (
    <View style={{ marginBottom: 16 }}>
      <Label>{label}</Label>
      <TextInput
        placeholderTextColor="#aaa"
        style={[styles.input, !!error && { borderColor: colors.danger }, style]}
        {...rest}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

export function TextLink({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8}>
      <Text style={styles.link}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, padding: 20, alignItems: 'center' },
  content: { width: '100%' },
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    padding: 20,
    marginBottom: 16,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  btn: { paddingVertical: 15, paddingHorizontal: 24, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  btnPrimary: { backgroundColor: colors.green },
  btnWhite: { backgroundColor: colors.white },
  btnOutline: { borderColor: 'rgba(255,255,255,0.7)', borderWidth: 2, paddingVertical: 13 },
  btnGhost: { borderColor: colors.greenMid, borderWidth: 2, paddingVertical: 13, backgroundColor: colors.white },
  btnDanger: { borderColor: colors.dangerBorder, borderWidth: 2, paddingVertical: 13, backgroundColor: colors.dangerBg },
  btnText: { fontFamily: fonts.bold, fontSize: 16 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: { borderColor: colors.green, backgroundColor: colors.greenLight },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.textMuted },
  round: {
    backgroundColor: colors.greenLight,
    borderColor: colors.greenMid,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundText: { fontFamily: fonts.bold, color: colors.greenDark, lineHeight: undefined },
  fieldError: { fontFamily: fonts.regular, fontSize: 12, color: colors.danger, marginTop: 4 },
  link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.greenDark, textDecorationLine: 'underline' },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 11,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },
});
