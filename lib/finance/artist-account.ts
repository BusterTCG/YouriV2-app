// Compte artiste d'une production (portage KN, Stan 2026-09-28) — calculs purs.
//
// Règles métier :
//   - Part acquise = part artiste des dates JOUÉES (co-prod : % du résultat,
//     frais généraux inclus ; prod-exé : net artiste). Peut être négative.
//   - Quote-part APPELABLE = uniquement les dates jouées dont la billetterie
//     est encaissée (« appel de quote-part », pas une avance) ; une date
//     jouée en DÉFICIT compte d'office (la perte est acquise, Stan 2026-10-16).
//   - Solde = appelable − (quote-parts versées − remboursements de l'artiste).
//     > 0 : Pangee doit à l'artiste ; < 0 : l'artiste doit à Pangee.
//     Une date en déficit se compense d'abord avec les dates positives, y
//     compris celles dont la billetterie est attendue (Stan 2026-11-02) : un
//     solde négatif n'est dû que s'il le reste après cette compensation. En
//     fin d'exploitation, un solde négatif est dû par l'artiste (il le
//     rembourse : REFUND, « solde d'exploitation »).
//   - Dépenses déjà payées sur des dates à venir : PAS déduites du solde
//     (Stan 2026-12-03, annule la règle du 2026-11-02) — photo à date, on doit
//     ce qui est dû sur les dates jouées ; elles entrent dans le résultat de la
//     date une fois jouée.
//   - Avance de trésorerie de l'artiste (CASH_ADVANCE, Stan 2026-10-12) :
//     Pangee la doit à l'artiste, rendue comme les frais avancés.
//   - Frais avancés par l'artiste (Stan 2026-10-12) : dus dès la saisie (pas
//     d'appel de billetterie). Remboursés avec une quote-part (part
//     `advanceAmount` du versement) ou par un versement séparé (EXPENSES).
//     Ils s'ajoutent au solde mais n'entrent pas dans le règlement des dates.
//   - Statut « réglé » de chaque date (Deal.artistStatus) DÉRIVÉ : les
//     versements nets couvrent les dates appelables dans l'ordre
//     chronologique (cumul) ; une date est réglée dès qu'un cumul à partir
//     d'elle est couvert (une date en déficit compensée par une date positive
//     suivante est réglée) ; une date non appelable reste « à régler ».

export type AccountDeal = {
  id: string;
  date: Date;
  /** Date entièrement passée. */
  isPast: boolean;
  cancelled: boolean;
  /** Part artiste de la date (scalar Deal.artistAmount, frais généraux inclus). */
  artistAmount: number;
  /** Toutes les recettes saisies sont encaissées (billetterie reçue). */
  collected: boolean;
  /** Date soldée (lot 3 — comptes clos, en général via un appel de quote-part). */
  settled?: boolean;
};

export type AccountMovement = {
  kind: "PAYMENT" | "REFUND" | "EXPENSES" | "CASH_ADVANCE";
  amount: number;
  /** Part qui rembourse des frais avancés (PAYMENT ; EXPENSES = amount). */
  advanceAmount?: number;
};

/** Libellés des mouvements (sens de l'argent explicite, Stan 2026-10-12). */
export const ARTIST_MOVEMENT_LABEL: Record<AccountMovement["kind"], string> = {
  PAYMENT: "Versement de quote-part",
  REFUND: "Versement de l'artiste · règlement du déficit",
  CASH_ADVANCE: "Avance virée par l'artiste",
  EXPENSES: "Remboursement à l'artiste",
};

/**
 * Versement de quote-part plus petit que le reste des dates cochées (Stan
 * 2026-11-13 : 200 € sur une date de 1 010 € ne la solde pas) : les dates
 * entièrement couvertes sont soldées (déficits d'abord), la suivante reçoit le
 * reliquat en acompte, les autres restent à solder. 0 € = solder sans versement.
 * `free` = montant − acomptes saisis − frais cochés ; `dates` dans l'ordre affiché.
 */
export function paymentPlan(
  dates: Array<{ id: string; remaining: number }>,
  free: number,
  amount: number,
): { settle: string[]; partials: Array<{ dealId: string; amount: number }> } {
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const need = r2(dates.reduce((s, d) => s + d.remaining, 0));
  if (amount <= 0 || free + 0.005 >= need) return { settle: dates.map((d) => d.id), partials: [] };
  const settle: string[] = [];
  const partials: Array<{ dealId: string; amount: number }> = [];
  let left = r2(free);
  for (const d of [...dates].sort((a, b) => Number(a.remaining >= 0) - Number(b.remaining >= 0))) {
    if (d.remaining <= left + 0.005) {
      settle.push(d.id);
      left = r2(left - d.remaining);
    } else {
      if (left > 0.005) partials.push({ dealId: d.id, amount: left });
      left = 0;
    }
  }
  return { settle, partials };
}

/** Dates concernées par un versement de quote-part : « solde … · acompte … (200 €) ». */
export function movementDatesText(
  m: { settledLabels: string[]; partials: Array<{ label: string; amount: number }> },
  fmt: (n: number) => string,
): string {
  return [
    m.settledLabels.length > 0 && `solde ${m.settledLabels.join(", ")}`,
    m.partials.length > 0 && `acompte ${m.partials.map((p) => `${p.label} (${fmt(p.amount)})`).join(", ")}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Sens d'un mouvement pour le compte : + reçu de l'artiste, − versé à l'artiste. */
export function movementSign(kind: AccountMovement["kind"]): 1 | -1 {
  return kind === "REFUND" || kind === "CASH_ADVANCE" ? 1 : -1;
}

/**
 * Libellé court d'un mouvement dans les bilans (Stan 2026-12-03) : pour un
 * versement de quote-part, seulement les dates concernées — la colonne dit
 * déjà « Versements ».
 */
export function movementShortText(
  m: {
    kind: AccountMovement["kind"];
    advanceAmount: number;
    note: string | null;
    settledLabels: string[];
    partials: Array<{ label: string; amount: number }>;
  },
  fmt: (n: number) => string,
): string {
  const dates = movementDatesText(m, fmt);
  const parts =
    m.kind === "PAYMENT"
      ? [dates, m.advanceAmount > 0 && `dont frais avancés ${fmt(m.advanceAmount)}`, m.note]
      : [ARTIST_MOVEMENT_LABEL[m.kind], dates, m.note];
  return parts.filter(Boolean).join(" · ") || ARTIST_MOVEMENT_LABEL[m.kind];
}

/** Frais avancé par l'artiste (charge d'une date ou frais général). */
export type AccountAdvance = { amount: number };

/** Part d'un versement qui rembourse des frais avancés. */
export function advancePartOf(m: AccountMovement): number {
  if (m.kind === "EXPENSES") return m.amount;
  if (m.kind === "PAYMENT") return Math.min(m.amount, m.advanceAmount ?? 0);
  return 0;
}

export type ArtistAccount = {
  /** Part artiste des dates jouées. */
  acquired: number;
  /** Dont appelable (billetterie encaissée). */
  callable: number;
  /** Part des dates jouées pas encore appelable (billetterie non reçue). */
  pendingCollection: number;
  /** Part de `pendingCollection` qui compense un solde négatif. */
  collectionOffset: number;
  /** Reste de `pendingCollection`, à verser une fois la billetterie reçue. */
  payableOnCollection: number;
  /** Part artiste estimée sur toute l'exploitation. */
  forecast: number;
  /** Quote-parts versées (hors remboursement de frais). */
  paid: number;
  refunded: number;
  /** Dates pas encore jouées (le déficit à date peut encore se compenser). */
  upcoming: number;
  /** Avances de trésorerie reçues de l'artiste (incluses dans `advances`). */
  cashAdvances: number;
  /** Frais avancés + avances de trésorerie de l'artiste (total). */
  advances: number;
  /** Frais avancés déjà remboursés. */
  advancesPaid: number;
  /** Frais avancés restant à rembourser. */
  advancesDue: number;
  /** Solde quote-part seule : appelable − (versé − remboursé), après
   *  compensation par la billetterie attendue. */
  quotePartBalance: number;
  /** Solde : > 0 Pangee doit à l'artiste, < 0 l'artiste doit à Pangee
   *  (quote-part + frais avancés à rembourser). */
  balance: number;
  /** Statut artiste dérivé par date. */
  statuses: Map<string, "PAID" | "TO_INVOICE">;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

export function computeArtistAccount(
  deals: AccountDeal[],
  movements: AccountMovement[],
  advanceItems: AccountAdvance[] = [],
): ArtistAccount {
  // Dates annulées : comptées seulement si elles portent un montant (frais
  // réellement engagés) — même règle que le bilan d'exploitation.
  const active = deals.filter((d) => !d.cancelled || Math.round(d.artistAmount) !== 0);
  const played = active.filter((d) => d.isPast);
  // Une date en déficit est acquise contre l'artiste dès qu'elle est jouée,
  // sans attendre la billetterie (Stan 2026-10-16 : solde = avance − perte).
  const callableDeals = played
    .filter((d) => d.collected || d.settled || d.artistAmount < 0)
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  const settledDeals = callableDeals.filter((d) => d.settled);
  const sum = (xs: AccountDeal[]) => xs.reduce((s, d) => s + d.artistAmount, 0);

  const paid = movements
    .filter((m) => m.kind === "PAYMENT")
    .reduce((s, m) => s + m.amount - advancePartOf(m), 0);
  const cashAdvances = movements
    .filter((m) => m.kind === "CASH_ADVANCE")
    .reduce((s, m) => s + m.amount, 0);
  const advances = advanceItems.reduce((s, a) => s + a.amount, 0) + cashAdvances;
  const advancesPaid = movements.reduce((s, m) => s + advancePartOf(m), 0);
  const refunded = movements.filter((m) => m.kind === "REFUND").reduce((s, m) => s + m.amount, 0);
  const net = paid - refunded;

  const statuses = new Map<string, "PAID" | "TO_INVOICE">();
  for (const d of deals) statuses.set(d.id, "TO_INVOICE");
  // Cumul chronologique : un cumul est couvert quand les versements nets le
  // couvrent (cumul négatif : quand l'artiste a remboursé). Une date est
  // réglée dès qu'un cumul à partir d'elle est couvert — une date en déficit
  // est compensée par les dates positives qui la suivent (Stan 2026-10-12).
  // Date soldée : réglée d'office (le versement qui l'a soldée la couvre) ; le
  // cumul chronologique porte sur les dates non soldées (lot 3, Stan 2026-10-01).
  for (const d of settledDeals) statuses.set(d.id, "PAID");
  const netLeft = round2(net - settledDeals.reduce((s, d) => s + d.artistAmount, 0));
  const open = callableDeals.filter((x) => !x.settled);
  let cumulative = 0;
  const covered = open.map((d) => {
    cumulative = round2(cumulative + d.artistAmount);
    return cumulative >= 0 ? cumulative <= netLeft + 0.005 : netLeft <= cumulative + 0.005;
  });
  let coveredFromHere = false;
  for (let i = open.length - 1; i >= 0; i--) {
    coveredFromHere = coveredFromHere || covered[i];
    if (coveredFromHere || Math.round(open[i].artistAmount) === 0) statuses.set(open[i].id, "PAID");
  }

  const acquired = round2(sum(played));
  const callable = round2(sum(callableDeals));
  const pendingCollection = round2(acquired - callable);
  const beforeOffset = round2(callable - net);
  const collectionOffset = round2(Math.min(Math.max(0, -beforeOffset), Math.max(0, pendingCollection)));
  const quotePartBalance = round2(beforeOffset + collectionOffset);
  return {
    acquired,
    callable,
    pendingCollection,
    collectionOffset,
    payableOnCollection: round2(pendingCollection - collectionOffset),
    forecast: round2(sum(active)),
    upcoming: active.filter((d) => !d.isPast).length,
    cashAdvances: round2(cashAdvances),
    paid: round2(paid),
    refunded: round2(refunded),
    advances: round2(advances),
    advancesPaid: round2(advancesPaid),
    advancesDue: round2(advances - advancesPaid),
    quotePartBalance,
    balance: round2(quotePartBalance + advances - advancesPaid),
    statuses,
  };
}

/**
 * Fin du compte artiste dans les bilans (PDF, Excel), Stan 2026-11-03 : le solde
 * total, puis ce qui est disponible maintenant et ce qui attend la billetterie.
 */
export function artistStatement(a: Pick<ArtistAccount, "balance" | "payableOnCollection">) {
  const total = round2(a.balance + a.payableOnCollection);
  return {
    total,
    label: total > 0 ? "Solde dû à l'artiste" : total < 0 ? "Solde dû par l'artiste" : "Compte soldé",
    available: Math.max(0, a.balance),
    awaitingCollection: a.payableOnCollection,
  };
}
