import { formatDateTime } from '@poro/core';
import { Button, Card, Chip, colors, Field, fonts, Label, Notice, Screen, SectionTitle } from '@poro/ui';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/toast';
import { PROBLEM_TOPICS } from '@/content/faq';
import { goBack } from '@/lib/nav';
import { useNotifications, useOrders, useTickets } from '@/store/data';

export default function Problema() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const { orders } = useOrders();
  const { tickets, add } = useTickets();
  const { push } = useNotifications();
  const toast = useToast();

  const [topic, setTopic] = useState<string>(PROBLEM_TOPICS[0]);
  const [selectedOrder, setSelectedOrder] = useState<string | undefined>(orderId);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const error = submitted && message.trim().length < 10 ? 'Descreva o problema com ao menos 10 caracteres' : '';

  const send = () => {
    setSubmitted(true);
    if (message.trim().length < 10) return;
    add({ orderId: selectedOrder, topic, message: message.trim() });
    push({ title: 'Recebemos seu relato', body: 'Nossa equipe responde em até 1 dia útil.' });
    toast.show('Relato enviado');
    goBack('/ajuda');
  };

  return (
    <Screen edges={[]}>
      <Card>
        <Label>Assunto</Label>
        <View style={styles.chips}>
          {PROBLEM_TOPICS.map((t) => (
            <Chip key={t} label={t} active={topic === t} onPress={() => setTopic(t)} />
          ))}
        </View>

        {orders.length > 0 ? (
          <>
            <Label>Pedido relacionado (opcional)</Label>
            <View style={styles.chips}>
              <Chip label="Nenhum" active={!selectedOrder} onPress={() => setSelectedOrder(undefined)} />
              {orders.slice(0, 5).map((o) => (
                <Chip key={o.id} label={`#${o.number}`} active={selectedOrder === o.id} onPress={() => setSelectedOrder(o.id)} />
              ))}
            </View>
          </>
        ) : null}

        <Field label="O que aconteceu?" value={message} onChangeText={setMessage} error={error} multiline numberOfLines={4} maxLength={500} style={{ minHeight: 100, textAlignVertical: 'top' }} />
        <Button title="Enviar" onPress={send} />
      </Card>

      {tickets.length > 0 ? (
        <>
          <SectionTitle>Relatos enviados</SectionTitle>
          {tickets.map((t) => (
            <Card key={t.id} style={styles.ticket}>
              <Text style={styles.ticketTopic}>{t.topic}</Text>
              <Text style={styles.ticketText}>{t.message}</Text>
              <Text style={styles.ticketDate}>{formatDateTime(t.createdAt)}</Text>
            </Card>
          ))}
          <Notice>Responderemos pelo e-mail da sua conta.</Notice>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  ticket: { padding: 14, marginBottom: 10 },
  ticketTopic: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  ticketText: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, marginTop: 2 },
  ticketDate: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, marginTop: 6 },
});
