export type LegalDoc = { title: string; updated: string; sections: { heading: string; body: string }[] };

export const LEGAL: Record<'termos' | 'privacidade', LegalDoc> = {
  termos: {
    title: 'Termos de uso',
    updated: '24/10/2026',
    sections: [
      {
        heading: '1. O serviço',
        body: 'O Poró é um aplicativo que ajuda você a calcular compras e fazer pedidos em lojas parceiras. Os produtos, preços e prazos são de responsabilidade de cada loja.',
      },
      {
        heading: '2. Sua conta',
        body: 'Você é responsável por manter a confidencialidade da sua senha e pelas atividades realizadas na sua conta. Informe dados verdadeiros e atualizados.',
      },
      {
        heading: '3. Pedidos e pagamento',
        body: 'Ao enviar um pedido, você concorda com o valor total exibido, incluindo taxa de entrega. Pedidos podem ser cancelados enquanto a loja ainda não iniciou o preparo. Itens indisponíveis seguem a preferência escolhida por você na finalização.',
      },
      {
        heading: '4. Créditos e cashback',
        body: 'Os créditos do Poró são concedidos como cashback ou indicação, valem apenas para compras no aplicativo e não podem ser convertidos em dinheiro.',
      },
      {
        heading: '5. Uso adequado',
        body: 'Não é permitido usar o aplicativo para fins ilegais, tentar acessar dados de outros usuários ou prejudicar o funcionamento do serviço.',
      },
      {
        heading: '6. Alterações',
        body: 'Podemos atualizar estes termos. Avisaremos pelo aplicativo quando houver mudanças relevantes.',
      },
    ],
  },
  privacidade: {
    title: 'Política de privacidade',
    updated: '24/10/2026',
    sections: [
      {
        heading: '1. Dados que coletamos',
        body: 'Nome, e-mail, telefone, CPF (opcional), endereços de entrega, histórico de pedidos e movimentações da carteira. De cartões, guardamos apenas a bandeira e os 4 últimos dígitos.',
      },
      {
        heading: '2. Para que usamos',
        body: 'Para criar sua conta, processar e entregar pedidos, enviar atualizações sobre eles, oferecer suporte e melhorar o aplicativo.',
      },
      {
        heading: '3. Compartilhamento',
        body: 'Compartilhamos com a loja escolhida apenas os dados necessários para atender seu pedido (nome, telefone, endereço e itens). Não vendemos seus dados.',
      },
      {
        heading: '4. Seus direitos',
        body: 'Você pode acessar e corrigir seus dados em Conta > Meus dados e excluir sua conta a qualquer momento em Conta > Segurança, o que remove seus dados de forma definitiva, conforme a LGPD.',
      },
      {
        heading: '5. Segurança',
        body: 'Adotamos medidas técnicas para proteger suas informações, como o armazenamento de senhas somente em formato protegido (hash).',
      },
      {
        heading: '6. Contato',
        body: 'Dúvidas sobre privacidade podem ser enviadas para o e-mail de suporte indicado na tela Ajuda.',
      },
    ],
  },
};
