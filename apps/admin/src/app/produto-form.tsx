import {
  CATEGORIES,
  moneyInput,
  parseMoney,
  PRODUCT_ICONS,
  priceFactor,
  UNITS,
  type CatalogItem,
  type Category,
  type Unit,
} from '@poro/core';
import { Button, Card, Chip, colors, EmptyState, Field, fonts, Label, Loading, Notice, ProductIcon, Screen, SectionTitle } from '@poro/ui';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { BranchSwitcher, NeedsBranch } from '@/components/branch-switcher';
import { catalogRepo } from '@/data';
import { useCatalog } from '@/hooks/use-data';
import { confirm } from '@/lib/confirm';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { goBack } from '@/lib/nav';
import { useBranch } from '@/store/branch';

export default function ProdutoForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { branch } = useBranch();
  const { items, loading } = useCatalog();
  const editing = id ? items.find((i) => i.id === id) : undefined;

  if (id && !branch) {
    return (
      <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
        <BranchSwitcher allowAll={false} />
        <NeedsBranch what="Preço, estoque e disponibilidade" />
      </Screen>
    );
  }
  if (id && loading) return <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}><Loading /></Screen>;
  if (id && !editing) {
    return (
      <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
        <EmptyState icon="alert-circle-outline" title="Produto não encontrado" action={{ label: 'Voltar', onPress: () => goBack('/catalogo') }} />
      </Screen>
    );
  }
  return <Form editing={editing} branchId={branch?.id ?? null} branchName={branch?.name ?? null} />;
}

function Form({ editing, branchId, branchName }: { editing?: CatalogItem; branchId: string | null; branchName: string | null }) {
  const [name, setName] = useState(editing?.name ?? '');
  const [category, setCategory] = useState<Category>(editing?.category ?? 'churrasco');
  const [unit, setUnit] = useState<Unit>(editing?.unit ?? 'un');
  const [price, setPrice] = useState(editing ? moneyInput(editing.pricePerUnit * priceFactor(editing)) : '');
  const [perPerson, setPerPerson] = useState(editing ? String(editing.basePerPerson).replace('.', ',') : '');
  const [stock, setStock] = useState(editing?.stock != null ? String(editing.stock) : '');
  const [icon, setIcon] = useState<string>(editing?.icon ?? PRODUCT_ICONS[0]);
  const [active, setActive] = useState(editing?.active ?? true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const priceValue = parseMoney(price);
  const perPersonValue = perPerson.trim() ? parseMoney(perPerson) : 0;
  const stockValue = stock.trim() ? Number(stock.replace(/\D/g, '')) : null;

  const errors = {
    name: name.trim().length < 2 ? 'Informe o nome do produto' : '',
    price: priceValue === null || priceValue <= 0 ? 'Informe um preço válido' : '',
    perPerson: perPersonValue === null || perPersonValue < 0 ? 'Valor inválido' : '',
  };
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : '');
  const factor = priceFactor({ unit });
  const priceUnit = unit === 'g' ? 'kg' : unit;

  const save = async () => {
    setSubmitted(true);
    setError('');
    if (Object.values(errors).some(Boolean) || priceValue === null || perPersonValue === null) return;
    const data = {
      name: name.trim(),
      category,
      unit,
      icon,
      active,
      stock: stockValue,
      basePerPerson: perPersonValue,
      pricePerUnit: priceValue / factor,
      group: editing?.group,
    };
    try {
      if (editing && branchId) await catalogRepo.update(branchId, editing.id, data);
      else await catalogRepo.create(data);
      goBack('/catalogo');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar');
    }
  };

  const remove = () => {
    if (!editing) return;
    confirm('Excluir produto', `Excluir "${editing.name}" do catálogo de toda a rede?`, 'Excluir', async () => {
      await catalogRepo.remove(editing.id);
      goBack('/catalogo');
    });
  };

  return (
    <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
      <Stack.Screen options={{ title: editing ? 'Editar produto' : 'Novo produto' }} />

      <SectionTitle>Produto da rede</SectionTitle>
      <Notice>Nome, categoria, unidade e ícone valem para todas as filiais.</Notice>
      <Card>
        <Field label="Nome" value={name} onChangeText={setName} error={show('name')} maxLength={50} />

        <Label>Categoria</Label>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} active={category === c.id} onPress={() => setCategory(c.id)} />
          ))}
        </View>

        <Label>Unidade de venda</Label>
        <View style={styles.chips}>
          {UNITS.map((u) => (
            <Chip key={u.id} label={u.label} active={unit === u.id} onPress={() => setUnit(u.id)} />
          ))}
        </View>

        <Field
          label="Quantidade por pessoa (g, ml ou un)"
          value={perPerson}
          onChangeText={setPerPerson}
          error={show('perPerson')}
          keyboardType="decimal-pad"
        />

        <Label>Ícone</Label>
        <View style={styles.icons}>
          {PRODUCT_ICONS.map((i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Ícone ${i}`}
              accessibilityState={{ selected: icon === i }}
              onPress={() => setIcon(i)}
              style={[styles.iconWrap, icon === i && styles.iconActive]}>
              <ProductIcon name={i} size={40} />
            </Pressable>
          ))}
        </View>
      </Card>

      <SectionTitle>{editing && branchName ? `Nesta filial: ${branchName}` : 'Preço e estoque'}</SectionTitle>
      {!editing ? <Notice>Ao criar, o preço, o estoque e a disponibilidade valem para todas as filiais. Depois cada filial ajusta os seus.</Notice> : null}
      <Card>
        <Field label={`Preço por ${priceUnit} (R$)`} value={price} onChangeText={setPrice} error={show('price')} keyboardType="decimal-pad" />
        <Field label="Estoque (vazio = sem controle)" value={stock} onChangeText={(t) => setStock(t.replace(/\D/g, ''))} keyboardType="number-pad" />
        <View style={styles.activeRow}>
          <Text style={styles.activeLabel}>Disponível para venda</Text>
          <Switch value={active} onValueChange={setActive} trackColor={{ true: colors.green, false: colors.border }} accessibilityLabel="Disponível para venda" />
        </View>

        {error ? <Notice kind="error">{error}</Notice> : null}
        <Button title="Salvar produto" onPress={save} />
      </Card>

      {editing ? <Button variant="danger" title="Excluir da rede" onPress={remove} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  icons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  iconWrap: { padding: 4, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  iconActive: { borderColor: colors.green },
  activeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  activeLabel: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },
});
