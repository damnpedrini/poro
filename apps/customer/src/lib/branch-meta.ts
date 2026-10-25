import { branchEta, closedReason, deliveryFeeFor, formatBRL, isBranchOpen, minDeliveryFee, type Branch } from '@poro/core';

export type BranchMeta = {
  etaText: string;
  feeText: string;
  /** false quando a filial não entrega no bairro informado. */
  serves: boolean;
  open: boolean;
  statusText: string;
};

export function branchMeta(branch: Branch, neighborhood?: string | null): BranchMeta {
  const eta = branchEta(branch);
  const fee = neighborhood ? deliveryFeeFor(branch, neighborhood) : undefined;
  const min = minDeliveryFee(branch);

  let feeText: string;
  if (fee === undefined) feeText = min === null ? 'Sem entrega' : `Entrega a partir de ${formatBRL(min)}`;
  else if (fee === null) feeText = 'Não entrega no seu bairro';
  else feeText = fee === 0 ? 'Entrega grátis' : `Entrega ${formatBRL(fee)}`;

  const open = isBranchOpen(branch);
  return {
    etaText: `${eta.min}-${eta.max} min`,
    feeText,
    serves: fee !== null,
    open,
    statusText: open ? 'Aberta' : closedReason(branch),
  };
}
