import { Ionicons } from '@expo/vector-icons';
import {
  ALL_PRODUCTS,
  formatBRL,
  formatAddress,
  isActiveOrder,
  statusLabel,
  priceFactor,
  priceUnitLabel,
} from '@poro/core';
import { Badge, Card, colors, fonts, IconButton, Logo, ProductIcon, radius, Screen, SectionTitle, type IconName } from '@poro/ui';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAddresses, useNotifications, useOrders, useSelectedBranch } from '@/store/data';
import { branchMeta } from '@/lib/branch-meta';

const BANNERS: { icon: IconName; title: string; text: string; href: '/calculadora' | '/carteira' | '/indicar'; tone: string }[] = [
  { icon: 'calculator-outline', title: 'Monte sua compra', text: 'Quantidades e valores dentro do seu orçamento', href: '/calculadora', tone: '#0B3A21' },
  { icon: 'wallet-outline', title: 'Cashback de 2%', text: 'Em todo pedido entregue', href: '/carteira', tone: '#1F7A45' },
  { icon: 'gift-outline', title: 'Indique e ganhe', text: 'R$ 10 para você e para o amigo', href: '/indicar', tone: '#2E8B57' },
];

const SHORTCUTS: { icon: IconName; label: string; href: '/calculadora' | '/favoritos' | '/listas' | '/ajuda' }[] = [
  { icon: 'calculator-outline', label: 'Calculadora', href: '/calculadora' },
  { icon: 'heart-outline', label: 'Favoritos', href: '/favoritos' },
  { icon: 'list-outline', label: 'Listas', href: '/listas' },
  { icon: 'help-circle-outline', label: 'Ajuda', href: '/ajuda' },
];

export default function Home() {
  const { branch } = useSelectedBranch();
  const { defaultAddress } = useAddresses();
  const meta = branchMeta(branch, defaultAddress?.neighborhood);
  const { unread } = useNotifications();
  const { orders } = useOrders();
  const active = orders.find((o) => isActiveOrder(o.status));

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Logo size={40} />
          <Text style={styles.logoText}>Poró</Text>
        </View>
        <View>
          <IconButton icon="notifications-outline" label="Notificações" onPress={() => router.push('/notificacoes')} />
          {unread > 0 ? (
            <View style={styles.bell}>
              <Badge count={unread} />
            </View>
          ) : null}
        </View>
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/enderecos')} style={styles.place}>
        <Ionicons name="location-outline" size={18} color={colors.greenDark} />
        <Text style={styles.placeText} numberOfLines={1}>
          {defaultAddress ? formatAddress(defaultAddress) : 'Adicionar endereço de entrega'}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
      </Pressable>

      <Pressable accessibilityRole="button" onPress={() => router.push('/lojas')}>
        <Card style={styles.storeCard}>
          <View style={styles.storeIcon}>
            <Ionicons name={branch.icon as IconName} size={22} color={colors.greenDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.storeName}>{branch.name}</Text>
            <Text style={styles.storeMeta}>
              {meta.etaText}  ·  {meta.feeText}  ·  Mín. {formatBRL(branch.minOrder)}
            </Text>
            <Text style={[styles.storeStatus, { color: meta.open ? colors.greenDark : colors.danger }]}>{meta.statusText}</Text>
          </View>
          <Text style={styles.change}>Trocar filial</Text>
        </Card>
      </Pressable>

      {active ? (
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/pedido/[id]', params: { id: active.id } })}>
          <View style={styles.active}>
            <Ionicons name="bicycle-outline" size={22} color={colors.white} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activeTitle}>Pedido #{active.number} em andamento</Text>
              <Text style={styles.activeSub}>{statusLabel(active)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.white} />
          </View>
        </Pressable>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.banners} style={{ flexGrow: 0 }}>
        {BANNERS.map((b) => (
          <Pressable key={b.title} accessibilityRole="button" onPress={() => router.push(b.href)} style={[styles.banner, { backgroundColor: b.tone }]}>
            <Ionicons name={b.icon} size={28} color={colors.white} />
            <Text style={styles.bannerTitle}>{b.title}</Text>
            <Text style={styles.bannerText}>{b.text}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.shortcuts}>
        {SHORTCUTS.map((s) => (
          <Pressable key={s.label} accessibilityRole="button" onPress={() => router.push(s.href)} style={styles.shortcut}>
            <View style={styles.shortcutIcon}>
              <Ionicons name={s.icon} size={22} color={colors.greenDark} />
            </View>
            <Text style={styles.shortcutLabel}>{s.label}</Text>
          </Pressable>
        ))}
      </View>

      <SectionTitle action={{ label: 'Ver tudo', onPress: () => router.navigate('/explorar') }}>Populares</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        {ALL_PRODUCTS.filter((p) => ['carne-bovina', 'cerveja-lata', 'pao-frances', 'arroz-5kg', 'leite-integral'].includes(p.id)).map((p, i) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/produto/[id]', params: { id: p.id } })}
            style={[styles.productRow, i > 0 && styles.productBorder]}>
            <ProductIcon name={p.icon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.productName}>{p.name}</Text>
              <Text style={styles.productPrice}>
                {formatBRL(p.pricePerUnit * priceFactor(p))} / {priceUnitLabel(p)}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoText: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.greenDark },
  bell: { position: 'absolute', top: -6, right: -8 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  placeText: { flex: 1, fontFamily: fonts.semibold, fontSize: 13.5, color: colors.text },
  storeCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 12 },
  storeIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
  storeName: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  storeMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, marginTop: 2 },
  storeStatus: { fontFamily: fonts.semibold, fontSize: 12, marginTop: 2 },
  change: { fontFamily: fonts.semibold, fontSize: 13, color: colors.greenDark },
  active: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.greenDark, borderRadius: radius.md, padding: 14, marginBottom: 12 },
  activeTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.white },
  activeSub: { fontFamily: fonts.regular, fontSize: 12.5, color: 'rgba(255,255,255,0.85)' },
  banners: { gap: 12, paddingVertical: 4 },
  banner: { width: 220, borderRadius: radius.lg, padding: 16, gap: 4 },
  bannerTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.white, marginTop: 6 },
  bannerText: { fontFamily: fonts.regular, fontSize: 12.5, color: 'rgba(255,255,255,0.85)' },
  shortcuts: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 18 },
  shortcut: { alignItems: 'center', gap: 6, flex: 1 },
  shortcutIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.greenLight, alignItems: 'center', justifyContent: 'center' },
  shortcutLabel: { fontFamily: fonts.medium, fontSize: 12, color: colors.text },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  productBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  productName: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },
  productPrice: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
});
