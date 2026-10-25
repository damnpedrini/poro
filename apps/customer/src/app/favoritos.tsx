import { Ionicons } from '@expo/vector-icons';
import { ALL_PRODUCTS, defaultQty, formatBRL, priceFactor, priceUnitLabel } from '@poro/core';
import { Card, colors, EmptyState, fonts, Loading, ProductIcon, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { useCart } from '@/store/cart';
import { useFavorites } from '@/store/data';

export default function Favoritos() {
  const { ids, ready, toggle } = useFavorites();
  const { add } = useCart();
  const toast = useToast();
  const products = ALL_PRODUCTS.filter((p) => ids.includes(p.id));

  if (!ready) return <Screen edges={[]}><Loading /></Screen>;

  return (
    <Screen edges={[]}>
      {products.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="Nenhum favorito ainda"
          text="Toque no coração de um produto para salvá-lo aqui."
          action={{ label: 'Explorar produtos', onPress: () => router.navigate('/explorar') }}
        />
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {products.map((p, i) => (
            <View key={p.id} style={[styles.row, i > 0 && styles.border]}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/produto/[id]', params: { id: p.id } })}
                style={styles.main}>
                <ProductIcon name={p.icon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{p.name}</Text>
                  <Text style={styles.price}>
                    {formatBRL(p.pricePerUnit * priceFactor(p))} / {priceUnitLabel(p)}
                  </Text>
                </View>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${p.name} dos favoritos`} onPress={() => toggle(p.id)} hitSlop={8}>
                <Ionicons name="heart" size={22} color={colors.danger} />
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
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  border: { borderTopWidth: 1, borderTopColor: colors.border },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },
  price: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  add: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
});
