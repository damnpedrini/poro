import { BRANCHES, newId } from '@poro/core';
import type { Review, ReviewsRepository, StaffMember, StoreRepository, StoreSettings, TeamRepository } from '@poro/core';

import { persisted } from './persist';

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

// Configurações das filiais, iniciando pelas mesmas filiais que o app do cliente lê.
const settingsStore = persisted<Record<string, StoreSettings>>('poro:admin-branches:v1', () =>
  Object.fromEntries(BRANCHES.map((b) => [b.id, { ...b, soundAlert: true }])),
);
const settingsListeners = new Set<() => void>();

export const storeRepo: StoreRepository = {
  async list() {
    const all = await settingsStore.get();
    return BRANCHES.map((b) => all[b.id]).filter(Boolean);
  },
  async get(branchId) {
    const all = await settingsStore.get();
    const found = all[branchId];
    if (!found) throw new Error('Filial não encontrada');
    return found;
  },
  async update(branchId, patch) {
    const all = await settingsStore.get();
    const current = all[branchId];
    if (!current) throw new Error('Filial não encontrada');
    const next = { ...current, ...patch };
    await settingsStore.set({ ...all, [branchId]: next });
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

const teamStore = persisted<StaffMember[]>('poro:admin-team:v2', () => [
  { id: 'm1', name: 'Dono da Rede', email: 'admin@poro.app', role: 'dono', branchId: null },
  { id: 'm2', name: 'Gerente Batel', email: 'gerente@poro.app', role: 'gerente', branchId: 'filial-batel' },
  { id: 'm3', name: 'Bruna Atendente', email: 'bruna@redemo.com', role: 'funcionario', branchId: 'filial-centro' },
]);

export const teamRepo: TeamRepository = {
  async list() {
    return [...(await teamStore.get())];
  },
  async invite({ email, name, role, branchId }) {
    const members = await teamStore.get();
    if (members.some((m) => m.email === email)) throw new Error('Este e-mail já faz parte da equipe');
    if (role !== 'dono' && !branchId) throw new Error('Escolha a filial do membro');
    const member: StaffMember = { id: newId('mem'), name, email, role, branchId: role === 'dono' ? null : branchId };
    await teamStore.set([...members, member]);
    return member;
  },
  async remove(id) {
    const members = await teamStore.get();
    const target = members.find((m) => m.id === id);
    if (target?.role === 'dono') throw new Error('O dono da rede não pode ser removido');
    await teamStore.set(members.filter((m) => m.id !== id));
  },
};

const reviewsStore = persisted<Review[]>('poro:admin-reviews:v2', () => [
  { id: 'r1', branchId: 'filial-centro', orderNumber: 1038, customerName: 'Fernanda Rocha', stars: 5, comment: 'Carne ótima e entrega rápida!', createdAt: minutesAgo(80) },
  { id: 'r2', branchId: 'filial-batel', orderNumber: 1031, customerName: 'Carlos Pereira', stars: 4, comment: 'Tudo certo, só faltou gelo.', createdAt: minutesAgo(60 * 26), reply: 'Obrigado, Carlos! Vamos incluir o gelo nos próximos.' },
  { id: 'r3', branchId: 'filial-batel', orderNumber: 1027, customerName: 'Ana Lima', stars: 2, comment: 'O pão chegou amassado.', createdAt: minutesAgo(60 * 50) },
  { id: 'r4', branchId: 'filial-agua-verde', orderNumber: 1019, customerName: 'João Mendes', stars: 5, comment: '', createdAt: minutesAgo(60 * 24 * 5) },
  { id: 'r5', branchId: 'filial-agua-verde', orderNumber: 1008, customerName: 'Patrícia Gomes', stars: 3, comment: 'Demorou um pouco mais que o previsto.', createdAt: minutesAgo(60 * 24 * 9) },
  { id: 'r6', branchId: 'filial-centro', orderNumber: 1002, customerName: 'Ricardo Alves', stars: 4, comment: 'Bom atendimento.', createdAt: minutesAgo(60 * 24 * 12) },
]);

export const reviewsRepo: ReviewsRepository = {
  async list(branchId) {
    const all = await reviewsStore.get();
    const scoped = branchId ? all.filter((r) => r.branchId === branchId) : all;
    return [...scoped].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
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
