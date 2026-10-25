import { Ionicons } from '@expo/vector-icons';
import { closedReason, formatBRL, formatQty, isBranchOpen } from '@poro/core';
import { Button, Card, colors, EmptyState, Field, fonts, Notice, ProductIcon, radius, RoundButton, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/toast';
import { useCart } from '@/store/cart';
import { useLists, useSelectedBranch } from '@/store/data';

export default function Carrinho() {
  const { lines, total, changeQty, setNote, clear } = useCart();
  const { branch } = useSelectedBranch();
  const { save } = useLists();
  const toast = useToast();
  const [noteOpen, setNoteOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [listName, setListName] = useState('');

  const confirmClear = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Limpar o carrinho?')) clear();
      return;
    }
    Alert.alert('Limpar carrinho', 'Remover todos os itens?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar', style: 'destructive', onPress: clear },
    ]);
  };

  const saveList = () => {
    if (listName.trim().length < 2) return;
    save(listName, lines.map((l) => ({ productId: l.product.id, qty: l.qty })));
    setSaving(false);
    setListName('');
    toast.show('Lista salva');
  };

  const belowMin = total < branch.minOrder;
  const closed = !isBranchOpen(branch);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Carrinho</Text>
        {lines.length > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Limpar carrinho" onPress={confirmClear} hitSlop={8}>
            <Ionicons name="trash-outline" size={22} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>

      {lines.length === 0 ? (
        <EmptyState
          icon="cart-outline"
          title="Carrinho vazio"
          text="Explore produtos ou use a calculadora para montar sua compra."
          action={{ label: 'Explorar produtos', onPress: () => router.navigate('/explorar') }}
        />
      ) : (
        <>
          <Pressable accessibilityRole="button" onPress={() => router.push('/lojas')} style={styles.store}>
            <Ionicons name="storefront-outline" size={18} color={colors.greenDark} />
            <Text style={styles.storeText}>{branch.name}</Text>
            <Text style={styles.storeChange}>Trocar filial</Text>
          </Pressable>

          <Card>
            {lines.map(({ product, qty, total: lineTotal, note }, idx) => (
              <View key={product.id} style={[styles.row, idx > 0 && styles.rowBorder]}>
                <View style={styles.rowMain}>
                  <ProductIcon name={product.icon} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{product.name}</Text>
                    <Text style={styles.price}>{formatBRL(lineTotal)}</Text>
                    <Pressable accessibilityRole="button" onPress={() => setNoteOpen(noteOpen === product.id ? null : product.id)} hitSlop={6}>
                      <Text style={styles.noteLink}>{note ? `Obs.: ${note}` : 'Adicionar observação'}</Text>
                    </Pressable>
                  </View>
                  <View style={styles.qtyCtrl}>
                    <RoundButton size={30} a11y={`Diminuir ${product.name}`} label="−" onPress={() => changeQty(product.id, -1)} />
                    <Text style={styles.qty}>{formatQty(product, qty)}</Text>
                    <RoundButton size={30} a11y={`Aumentar ${product.name}`} label="+" onPress={() => changeQty(product.id, 1)} />
                  </View>
                </View>
                {noteOpen === product.id ? (
                  <TextInput
                    accessibilityLabel={`Observação para ${product.name}`}
                    value={note}
                    onChangeText={(t) => setNote(product.id, t)}
                    placeholder="Ex.: carne em bifes, ponto da carne"
                    placeholderTextColor="#aaa"
                    maxLength={120}
                    style={styles.noteInput}
                  />
                ) : null}
              </View>
            ))}
          </Card>

          {saving ? (
            <Card>
              <Field label="Nome da lista" value={listName} onChangeText={setListName} maxLength={40} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Button variant="ghost" title="Cancelar" onPress={() => setSaving(false)} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button title="Salvar" onPress={saveList} />
                </View>
              </View>
            </Card>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setSaving(true)} style={styles.saveLink}>
              <Ionicons name="bookmark-outline" size={18} color={colors.greenDark} />
              <Text style={styles.saveText}>Salvar como lista</Text>
            </Pressable>
          )}

          <View style={styles.totalBar}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatBRL(total)}</Text>
          </View>

          {closed ? <Notice kind="error">{branch.name}: {closedReason(branch)}. Você pode escolher outra filial.</Notice> : null}
          {belowMin ? (
            <Notice kind="warning">
              Pedido mínimo de {branch.name}: {formatBRL(branch.minOrder)}. Faltam {formatBRL(branch.minOrder - total)}.
            </Notice>
          ) : null}

          <Button title="Continuar" disabled={belowMin || closed} onPress={() => router.push('/finalizacao')} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontFamily: fonts.bold, fontSize: 20, color: colors.green },
  store: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  storeText: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  storeChange: { fontFamily: fonts.semibold, fontSize: 13, color: colors.greenDark },
  row: { paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  rowMain: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  price: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.greenDark },
  noteLink: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, textDecorationLine: 'underline', marginTop: 2 },
  noteInput: { marginTop: 10, borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 12, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  qtyCtrl: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qty: { fontFamily: fonts.bold, fontSize: 13, minWidth: 44, textAlign: 'center', color: colors.text },
  saveLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  saveText: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.greenDark },
  totalBar: { backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1.5, borderRadius: radius.lg, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  totalLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 19, color: colors.greenDark },
});
