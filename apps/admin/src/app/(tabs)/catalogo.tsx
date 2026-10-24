import { Ionicons } from '@expo/vector-icons';
import { formatBRL, parseBRL, type CatalogItem } from '@poro/core';
import { Card, colors, fonts, ProductIcon, Screen } from '@poro/ui';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { catalogRepo } from '@/data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';

type Patch = Parameters<typeof catalogRepo.update>[1];

// Produtos vendidos em gramas têm preço guardado por grama; o lojista edita por kg.
const priceFactor = (item: CatalogItem) => (item.unit === 'g' ? 1000 : 1);
const priceUnit = (item: CatalogItem) => (item.unit === 'g' ? 'kg' : item.unit);
const toInput = (n: number) => n.toFixed(2).replace('.', ',');

export default function Catalogo() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    catalogRepo.list().then(setItems);
  }, []);

  const update = async (id: string, patch: Patch) => {
    const updated = await catalogRepo.update(id, patch);
    setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
  };

  const q = query.trim().toLowerCase();
  const visible = q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;
  const inactive = items.filter((i) => !i.active).length;

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <Text style={styles.title}>Catálogo</Text>
      <Text style={styles.sub}>
        {items.length} produtos{inactive > 0 ? `, ${inactive} indisponível${inactive > 1 ? 'is' : ''}` : ''}
      </Text>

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
      </View>

      <Card style={{ paddingVertical: 8 }}>
        {visible.length === 0 && <Text style={styles.empty}>Nenhum produto encontrado.</Text>}
        {visible.map((item, idx) => (
          <Row key={`${item.id}-${item.pricePerUnit}`} item={item} first={idx === 0} onUpdate={(patch) => update(item.id, patch)} />
        ))}
      </Card>
    </Screen>
  );
}

function Row({ item, first, onUpdate }: { item: CatalogItem; first: boolean; onUpdate: (patch: Patch) => void }) {
  const factor = priceFactor(item);
  const [text, setText] = useState(toInput(item.pricePerUnit * factor));

  const commit = () => {
    const value = parseBRL(text);
    if (value === null || value < 0) {
      setText(toInput(item.pricePerUnit * factor));
      return;
    }
    onUpdate({ pricePerUnit: value / factor });
  };

  return (
    <View style={[styles.row, !first && styles.rowBorder, !item.active && { opacity: 0.5 }]}>
      <ProductIcon name={item.icon} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.rowSub}>
          {formatBRL(item.pricePerUnit * factor)} / {priceUnit(item)}
        </Text>
      </View>
      <View style={styles.priceBox}>
        <Text style={styles.currency}>R$</Text>
        <TextInput
          accessibilityLabel={`Preço de ${item.name}`}
          value={text}
          onChangeText={setText}
          onEndEditing={commit}
          onSubmitEditing={commit}
          keyboardType="decimal-pad"
          style={styles.input}
          selectTextOnFocus
        />
      </View>
      <Switch
        accessibilityLabel={`${item.name} disponível`}
        value={item.active}
        onValueChange={(active) => onUpdate({ active })}
        trackColor={{ true: colors.green, false: colors.border }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  sub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.textMuted, marginBottom: 16 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchInput: { flex: 1, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  empty: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, textAlign: 'center', paddingVertical: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  rowSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 8,
    backgroundColor: colors.white,
  },
  currency: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted, marginRight: 4 },
  input: { width: 60, paddingVertical: 6, textAlign: 'right', fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
});
