import { findProduct, formatBRL, formatDate, lineTotal, type SavedList } from '@poro/core';
import { Button, Card, colors, EmptyState, fonts, Loading, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { useCart } from '@/store/cart';
import { useLists } from '@/store/data';

export default function Listas() {
  const { lists, ready, remove } = useLists();
  const { addMany } = useCart();
  const toast = useToast();

  const items = (l: SavedList) =>
    l.lines.flatMap((line) => {
      const product = findProduct(line.productId);
      return product ? [{ product, qty: line.qty }] : [];
    });

  const addAll = (l: SavedList) => {
    addMany(items(l));
    toast.show('Itens adicionados ao carrinho');
    router.navigate('/carrinho');
  };

  const confirmRemove = (l: SavedList) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`Excluir a lista "${l.name}"?`)) remove(l.id);
      return;
    }
    Alert.alert('Excluir lista', `Excluir "${l.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => remove(l.id) },
    ]);
  };

  if (!ready) return <Screen edges={[]}><Loading /></Screen>;

  return (
    <Screen edges={[]}>
      {lists.length === 0 ? (
        <EmptyState
          icon="list-outline"
          title="Nenhuma lista salva"
          text='No carrinho, toque em "Salvar como lista" para guardar uma compra e repeti-la quando quiser.'
          action={{ label: 'Ir ao carrinho', onPress: () => router.navigate('/carrinho') }}
        />
      ) : (
        lists.map((l) => {
          const resolved = items(l);
          const total = resolved.reduce((s, i) => s + lineTotal(i.product, i.qty), 0);
          return (
            <Card key={l.id} style={styles.card}>
              <View style={styles.top}>
                <Text style={styles.name}>{l.name}</Text>
                <Text style={styles.total}>{formatBRL(total)}</Text>
              </View>
              <Text style={styles.meta}>
                {resolved.length} {resolved.length === 1 ? 'item' : 'itens'}  ·  criada em {formatDate(l.createdAt)}
              </Text>
              <Text style={styles.items} numberOfLines={2}>
                {resolved.map((i) => i.product.name).join(', ')}
              </Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                <View style={{ flex: 1 }}>
                  <Button variant="danger" title="Excluir" onPress={() => confirmRemove(l)} />
                </View>
                <View style={{ flex: 2 }}>
                  <Button icon="cart-outline" title="Adicionar ao carrinho" onPress={() => addAll(l)} />
                </View>
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, marginBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { flex: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  total: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.greenDark },
  meta: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  items: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, marginTop: 8 },
});
