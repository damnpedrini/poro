import { isValidEmail, normalizeEmail } from '@poro/core';
import { Button, Card, colors, Field, fonts, ListRow, Loading, Notice, Screen, SectionTitle } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { teamRepo } from '@/data';
import { useTeam } from '@/hooks/use-data';
import { confirm } from '@/lib/confirm';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';

export default function Equipe() {
  const { members, loading, reload } = useTeam();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const errors = {
    name: name.trim().length < 2 ? 'Informe o nome' : '',
    email: !isValidEmail(email) ? 'Informe um e-mail válido' : '',
  };

  const invite = async () => {
    setSubmitted(true);
    setError('');
    if (Object.values(errors).some(Boolean)) return;
    try {
      await teamRepo.invite(normalizeEmail(email), name.trim());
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
              subtitle={`${m.email}  ·  ${m.role === 'dono' ? 'Dono' : 'Funcionário'}`}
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

      <SectionTitle>Convidar funcionário</SectionTitle>
      <Notice>O convite é enviado por e-mail quando o banco de dados for conectado. Por enquanto o membro é apenas listado.</Notice>
      <Card>
        <Field label="Nome" value={name} onChangeText={setName} error={submitted ? errors.name : ''} />
        <Field label="E-mail" value={email} onChangeText={setEmail} error={submitted ? errors.email : ''} keyboardType="email-address" autoCapitalize="none" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Convidar" onPress={invite} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { paddingVertical: 2, paddingHorizontal: 14, marginBottom: 14 },
  remove: { fontFamily: fonts.semibold, fontSize: 13, color: colors.danger },
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
});
