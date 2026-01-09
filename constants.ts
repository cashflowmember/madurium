
import { Upgrade } from './types';

export const UPGRADES: Upgrade[] = [
  {
    id: 'basic_pickaxe',
    name: 'Pico de Madurium',
    description: 'Aumenta la extracción manual de $MADU.',
    baseCost: 15,
    multiplier: 1.15,
    type: 'click',
    power: 1,
  },
  {
    id: 'madu_extractor',
    name: 'Extractor Automático',
    description: 'Sifón de cristales que mina $MADU pasivamente.',
    baseCost: 60,
    multiplier: 1.2,
    type: 'passive',
    power: 3,
  },
  {
    id: 'crystal_refinery',
    name: 'Refinería Púrpura',
    description: 'Procesa el mineral en bruto con mayor eficiencia.',
    baseCost: 600,
    multiplier: 1.25,
    type: 'passive',
    power: 20,
  },
  {
    id: 'deep_core_drill',
    name: 'Taladro de Núcleo Profundo',
    description: 'Alcanza las venas más ricas de Madurium.',
    baseCost: 3000,
    multiplier: 1.3,
    type: 'passive',
    power: 90,
  },
  {
    id: 'galactic_conveyor',
    name: 'Transportador Galáctico',
    description: 'Logística masiva para el transporte de $MADU.',
    baseCost: 15000,
    multiplier: 1.35,
    type: 'passive',
    power: 450,
  }
];

export const WORLD_ID_BONUS = 2.0;
