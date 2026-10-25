import { Ionicons } from '@expo/vector-icons';
import {
  ALL_PRODUCTS,
  CATEGORIES,
  defaultQty,
  formatBRL,
  priceFactor,
  priceUnitLabel,
  type Category,
} from '@poro/core';
import { Card, Chip, colors, EmptyState, fonts, ProductIcon, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/toast';
import { useCart } from '@/store/cart';
import { useFavorites } from '@/store/data';

type Filter = Category | 'todos' | 'favoritos';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function Explorar() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('todos');
  const { add } = useCart();
  const { ids, toggle } = useFavorites();
  const toast = useToast();

  const q = norm(query.trim());
  const visible = ALL_PRODUCTS.filter((p) => {
    if (filter === 'favoritos' && !ids.includes(p.id)) return false;
    if (filter !== 'todos' && filter !== 'favoritos' && p.category !== filter) return false;
    return !q || norm(p.name).includes(q);
  });

  return (
    <Screen>
      <Text style={styles.title}>Explorar</Text>

      <View style={styles.search}>
        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
        <TextInput
          accessibilityLabel="Buscar produto"
          placeholder="Buscar produto"
          placeholderTextColor="#aaa"
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chips}>
        <Chip label="Todos" active={filter === 'todos'} onPress={() => setFilter('todos')} />
        <Chip label="Favoritos" active={filter === 'favoritos'} onPress={() => setFilter('favoritos')} />
        {CATEGORIES.map((c) => (
          <Chip key={c.id} label={c.label} active={filter === c.id} onPress={() => setFilter(c.id)} />
        ))}
      </ScrollView>

      {visible.length === 0 ? (
        <EmptyState
          icon={filter === 'favoritos' ? 'heart-outline' : 'search-outline'}
          title={filter === 'favoritos' ? 'Nenhum favorito ainda' : 'Nada encontrado'}
          text={filter === 'favoritos' ? 'Toque no coração de um produto para salvá-lo aqui.' : 'Tente outro nome ou categoria.'}
        />
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {visible.map((p, i) => {
            const fav = ids.includes(p.id);
            return (
              <View key={p.id} style={[styles.row, i > 0 && styles.rowBorder]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ver ${p.name}`}
                  onPress={() => router.push({ pathname: '/produto/[id]', params: { id: p.id } })}
                  style={styles.rowMain}>
                  <ProductIcon name={p.icon} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{p.name}</Text>
                    <Text style={styles.price}>
                      {formatBRL(p.pricePerUnit * priceFactor(p))} / {priceUnitLabel(p)}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={fav ? `Remover ${p.name} dos favoritos` : `Favoritar ${p.name}`}
                  onPress={() => toggle(p.id)}
                  hitSlop={8}>
                  <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? colors.danger : colors.textMuted} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Adicionar ${p.name} ao carrinho`}
                  onPress={() => {
                    add(p, defaultQty(p));
                    toast.show(`${p.name} adicionado`);
                  }}
                  style={styles.add}>
                  <Ionicons name="add" size={20} color={colors.white} />
                </Pressable>
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.green, marginBottom: 14 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, marginBottom: 12 },
  searchInput: { flex: 1, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  chipScroll: { flexGrow: 0, marginBottom: 14 },
  chips: { gap: 8, paddingRight: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },
  price: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  add: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
});
