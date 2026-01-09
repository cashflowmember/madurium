
export interface Upgrade {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  multiplier: number;
  type: 'click' | 'passive';
  power: number;
}

export interface GameState {
  madu: number;
  totalMaduEarned: number;
  clickLevel: number;
  passiveRate: number;
  ownedUpgrades: Record<string, number>;
  lastUpdate: number;
  isVerified: boolean;
  planetName: string;
  planetDescription: string;
  autoBuyEnabled: boolean;
  minMaduToKeep: number;
}

export interface PlanetInfo {
  name: string;
  description: string;
  bonusType: string;
}
