import { isValidEmail, normalizeEmail, ROLE_LABEL, type StaffRole } from '@poro/core';
import { Button, Card, Chip, colors, EmptyState, Field, fonts, Label, ListRow, Loading, Notice, Screen, SectionTitle } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { teamRepo } from '@/data';
import { useTeam } from '@/hooks/use-data';
import { confirm } from '@/lib/confirm';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { useAuth } from '@/store/auth';
import { useBranch } from '@/store/branch';

export default function Equipe() {
  const { session } = useAuth();
  const { branches } = useBranch();
  const { members, loading, reload } = useTeam();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Exclude<StaffRole, 'dono'>>('funcionario');
  const [branchId, setBranchId] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (session?.role !== 'dono') {
    return (
      <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
        <EmptyState icon="lock-closed-outline" title="Acesso restrito" text="Só o dono da rede gerencia a equipe." />
      </Screen>
    );
  }

  const branchName = (id: string | null) => (id ? (branches.find((b) => b.id === id)?.name ?? id) : 'Todas as filiais');

  const errors = {
    name: name.trim().length < 2 ? 'Informe o nome' : '',
    email: !isValidEmail(email) ? 'Informe um e-mail válido' : '',
    branch: !branchId ? 'Escolha a filial' : '',
  };

  const invite = async () => {
    setSubmitted(true);
    setError('');
    if (Object.values(errors).some(Boolean)) return;
    try {
      await teamRepo.invite({ email: normalizeEmail(email), name: name.trim(), role, branchId });
      setName('');
      setEmail('');
      setSubmitted(false);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível convidar');
    }
  };

  const remove = (id: string, memberName: string) =>
    confirm('Remover da equipe', `Remover ${memberName}? Essa pessoa perde o acesso ao painel.`, 'Remover', async () => {
      try {
        await teamRepo.remove(id);
        reload();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Não foi possível remover');
      }
    });

  return (
    <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
      <SectionTitle>Membros</SectionTitle>
      {loading ? (
        <Loading />
      ) : (
        <Card style={styles.group}>
          {members.map((m, i) => (
            <ListRow
              key={m.id}
              first={i === 0}
              icon={m.role === 'dono' ? 'shield-checkmark-outline' : 'person-outline'}
              title={m.name}
              subtitle={`${m.email}  ·  ${ROLE_LABEL[m.role]}  ·  ${branchName(m.branchId)}`}
              right={
                m.role === 'dono' ? undefined : (
                  <Text accessibilityRole="button" onPress={() => remove(m.id, m.name)} style={styles.remove}>
                    Remover
                  </Text>
                )
              }
            />
          ))}
        </Card>
      )}

      <SectionTitle>Convidar para a equipe</SectionTitle>
      <Notice>O convite é enviado por e-mail quando o banco de dados for conectado. Por enquanto o membro é apenas listado.</Notice>
      <Card>
        <Field label="Nome" value={name} onChangeText={setName} error={submitted ? errors.name : ''} />
        <Field label="E-mail" value={email} onChangeText={setEmail} error={submitted ? errors.email : ''} keyboardType="email-address" autoCapitalize="none" />

        <Label>Papel</Label>
        <View style={styles.chips}>
          <Chip label="Gerente da filial" active={role === 'gerente'} onPress={() => setRole('gerente')} />
          <Chip label="Funcionário" active={role === 'funcionario'} onPress={() => setRole('funcionario')} />
        </View>

        <Label>Filial</Label>
        <View style={styles.chips}>
          {branches.map((b) => (
            <Chip key={b.id} label={b.name} active={branchId === b.id} onPress={() => setBranchId(b.id)} />
          ))}
        </View>
        {submitted && errors.branch ? <Text style={styles.error}>{errors.branch}</Text> : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Convidar" onPress={invite} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { paddingVertical: 2, paddingHorizontal: 14, marginBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  remove: { fontFamily: fonts.semibold, fontSize: 13, color: colors.danger },
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
});
