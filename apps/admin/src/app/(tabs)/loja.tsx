import { Ionicons } from '@expo/vector-icons';
import {
  formatPhone,
  formatTimeInput,
  isValidTime,
  moneyInput,
  newId,
  parseMoney,
  WEEKDAYS,
  type DeliveryZone,
  type StoreSettings,
} from '@poro/core';
import { Button, Card, Chip, colors, Field, fonts, Label, ListRow, Loading, Notice, RoundButton, Screen, SectionTitle } from '@poro/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { BranchSwitcher, NeedsBranch } from '@/components/branch-switcher';
import { useStoreSettings } from '@/hooks/use-data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { useAuth } from '@/store/auth';
import { useBranch } from '@/store/branch';

export default function Filial() {
  const { settings, update } = useStoreSettings();
  const { loading } = useBranch();

  return (
    <Screen maxWidth={ADMIN_MAX_WIDTH}>
      <Text style={styles.title}>Filial</Text>
      <Text style={styles.sub}>Dados, horários e entrega</Text>
      <BranchSwitcher allowAll={false} />
      {loading ? <Loading /> : !settings ? <NeedsBranch what="Os dados, horários e entrega" /> : <Form key={settings.id} settings={settings} onSave={update} />}
    </Screen>
  );
}

type ZoneDraft = { id: string; name: string; fee: string };

function Form({ settings, onSave }: { settings: StoreSettings; onSave: (patch: Partial<Omit<StoreSettings, 'id'>>) => Promise<StoreSettings> }) {
  const { session } = useAuth();
  const [name, setName] = useState(settings.name);
  const [phone, setPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [days, setDays] = useState<number[]>(settings.days);
  const [opensAt, setOpensAt] = useState(settings.opensAt);
  const [closesAt, setClosesAt] = useState(settings.closesAt);
  const [prep, setPrep] = useState(String(settings.prepMinutes));
  const [minOrder, setMinOrder] = useState(moneyInput(settings.minOrder));
  const [zones, setZones] = useState<ZoneDraft[]>(settings.zones.map((z) => ({ id: z.id, name: z.name, fee: moneyInput(z.fee) })));
  const [soundAlert, setSoundAlert] = useState(settings.soundAlert);
  const [newZone, setNewZone] = useState('');
  const [newFee, setNewFee] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);

  const minOrderValue = parseMoney(minOrder);
  const prepValue = Number(prep.replace(/\D/g, ''));
  const errors = {
    name: name.trim().length < 2 ? 'Informe o nome da filial' : '',
    phone: phone.replace(/\D/g, '').length < 10 ? 'Informe um telefone válido' : '',
    address: address.trim().length < 5 ? 'Informe o endereço' : '',
    opensAt: !isValidTime(opensAt) ? 'Horário inválido (HH:MM)' : '',
    closesAt: !isValidTime(closesAt) ? 'Horário inválido (HH:MM)' : isValidTime(opensAt) && closesAt <= opensAt ? 'Deve ser depois da abertura' : '',
    prep: prepValue < 5 || prepValue > 240 ? 'Entre 5 e 240 minutos' : '',
    minOrder: minOrderValue === null || minOrderValue < 0 ? 'Valor inválido' : '',
    days: days.length === 0 ? 'Selecione ao menos um dia' : '',
    zones: zones.some((z) => parseMoney(z.fee) === null) ? 'Há taxas inválidas' : '',
  };
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : '');
  const canEditStructure = session?.role !== 'funcionario';

  const toggleDay = (d: number) => setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));

  const addZone = () => {
    const fee = parseMoney(newFee);
    if (newZone.trim().length < 2 || fee === null) return;
    setZones((prev) => [...prev, { id: newId('zone'), name: newZone.trim(), fee: moneyInput(fee) }]);
    setNewZone('');
    setNewFee('');
  };

  const save = async () => {
    setSubmitted(true);
    setSaved(false);
    if (Object.values(errors).some(Boolean) || minOrderValue === null) return;
    const finalZones: DeliveryZone[] = zones.map((z) => ({ id: z.id, name: z.name, fee: parseMoney(z.fee) ?? 0 }));
    await onSave({
      name: name.trim(),
      phone,
      address: address.trim(),
      days,
      opensAt,
      closesAt,
      prepMinutes: prepValue,
      minOrder: minOrderValue,
      zones: finalZones,
      soundAlert,
    });
    setSaved(true);
  };

  return (
    <>
      {!canEditStructure ? <Notice kind="warning">Seu perfil só visualiza esta tela.</Notice> : null}

      <SectionTitle>Dados da filial</SectionTitle>
      <Card>
        <Field label="Nome" value={name} onChangeText={setName} error={show('name')} maxLength={50} editable={canEditStructure} />
        <Field label="Telefone" value={phone} onChangeText={(t) => setPhone(formatPhone(t))} error={show('phone')} keyboardType="phone-pad" editable={canEditStructure} />
        <Field label="Endereço" value={address} onChangeText={setAddress} error={show('address')} editable={canEditStructure} />
      </Card>

      <SectionTitle>Funcionamento</SectionTitle>
      <Card>
        <Label>Dias abertos</Label>
        <View style={styles.chips}>
          {WEEKDAYS.map((d, i) => (
            <Chip key={d} label={d} active={days.includes(i)} onPress={() => canEditStructure && toggleDay(i)} />
          ))}
        </View>
        {show('days') ? <Text style={styles.error}>{show('days')}</Text> : null}
        <View style={styles.pair}>
          <View style={{ flex: 1 }}>
            <Field label="Abre às" value={opensAt} onChangeText={(t) => setOpensAt(formatTimeInput(t))} error={show('opensAt')} keyboardType="number-pad" maxLength={5} editable={canEditStructure} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Fecha às" value={closesAt} onChangeText={(t) => setClosesAt(formatTimeInput(t))} error={show('closesAt')} keyboardType="number-pad" maxLength={5} editable={canEditStructure} />
          </View>
        </View>
        <View style={styles.pair}>
          <View style={{ flex: 1 }}>
            <Field label="Tempo de preparo (min)" value={prep} onChangeText={(t) => setPrep(t.replace(/\D/g, ''))} error={show('prep')} keyboardType="number-pad" maxLength={3} editable={canEditStructure} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Pedido mínimo (R$)" value={minOrder} onChangeText={setMinOrder} error={show('minOrder')} keyboardType="decimal-pad" editable={canEditStructure} />
          </View>
        </View>
      </Card>

      <SectionTitle>Taxa de entrega por bairro</SectionTitle>
      <Notice>O cliente só consegue pedir entrega para bairros cadastrados aqui.</Notice>
      <Card>
        {zones.length === 0 ? <Text style={styles.muted}>Nenhum bairro cadastrado.</Text> : null}
        {zones.map((z, i) => (
          <View key={z.id} style={[styles.zoneRow, i > 0 && styles.zoneBorder]}>
            <Text style={styles.zoneName}>{z.name}</Text>
            <Text style={styles.currency}>R$</Text>
            <View style={{ width: 90 }}>
              <Field label="" value={z.fee} onChangeText={(t) => setZones((prev) => prev.map((x) => (x.id === z.id ? { ...x, fee: t } : x)))} keyboardType="decimal-pad" editable={canEditStructure} />
            </View>
            {canEditStructure ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${z.name}`} onPress={() => setZones((prev) => prev.filter((x) => x.id !== z.id))} hitSlop={8}>
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            ) : null}
          </View>
        ))}
        {show('zones') ? <Text style={styles.error}>{show('zones')}</Text> : null}
        {canEditStructure ? (
          <View style={styles.addZone}>
            <View style={{ flex: 2 }}>
              <Field label="Novo bairro" value={newZone} onChangeText={setNewZone} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="Taxa (R$)" value={newFee} onChangeText={setNewFee} keyboardType="decimal-pad" />
            </View>
            <View style={{ paddingTop: 22, paddingBottom: 16 }}>
              <RoundButton a11y="Adicionar bairro" label="+" onPress={addZone} />
            </View>
          </View>
        ) : null}
      </Card>

      <SectionTitle>Alertas</SectionTitle>
      <Card style={styles.alertCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.alertTitle}>Som de pedido novo</Text>
          <Text style={styles.muted}>Toca um alerta quando chega um pedido nesta filial.</Text>
        </View>
        <Switch accessibilityLabel="Som de pedido novo" value={soundAlert} onValueChange={setSoundAlert} trackColor={{ true: colors.green, false: colors.border }} />
      </Card>

      {saved ? <Notice>Alterações salvas.</Notice> : null}
      <Button title="Salvar alterações" onPress={save} />

      <View style={{ height: 20 }} />
      <Card style={{ paddingVertical: 2, paddingHorizontal: 14 }}>
        {session?.role === 'dono' ? <ListRow first icon="people-outline" title="Equipe" subtitle="Quem tem acesso e a qual filial" onPress={() => router.push('/equipe')} /> : null}
        <ListRow first={session?.role !== 'dono'} icon="star-outline" title="Avaliações" subtitle="O que os clientes dizem" onPress={() => router.push('/avaliacoes')} />
        <ListRow icon="bar-chart-outline" title="Relatórios" subtitle="Faturamento por período e por filial" onPress={() => router.push('/relatorios')} />
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.text },
  sub: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.textMuted, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pair: { flexDirection: 'row', gap: 12 },
  error: { fontFamily: fonts.regular, fontSize: 12, color: colors.danger, marginBottom: 10 },
  muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted },
  zoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 8 },
  zoneBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  zoneName: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  currency: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  addZone: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 8 },
  alertCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  alertTitle: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },
});
