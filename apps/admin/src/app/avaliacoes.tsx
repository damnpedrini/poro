import { formatDate, type Review } from '@poro/core';
import { Button, Card, colors, EmptyState, Field, fonts, Loading, Screen, StarRating } from '@poro/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BranchSwitcher } from '@/components/branch-switcher';
import { reviewsRepo } from '@/data';
import { useReviews } from '@/hooks/use-data';
import { ADMIN_MAX_WIDTH } from '@/lib/layout';
import { useBranch } from '@/store/branch';

export default function Avaliacoes() {
  const { reviews, loading, reload } = useReviews();
  const { branches, scope } = useBranch();

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length : 0;
  const branchName = (id: string) => branches.find((b) => b.id === id)?.name ?? id;

  return (
    <Screen edges={[]} maxWidth={ADMIN_MAX_WIDTH}>
      <BranchSwitcher />
      {loading ? (
        <Loading />
      ) : reviews.length === 0 ? (
        <EmptyState icon="star-outline" title="Sem avaliações ainda" text="As avaliações dos clientes aparecem aqui." />
      ) : (
        <>
          <Card style={styles.summary}>
            <Text style={styles.avg}>{avg.toFixed(1).replace('.', ',')}</Text>
            <View>
              <StarRating value={Math.round(avg)} size={20} />
              <Text style={styles.muted}>{reviews.length} avaliações</Text>
            </View>
          </Card>
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} branchLabel={scope === 'todas' ? branchName(r.branchId) : undefined} onReplied={reload} />
          ))}
        </>
      )}
    </Screen>
  );
}

function ReviewCard({ review, branchLabel, onReplied }: { review: Review; branchLabel?: string; onReplied: () => void }) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState(review.reply ?? '');

  const send = async () => {
    if (text.trim().length < 2) return;
    await reviewsRepo.reply(review.id, text.trim());
    setReplying(false);
    onReplied();
  };

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Text style={styles.name}>{review.customerName}</Text>
        <Text style={styles.muted}>
          #{review.orderNumber}  ·  {formatDate(review.createdAt)}
        </Text>
      </View>
      {branchLabel ? <Text style={styles.branch}>{branchLabel}</Text> : null}
      <StarRating value={review.stars} size={16} />
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}

      {review.reply && !replying ? (
        <View style={styles.reply}>
          <Text style={styles.replyLabel}>Sua resposta</Text>
          <Text style={styles.replyText}>{review.reply}</Text>
          <Text accessibilityRole="button" onPress={() => setReplying(true)} style={styles.link}>
            Editar resposta
          </Text>
        </View>
      ) : null}

      {replying ? (
        <View style={{ marginTop: 12 }}>
          <Field label="Resposta" value={text} onChangeText={setText} maxLength={300} multiline style={{ minHeight: 70, textAlignVertical: 'top' }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button variant="ghost" title="Cancelar" onPress={() => setReplying(false)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Enviar" onPress={send} />
            </View>
          </View>
        </View>
      ) : null}

      {!review.reply && !replying ? (
        <Text accessibilityRole="button" onPress={() => setReplying(true)} style={[styles.link, { marginTop: 10 }]}>
          Responder
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18 },
  avg: { fontFamily: fonts.extrabold, fontSize: 40, color: colors.greenDark },
  card: { padding: 16, marginBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  name: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.textMuted },
  branch: { fontFamily: fonts.semibold, fontSize: 12, color: colors.greenDark, marginBottom: 4 },
  comment: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginTop: 8 },
  reply: { marginTop: 12, backgroundColor: colors.greenLight, borderRadius: 10, padding: 12 },
  replyLabel: { fontFamily: fonts.semibold, fontSize: 12, color: colors.greenDark, marginBottom: 2 },
  replyText: { fontFamily: fonts.regular, fontSize: 13.5, color: colors.text },
  link: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.greenDark, marginTop: 8 },
});
