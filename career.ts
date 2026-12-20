/** FACE INTEL FC — Career and transfer-market foundation.
 * Fictional sample players are used until licensed real-player data is available.
 */
export type PlayerPosition = 'GK' | 'CB' | 'LB' | 'RB' | 'CDM' | 'CM' | 'CAM' | 'LW' | 'RW' | 'ST';
export type ContractStatus = 'listed' | 'owned' | 'loaned';

export interface CareerPlayer {
  id: string;
  name: string;
  age: number;
  position: PlayerPosition;
  overall: number;
  potential: number;
  club: string;
  value: number;
  wage: number;
  status: ContractStatus;
}

export interface TransferOffer {
  id: string;
  playerId: string;
  amount: number;
  wage: number;
  years: number;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface CareerSave {
  clubName: string;
  budget: number;
  weeklyWageBudget: number;
  squad: CareerPlayer[];
  market: CareerPlayer[];
  offers: TransferOffer[];
  season: number;
}

const CAREER_KEY = 'face_intel_fc_career_v1';

const starterSquad: CareerPlayer[] = [
  { id: 'ficf-gk-01', name: 'Adam Benali', age: 24, position: 'GK', overall: 72, potential: 80, club: 'FACE INTEL FC', value: 4_000_000, wage: 18_000, status: 'owned' },
  { id: 'ficf-cb-01', name: 'Yanis Haddad', age: 25, position: 'CB', overall: 73, potential: 79, club: 'FACE INTEL FC', value: 5_000_000, wage: 20_000, status: 'owned' },
  { id: 'ficf-cb-02', name: 'Rayan Mansouri', age: 22, position: 'CB', overall: 70, potential: 84, club: 'FACE INTEL FC', value: 3_500_000, wage: 12_000, status: 'owned' },
  { id: 'ficf-lb-01', name: 'Ilyes Karim', age: 23, position: 'LB', overall: 69, potential: 82, club: 'FACE INTEL FC', value: 3_000_000, wage: 11_000, status: 'owned' },
  { id: 'ficf-rb-01', name: 'Sami Boudiaf', age: 24, position: 'RB', overall: 70, potential: 80, club: 'FACE INTEL FC', value: 3_200_000, wage: 12_000, status: 'owned' },
  { id: 'ficf-cdm-01', name: 'Nassim Ait Ali', age: 26, position: 'CDM', overall: 74, potential: 78, club: 'FACE INTEL FC', value: 5_500_000, wage: 22_000, status: 'owned' },
  { id: 'ficf-cm-01', name: 'Amine Saadi', age: 21, position: 'CM', overall: 71, potential: 86, club: 'FACE INTEL FC', value: 4_500_000, wage: 14_000, status: 'owned' },
  { id: 'ficf-cam-01', name: 'Karim Zerrouki', age: 23, position: 'CAM', overall: 75, potential: 87, club: 'FACE INTEL FC', value: 7_000_000, wage: 25_000, status: 'owned' },
  { id: 'ficf-lw-01', name: 'Walid Cherif', age: 20, position: 'LW', overall: 72, potential: 88, club: 'FACE INTEL FC', value: 6_000_000, wage: 16_000, status: 'owned' },
  { id: 'ficf-rw-01', name: 'Omar Belkacem', age: 22, position: 'RW', overall: 73, potential: 85, club: 'FACE INTEL FC', value: 6_500_000, wage: 18_000, status: 'owned' },
  { id: 'ficf-st-01', name: 'Sofiane Merabet', age: 24, position: 'ST', overall: 76, potential: 83, club: 'FACE INTEL FC', value: 8_000_000, wage: 28_000, status: 'owned' },
];

const marketPlayers: CareerPlayer[] = [
  { id: 'market-st-01', name: 'Nabil Kaci', age: 19, position: 'ST', overall: 67, potential: 86, club: 'Oran Athletic', value: 2_800_000, wage: 7_000, status: 'listed' },
  { id: 'market-cm-01', name: 'Mehdi Bensaid', age: 20, position: 'CM', overall: 68, potential: 87, club: 'Atlas Union', value: 3_200_000, wage: 8_000, status: 'listed' },
  { id: 'market-gk-01', name: 'Samir Ouali', age: 27, position: 'GK', overall: 76, potential: 77, club: 'Coastal FC', value: 5_000_000, wage: 21_000, status: 'listed' },
  { id: 'market-cb-01', name: 'Hichem Ziani', age: 23, position: 'CB', overall: 74, potential: 82, club: 'Capital Stars', value: 6_000_000, wage: 19_000, status: 'listed' },
  { id: 'market-rw-01', name: 'Anis Rahmani', age: 21, position: 'RW', overall: 75, potential: 89, club: 'Northside FC', value: 8_500_000, wage: 23_000, status: 'listed' },
  { id: 'market-cam-01', name: 'Bilal Toumi', age: 25, position: 'CAM', overall: 78, potential: 81, club: 'Royal Sporting', value: 10_000_000, wage: 32_000, status: 'listed' },
];

export function createCareerSave(): CareerSave {
  return {
    clubName: 'FACE INTEL FC',
    budget: 25_000_000,
    weeklyWageBudget: 180_000,
    squad: starterSquad.map((player) => ({ ...player })),
    market: marketPlayers.map((player) => ({ ...player })),
    offers: [],
    season: 1,
  };
}

export function loadCareerSave(): CareerSave {
  try {
    const raw = localStorage.getItem(CAREER_KEY);
    if (!raw) return createCareerSave();
    const parsed = JSON.parse(raw) as Partial<CareerSave>;
    if (!parsed || !Array.isArray(parsed.squad) || !Array.isArray(parsed.market)) return createCareerSave();
    // Older or partially written saves are normalized instead of crashing the career screen.
    return {
      ...createCareerSave(),
      ...parsed,
      budget: Number.isFinite(parsed.budget) ? Math.max(0, Number(parsed.budget)) : 25_000_000,
      weeklyWageBudget: Number.isFinite(parsed.weeklyWageBudget) ? Math.max(0, Number(parsed.weeklyWageBudget)) : 180_000,
      squad: parsed.squad.filter((p): p is CareerPlayer => !!p && typeof p.id === 'string' && typeof p.name === 'string'),
      market: parsed.market.filter((p): p is CareerPlayer => !!p && typeof p.id === 'string' && typeof p.name === 'string'),
      offers: Array.isArray(parsed.offers) ? parsed.offers : [],
      season: Number.isInteger(parsed.season) && Number(parsed.season) > 0 ? Number(parsed.season) : 1,
    };
  } catch {
    return createCareerSave();
  }
}

export function saveCareerSave(save: CareerSave): CareerSave {
  localStorage.setItem(CAREER_KEY, JSON.stringify(save));
  return save;
}

export function estimatePlayerValue(player: CareerPlayer): number {
  const ageFactor = player.age <= 21 ? 1.35 : player.age <= 25 ? 1.15 : player.age >= 31 ? 0.72 : 1;
  const potentialFactor = 1 + Math.max(0, player.potential - player.overall) * 0.025;
  return Math.round((player.overall ** 2 * 1_000) * ageFactor * potentialFactor / 10_000) * 10_000;
}

export function submitTransferOffer(
  save: CareerSave,
  playerId: string,
  amount: number,
  wage: number,
  years: number,
): CareerSave | null {
  const player = save.market.find((item) => item.id === playerId && item.status === 'listed');
  if (!player || !Number.isFinite(amount) || !Number.isFinite(wage) || !Number.isInteger(years)) return null;
  if (save.offers.some(item => item.playerId === playerId && item.status === 'pending')) return null;
  if (amount <= 0 || wage <= 0 || years < 1 || years > 5 || amount > save.budget || wage > save.weeklyWageBudget) return null;
  const offer: TransferOffer = {
    id: `offer-${playerId}-${Date.now()}`,
    playerId,
    amount: Math.floor(amount),
    wage: Math.floor(wage),
    years,
    status: 'pending',
  };
  return saveCareerSave({ ...save, offers: [...save.offers, offer] });
}

/** Resolve an offer using a simple club valuation threshold and wage-budget check. */
export function resolveTransferOffer(save: CareerSave, offerId: string): CareerSave | null {
  const offer = save.offers.find((item) => item.id === offerId && item.status === 'pending');
  if (!offer) return null;
  const player = save.market.find((item) => item.id === offer.playerId && item.status === 'listed');
  if (!player) return null;
  const accepted = offer.amount >= Math.round(player.value * 0.95)
    && offer.wage >= Math.round(player.wage * 0.9)
    && offer.wage <= save.weeklyWageBudget;
  if (!accepted) {
    return saveCareerSave({ ...save, offers: save.offers.map((item) => item.id === offerId ? { ...item, status: 'rejected' } : item) });
  }
  const signed: CareerPlayer = { ...player, club: save.clubName, status: 'owned', wage: offer.wage };
  return saveCareerSave({
    ...save,
    budget: save.budget - offer.amount,
    weeklyWageBudget: save.weeklyWageBudget - offer.wage,
    squad: [...save.squad, signed],
    market: save.market.filter((item) => item.id !== player.id),
    offers: save.offers.map((item) => item.id === offerId ? { ...item, status: 'accepted' } : item),
  });
}

export function sellSquadPlayer(save: CareerSave, playerId: string, fee: number): CareerSave | null {
  const player = save.squad.find((item) => item.id === playerId);
  if (!player || !Number.isFinite(fee) || fee <= 0 || save.squad.length <= 11) return null;
  const listed: CareerPlayer = { ...player, club: 'Transfer Listed', status: 'listed', value: Math.floor(fee) };
  return saveCareerSave({
    ...save,
    budget: save.budget + Math.floor(fee),
    weeklyWageBudget: save.weeklyWageBudget + player.wage,
    squad: save.squad.filter((item) => item.id !== playerId),
    market: [...save.market, listed],
  });
}
