import { Ionicons } from '@expo/vector-icons';
import {
  ALL_PRODUCTS,
  categoryLabel,
  defaultQty,
  formatBRL,
  formatQty,
  lineTotal,
  priceFactor,
  priceUnitLabel,
  stepFor,
} from '@poro/core';
import { Button, Card, colors, EmptyState, fonts, IconButton, Label, ProductIcon, RoundButton, Screen } from '@poro/ui';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/toast';
import { goBack } from '@/lib/nav';
import { useCart } from '@/store/cart';
import { useFavorites } from '@/store/data';

export default function Produto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = ALL_PRODUCTS.find((p) => p.id === id);
  const { add, setNote } = useCart();
  const { isFavorite, toggle } = useFavorites();
  const toast = useToast();
  const [qty, setQty] = useState(product ? defaultQty(product) : 1);
  const [note, setNoteText] = useState('');

  if (!product) {
    return (
      <Screen edges={[]}>
        <EmptyState icon="alert-circle-outline" title="Produto não encontrado" action={{ label: 'Voltar', onPress: () => router.back() }} />
      </Screen>
    );
  }

  const step = stepFor(product);
  const fav = isFavorite(product.id);

  const addToCart = () => {
    add(product, qty);
    if (note.trim()) setNote(product.id, note.trim());
    toast.show(`${product.name} adicionado`);
    goBack('/explorar');
  };

  return (
    <Screen edges={[]}>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <IconButton
              icon={fav ? 'heart' : 'heart-outline'}
              label={fav ? 'Remover dos favoritos' : 'Favoritar'}
              color={fav ? colors.danger : colors.green}
              onPress={() => toggle(product.id)}
            />
          ),
        }}
      />

      <View style={styles.hero}>
        <ProductIcon name={product.icon} size={88} />
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.category}>{categoryLabel(product.category)}</Text>
        <Text style={styles.price}>
          {formatBRL(product.pricePerUnit * priceFactor(product))} <Text style={styles.unit}>/ {priceUnitLabel(product)}</Text>
        </Text>
      </View>

      <Card>
        <Label>Quantidade</Label>
        <View style={styles.stepper}>
          <RoundButton a11y="Diminuir quantidade" label="−" onPress={() => setQty((q) => Math.max(step, q - step))} />
          <Text style={styles.qty}>{formatQty(product, qty)}</Text>
          <RoundButton a11y="Aumentar quantidade" label="+" onPress={() => setQty((q) => q + step)} />
        </View>

        <Label>Observação (opcional)</Label>
        <TextInput
          accessibilityLabel="Observação"
          value={note}
          onChangeText={setNoteText}
          placeholder="Ex.: carne em bifes"
          placeholderTextColor="#aaa"
          maxLength={120}
          style={styles.note}
        />
      </Card>

      <View style={styles.infoRow}>
        <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
        <Text style={styles.info}>Preço de referência; pode variar conforme a loja.</Text>
      </View>

      <Button title={`Adicionar  ·  ${formatBRL(lineTotal(product, qty))}`} onPress={addToCart} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6, marginBottom: 20 },
  name: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.text, marginTop: 10, textAlign: 'center' },
  category: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  price: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.greenDark, marginTop: 4 },
  unit: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  qty: { fontFamily: fonts.bold, fontSize: 20, minWidth: 80, textAlign: 'center', color: colors.text },
  note: { borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  info: { flex: 1, fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
});
