import { router, type Href } from 'expo-router';

/** Volta na pilha; se a tela foi aberta direto pelo link (sem histórico), vai para o fallback. */
export function goBack(fallback: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
