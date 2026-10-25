import {
  detectBrand,
  formatCardNumber,
  formatExpiry,
  isValidExpiry,
  isValidLuhn,
} from '@poro/core';
import { Button, Card, Field, Notice, Screen } from '@poro/ui';
import { useState } from 'react';

import { useToast } from '@/components/toast';
import { goBack } from '@/lib/nav';
import { useCards } from '@/store/data';

export default function CartaoNovo() {
  const { add } = useCards();
  const toast = useToast();
  const [holder, setHolder] = useState('');
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const errors = {
    holder: holder.trim().length < 3 ? 'Informe o nome impresso no cartão' : '',
    number: !isValidLuhn(number) ? 'Número de cartão inválido' : '',
    expiry: !isValidExpiry(expiry) ? 'Validade inválida' : '',
  };
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : '');

  const save = () => {
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    const digits = number.replace(/\D/g, '');
    add({ brand: detectBrand(digits), last4: digits.slice(-4), holder: holder.trim().toUpperCase(), expiry });
    toast.show('Cartão adicionado');
    goBack('/carteira');
  };

  return (
    <Screen edges={[]}>
      <Notice>Por segurança, guardamos apenas a bandeira e os 4 últimos dígitos. O número completo e o código de segurança não ficam salvos.</Notice>
      <Card>
        <Field label="Nome no cartão" value={holder} onChangeText={setHolder} error={show('holder')} autoCapitalize="characters" autoComplete="cc-name" />
        <Field
          label="Número do cartão"
          value={number}
          onChangeText={(t) => setNumber(formatCardNumber(t))}
          error={show('number')}
          keyboardType="number-pad"
          autoComplete="cc-number"
          maxLength={23}
        />
        <Field
          label="Validade (MM/AA)"
          value={expiry}
          onChangeText={(t) => setExpiry(formatExpiry(t))}
          error={show('expiry')}
          keyboardType="number-pad"
          autoComplete="cc-exp"
          maxLength={5}
        />
        <Button title="Salvar cartão" onPress={save} />
      </Card>
    </Screen>
  );
}
