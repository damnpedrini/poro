import { timeAgo } from '@poro/core';
import { Button, Card, colors, EmptyState, fonts, Loading, Screen } from '@poro/ui';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useNotifications } from '@/store/data';

export default function Notificacoes() {
  const { items, ready, unread, markAllRead, markRead, clear } = useNotifications();

  if (!ready) return <Screen edges={[]}><Loading /></Screen>;

  return (
    <Screen edges={[]}>
      {items.length === 0 ? (
        <EmptyState icon="notifications-outline" title="Nenhuma notificação" text="Atualizações dos seus pedidos aparecem aqui." />
      ) : (
        <>
          {items.map((n) => (
            <Pressable
              key={n.id}
              accessibilityRole="button"
              onPress={() => {
                markRead(n.id);
                if (n.href) router.push(n.href as '/pedidos');
              }}>
              <Card style={[styles.card, !n.read && styles.unread]}>
                <View style={styles.top}>
                  <Text style={styles.title}>{n.title}</Text>
                  <Text style={styles.time}>{timeAgo(n.createdAt)}</Text>
                </View>
                <Text style={styles.body}>{n.body}</Text>
              </Card>
            </Pressable>
          ))}
          <View style={{ gap: 10 }}>
            {unread > 0 ? <Button variant="ghost" title="Marcar todas como lidas" onPress={markAllRead} /> : null}
            <Button variant="danger" title="Limpar notificações" onPress={clear} />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, marginBottom: 10 },
  unread: { borderColor: colors.green, backgroundColor: colors.greenLight },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  time: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  body: { fontFamily: fonts.regular, fontSize: 13, color: colors.textMuted, marginTop: 2 },
});
