import { newId } from '@poro/core';
import type { Review, ReviewsRepository, StaffMember, StoreRepository, StoreSettings, TeamRepository } from '@poro/core';

import { persisted } from './persist';

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

const defaultSettings = (): StoreSettings => ({
  name: 'Mercado Demo',
  phone: '(41) 99999-0000',
  address: 'Rua das Flores, 100 - Batel, Curitiba/PR',
  open: true,
  days: [1, 2, 3, 4, 5, 6],
  opensAt: '08:00',
  closesAt: '20:00',
  prepMinutes: 30,
  minOrder: 40,
  zones: [
    { id: 'z1', name: 'Batel', fee: 5 },
    { id: 'z2', name: 'Centro', fee: 6.9 },
    { id: 'z3', name: 'Água Verde', fee: 8 },
  ],
  soundAlert: true,
});

const settingsStore = persisted<StoreSettings>('poro:admin-store:v1', defaultSettings);
const settingsListeners = new Set<() => void>();

export const storeRepo: StoreRepository = {
  get: () => settingsStore.get(),
  async update(patch) {
    const next = { ...(await settingsStore.get()), ...patch };
    await settingsStore.set(next);
    settingsListeners.forEach((l) => l());
    return next;
  },
  subscribe(onChange) {
    settingsListeners.add(onChange);
    return () => {
      settingsListeners.delete(onChange);
    };
  },
};

const teamStore = persisted<StaffMember[]>('poro:admin-team:v1', () => [
  { id: 'm1', name: 'Dono Demo', email: 'admin@poro.app', role: 'dono' },
  { id: 'm2', name: 'Bruna Atendente', email: 'bruna@mercadodemo.com', role: 'funcionario' },
]);

export const teamRepo: TeamRepository = {
  async list() {
    return [...(await teamStore.get())];
  },
  async invite(email, name) {
    const members = await teamStore.get();
    if (members.some((m) => m.email === email)) throw new Error('Este e-mail já faz parte da equipe');
    const member: StaffMember = { id: newId('mem'), name, email, role: 'funcionario' };
    await teamStore.set([...members, member]);
    return member;
  },
  async remove(id) {
    const members = await teamStore.get();
    const target = members.find((m) => m.id === id);
    if (target?.role === 'dono') throw new Error('O dono da loja não pode ser removido');
    await teamStore.set(members.filter((m) => m.id !== id));
  },
};

const reviewsStore = persisted<Review[]>('poro:admin-reviews:v1', () => [
  { id: 'r1', orderNumber: 1038, customerName: 'Fernanda Rocha', stars: 5, comment: 'Carne ótima e entrega rápida!', createdAt: minutesAgo(80) },
  { id: 'r2', orderNumber: 1031, customerName: 'Carlos Pereira', stars: 4, comment: 'Tudo certo, só faltou gelo.', createdAt: minutesAgo(60 * 26), reply: 'Obrigado, Carlos! Vamos incluir o gelo nos próximos.' },
  { id: 'r3', orderNumber: 1027, customerName: 'Ana Lima', stars: 2, comment: 'O pão chegou amassado.', createdAt: minutesAgo(60 * 50) },
  { id: 'r4', orderNumber: 1019, customerName: 'João Mendes', stars: 5, comment: '', createdAt: minutesAgo(60 * 24 * 5) },
  { id: 'r5', orderNumber: 1008, customerName: 'Patrícia Gomes', stars: 3, comment: 'Demorou um pouco mais que o previsto.', createdAt: minutesAgo(60 * 24 * 9) },
]);

export const reviewsRepo: ReviewsRepository = {
  async list() {
    return [...(await reviewsStore.get())].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async reply(id, reply) {
    const reviews = await reviewsStore.get();
    const current = reviews.find((r) => r.id === id);
    if (!current) throw new Error('Avaliação não encontrada');
    const updated = { ...current, reply };
    await reviewsStore.set(reviews.map((r) => (r.id === id ? updated : r)));
    return updated;
  },
};
