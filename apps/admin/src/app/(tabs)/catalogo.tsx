import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, categoryLabel, catalogItemLow, formatBRL, priceFactor, priceUnitLabel, type Category } from '@poro/core';
import { Button, Card, Chip, colors, EmptyState, fonts, Loading, ProductIcon, Screen } from '@poro/ui';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { BranchSwitcher, NeedsBranch } from '@/components/branch-switcher';
import { catalogRepo } from '@/data';
import { useCatalog } from '@/hooks/use-data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { useBranch } from '@/store/branch';

export default function Catalogo() {
  const { branch } = useBranch();
  const { items, loading, reload, branchId } = useCatalog();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'todas'>('todas');

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const toggle = async (id: string, active: boolean) => {
    if (!branchId) return;
    await catalogRepo.update(branchId, id, { active });
    reload();
  };

  const q = query.trim().toLowerCase();
  const visible = items.filter((i) => (category === 'todas' || i.category === category) && (!q || i.name.toLowerCase().includes(q)));
  const inactive = items.filter((i) => !i.active).length;
  const lowStock = items.filter((i) => catalogItemLow(i)).length;

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Catálogo</Text>
          <Text style={styles.sub}>
            {branch ? `${branch.name}  ·  ` : ''}
            {items.length} produto{items.length === 1 ? '' : 's'}
            {inactive > 0 ? `, ${inactive} ${inactive > 1 ? 'indisponíveis' : 'indisponível'}` : ''}
            {lowStock > 0 ? `, ${lowStock} com estoque baixo` : ''}
          </Text>
        </View>
        <View style={{ width: 150 }}>
          <Button icon="add" title="Novo produto" onPress={() => router.push('/produto-form')} />
        </View>
      </View>

      <BranchSwitcher allowAll={false} />

      {!branch ? (
        <NeedsBranch what="Preço, estoque e disponibilidade" />
      ) : (
        <>
          <View style={styles.search}>
            <Ionicons name="search-outline" size={18} color={colors.textMuted} />
            <TextInput
              accessibilityLabel="Buscar produto"
              value={query}
              onChangeText={setQuery}
              style={styles.searchInput}
              placeholder="Buscar produto"
              placeholderTextColor="#aaa"
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
            <Chip label="Todas" active={category === 'todas'} onPress={() => setCategory('todas')} />
            {CATEGORIES.map((c) => (
              <Chip key={c.id} label={c.label} active={category === c.id} onPress={() => setCategory(c.id)} />
            ))}
          </ScrollView>

          {loading ? (
            <Loading />
          ) : visible.length === 0 ? (
            <EmptyState icon="pricetags-outline" title="Nenhum produto encontrado" />
          ) : (
            <Card style={{ paddingVertical: 4 }}>
              {visible.map((item, idx) => (
                <View key={item.id} style={[styles.row, idx > 0 && styles.rowBorder, !item.active && { opacity: 0.55 }]}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Editar ${item.name}`}
                    onPress={() => router.push({ pathname: '/produto-form', params: { id: item.id } })}
                    style={styles.rowMain}>
                    <ProductIcon name={item.icon} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{item.name}</Text>
                      <Text style={styles.rowSub}>
                        {categoryLabel(item.category)}  ·  {formatBRL(item.pricePerUnit * priceFactor(item))} / {priceUnitLabel(item)}
                      </Text>
                      {item.stock !== null ? (
                        <Text style={[styles.stock, catalogItemLow(item) && { color: colors.danger }]}>Estoque: {item.stock}</Text>
                      ) : null}
                    </View>
                  </Pressable>
                  <Switch
                    accessibilityLabel={`${item.name} disponível`}
                    value={item.active}
                    onValueChange={(v) => toggle(item.id, v)}
                    trackColor={{ true: colors.green, false: colors.border }}
                  />
                </View>
              ))}
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  sub: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  chipScroll: { flexGrow: 0, marginBottom: 14 },
  chips: { gap: 8, paddingRight: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  rowSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  stock: { fontFamily: fonts.medium, fontSize: 11.5, color: colors.textMuted, marginTop: 1 },
});
