import { AuthError, MIN_PASSWORD_LENGTH } from '@poro/core';
import { Button, Card, colors, Field, fonts, Notice, Screen, SectionTitle } from '@poro/ui';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, Text } from 'react-native';

import { useToast } from '@/components/toast';
import { useAuth } from '@/store/auth';

export default function Seguranca() {
  const { changePassword, deleteAccount } = useAuth();
  const toast = useToast();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwSubmitted, setPwSubmitted] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const [delPassword, setDelPassword] = useState('');
  const [delError, setDelError] = useState('');
  const [delBusy, setDelBusy] = useState(false);

  const pwErrors = {
    current: !current ? 'Informe a senha atual' : '',
    next: next.length < MIN_PASSWORD_LENGTH ? `Mínimo de ${MIN_PASSWORD_LENGTH} caracteres` : '',
    confirm: confirm !== next ? 'As senhas não conferem' : '',
  };

  const savePassword = async () => {
    setPwSubmitted(true);
    setPwError('');
    if (Object.values(pwErrors).some(Boolean)) return;
    setPwBusy(true);
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      setPwSubmitted(false);
      toast.show('Senha alterada');
    } catch (err) {
      setPwError(err instanceof AuthError ? err.message : 'Não foi possível alterar a senha');
    } finally {
      setPwBusy(false);
    }
  };

  const runDelete = async () => {
    setDelBusy(true);
    setDelError('');
    try {
      await deleteAccount(delPassword);
    } catch (err) {
      setDelError(err instanceof AuthError ? err.message : 'Não foi possível excluir a conta');
      setDelBusy(false);
    }
  };

  const confirmDelete = () => {
    if (!delPassword) {
      setDelError('Informe sua senha para confirmar');
      return;
    }
    if (Platform.OS === 'web') {
      if (window.confirm('Excluir sua conta definitivamente? Esta ação não pode ser desfeita.')) runDelete();
      return;
    }
    Alert.alert('Excluir conta', 'Esta ação é definitiva e não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: runDelete },
    ]);
  };

  return (
    <Screen edges={[]}>
      <SectionTitle>Alterar senha</SectionTitle>
      <Card>
        <Field label="Senha atual" value={current} onChangeText={setCurrent} error={pwSubmitted ? pwErrors.current : ''} secureTextEntry autoComplete="current-password" />
        <Field label="Nova senha" value={next} onChangeText={setNext} error={pwSubmitted ? pwErrors.next : ''} secureTextEntry autoComplete="new-password" />
        <Field label="Confirmar nova senha" value={confirm} onChangeText={setConfirm} error={pwSubmitted ? pwErrors.confirm : ''} secureTextEntry autoComplete="new-password" />
        {pwError ? <Text style={styles.error}>{pwError}</Text> : null}
        <Button title={pwBusy ? 'Salvando…' : 'Alterar senha'} disabled={pwBusy} onPress={savePassword} />
      </Card>

      <SectionTitle>Excluir conta</SectionTitle>
      <Notice kind="warning">Ao excluir, seus dados, endereços, pedidos e saldo são removidos de forma definitiva.</Notice>
      <Card>
        <Field label="Confirme com sua senha" value={delPassword} onChangeText={setDelPassword} secureTextEntry autoComplete="current-password" />
        {delError ? <Text style={styles.error}>{delError}</Text> : null}
        <Button variant="danger" title={delBusy ? 'Excluindo…' : 'Excluir minha conta'} disabled={delBusy} onPress={confirmDelete} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { fontFamily: fonts.regular, fontSize: 13, color: colors.danger, marginBottom: 12 },
});
