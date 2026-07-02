import React, { useEffect, useRef, useState } from "react";
import { CharacterConfig, SpriteFrame, Direction, Action, Power } from "../types";
import { Sparkles, MapPin, Keyboard, Heart, RefreshCw, AlertTriangle, Star } from "lucide-react";
import { POWERS_POOL } from "../utils/powerGenerator";

interface RpgGameWorldProps {
  currentConfig: CharacterConfig | null;
  currentFrames: SpriteFrame[];
  onImportCharacter?: (config: CharacterConfig, frames: SpriteFrame[]) => void;
  selectedPower?: Power | null;
}

// 20 columns, 15 rows = 300 tiles total
const COLS = 20;
const ROWS = 15;
const TILE_SIZE = 32;

// Tile types:
// 0 = Grass/Savanna Ground
// 1 = Dirt Path/Clay Path
// 2 = Water/Oasis (Collidable)
// 3 = Rock/Sandstone Wall (Collidable)
// 4 = Tree (Collidable)
// 5 = Fence (Collidable)
// 6 = Chest/Sarcophagus (Collidable, Interactive)
// 7 = Sign (Collidable, Interactive)
// 8 = Portal (Interactive)

const MEADOWS_GRID = [
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 0, 0, 0, 0, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 1, 1, 1, 0, 4, 4, 4, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 3],
  [3, 0, 1, 0, 1, 0, 0, 0, 0, 0, 5, 0, 0, 0, 5, 0, 2, 2, 0, 3],
  [3, 0, 1, 0, 1, 1, 1, 1, 1, 0, 5, 0, 6, 0, 5, 2, 2, 2, 2, 3],
  [3, 0, 1, 0, 0, 0, 0, 0, 1, 0, 5, 0, 0, 0, 5, 2, 2, 2, 2, 3],
  [3, 0, 1, 1, 1, 1, 0, 0, 1, 0, 5, 5, 0, 5, 5, 2, 2, 2, 2, 3],
  [3, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 3],
  [3, 0, 4, 4, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 4, 4, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 4, 4, 4, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 7, 0, 1, 0, 8, 0, 1, 0, 4, 4, 4, 0, 0, 3], // Row 10, Col 10 = Portal to Savanna
  [3, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
];

const SAVANNA_GRID = [
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 0, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 0, 3],
  [3, 0, 1, 1, 1, 0, 4, 4, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 3],
  [3, 0, 1, 0, 1, 0, 0, 0, 0, 0, 5, 0, 0, 0, 5, 0, 2, 2, 0, 3],
  [3, 0, 1, 0, 1, 1, 1, 1, 1, 0, 5, 0, 6, 0, 5, 2, 2, 2, 2, 3],
  [3, 0, 1, 0, 0, 0, 0, 0, 1, 0, 5, 0, 0, 0, 5, 2, 2, 2, 2, 3],
  [3, 0, 1, 1, 1, 1, 0, 0, 1, 0, 5, 5, 0, 5, 5, 2, 2, 2, 2, 3],
  [3, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 3],
  [3, 0, 4, 4, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 4, 4, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 4, 4, 4, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 7, 0, 1, 0, 8, 0, 1, 0, 4, 4, 4, 0, 0, 3], // Row 10, Col 10 = Portal back to Meadows
  [3, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
];

const RAINFOREST_GRID = [
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 0, 3],
  [3, 0, 1, 1, 1, 0, 4, 4, 0, 0, 5, 5, 5, 5, 5, 0, 0, 0, 0, 3],
  [3, 0, 1, 0, 1, 0, 0, 0, 0, 0, 5, 0, 0, 0, 5, 0, 2, 2, 0, 3],
  [3, 0, 1, 0, 1, 1, 1, 1, 1, 0, 5, 0, 6, 0, 5, 2, 2, 2, 2, 3], // Row 4 Col 12 has a chest here too!
  [3, 0, 1, 0, 0, 0, 0, 0, 1, 0, 5, 0, 0, 0, 5, 2, 2, 2, 2, 3],
  [3, 0, 1, 1, 1, 1, 0, 0, 1, 0, 5, 5, 0, 5, 5, 2, 2, 2, 2, 3],
  [3, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 3],
  [3, 0, 4, 4, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 4, 4, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 4, 4, 4, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 7, 0, 1, 0, 8, 0, 1, 0, 4, 4, 4, 0, 0, 3], // Row 10, Col 10 is portal back to Savanna
  [3, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
];

const SNOW_GRID = [
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3],
  [3, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3],
  [3, 0, 1, 0, 4, 4, 4, 0, 2, 2, 2, 2, 0, 4, 4, 4, 0, 1, 0, 3],
  [3, 0, 1, 0, 4, 0, 0, 0, 2, 2, 2, 2, 0, 0, 0, 4, 0, 1, 0, 3], // swimming pond
  [3, 0, 1, 0, 4, 0, 6, 0, 2, 2, 2, 2, 0, 7, 0, 4, 0, 1, 0, 3], // Col 6 has chest, Col 13 has sign
  [3, 0, 1, 0, 4, 4, 4, 0, 2, 2, 2, 2, 0, 4, 4, 4, 0, 1, 0, 3],
  [3, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3],
  [3, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3], // Row 20 Col 3 has portal
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
];

const VILLAGE_GRID = [
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 3, 3, 3, 3, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 3, 0, 0, 3, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 3, 0, 9, 3, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 3], // Row 4, Col 4 has door 9!
  [3, 0, 3, 3, 3, 3, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3],
  [3, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3],
  [3, 0, 0, 1, 0, 4, 4, 4, 0, 0, 0, 0, 0, 4, 4, 4, 0, 1, 0, 3],
  [3, 0, 0, 1, 0, 4, 0, 4, 0, 0, 0, 0, 0, 4, 0, 4, 0, 1, 0, 3],
  [3, 0, 0, 1, 0, 4, 4, 4, 0, 0, 0, 0, 0, 4, 4, 4, 0, 1, 0, 3],
  [3, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3],
  [3, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3],
  [3, 0, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 3, 0, 0, 0, 0, 0, 0, 3, 0, 0, 3, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 3, 0, 0, 0, 0, 0, 0, 9, 0, 0, 3, 0, 0, 0, 0, 0, 0, 9], // Row 15, Col 10, Col 19 have door 9!
  [3, 0, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3], // Row 21, Col 4 has returning portal
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
];

const HOUSE_GRID = [
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3],
  [3, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3],
  [3, 0, 1, 0, 5, 5, 5, 5, 5, 0, 0, 5, 5, 5, 5, 5, 0, 1, 0, 3],
  [3, 0, 1, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 1, 0, 3],
  [3, 0, 1, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 1, 0, 3],
  [3, 0, 1, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 1, 0, 3],
  [3, 0, 1, 0, 5, 5, 5, 5, 5, 0, 0, 5, 5, 5, 5, 5, 0, 1, 0, 3],
  [3, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 3],
  [3, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
  [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
];

const COLLIDABLES = [2, 3, 4, 5, 6, 7];

export interface Enemy {
  id: string;
  x: number;
  y: number;
  maxHp: number;
  hp: number;
  speed: number;
  type: "sand_scamp" | "desert_golem" | "forest_spider" | "jungle_panther" | "damage_dummy";
  stunTicks: number;
  attackDelayTicks: number;
  animFrame: number;
  animTimer: number;
  deathTimer: number;
  burnTicks?: number;
  burnDamagePerTick?: number;
  freezeTicks?: number;
  poisonTicks?: number;
  poisonDamagePerTick?: number;
  blindTicks?: number;
  confuseTicks?: number;
  gravityPullTicks?: number;
  gravityPullDamage?: number;
  frostDamageTicks?: number;
  frostDamagePerTick?: number;
  liftTicks?: number;
  liftYOffset?: number;
}

export interface StormCloud {
  x: number;
  y: number;
  chargeProgress: number;
}

export interface CastEffect {
  id: string;
  x: number;
  y: number;
  color: string;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  type: "projectile" | "aoe" | "beam" | "lightning" | "text";
  targetX?: number;
  targetY?: number;
  text?: string;
}

export interface UltimateSpell {
  id: string;
  powerId: string;
  powerName: string;
  color: string;
  targetX: number;
  targetY: number;
  playerStartX: number;
  playerStartY: number;
  phase: "charging" | "summon" | "explode" | "done";
  phaseTicks: number;
  totalTicks: number;
  maxRadius: number;
  damage: number;
  level?: number;
}

export default function RpgGameWorld({
  currentConfig,
  currentFrames,
  selectedPower,
}: RpgGameWorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Map state
  const [currentMap, setCurrentMap] = useState<"meadows" | "savanna" | "rainforest" | "snow" | "village" | "house">("meadows");
  const mapRef = useRef<"meadows" | "savanna" | "rainforest" | "snow" | "village" | "house">("meadows");

  // Upgrade Modal React state
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  // Player HP & Lives
  const [hp, setHp] = useState<number>(4);
  const hpRef = useRef<number>(4);
  const [maxHp, setMaxHp] = useState<number>(4);
  const maxHpRef = useRef<number>(4);
  const [lives, setLives] = useState<number>(4);
  const livesRef = useRef<number>(4);

  // Player MP (Mana Points) & Active Ultimates
  const [mp, setMp] = useState<number>(1000);
  const mpRef = useRef<number>(1000);
  const maxMpRef = useRef<number>(1000);
  const [powerStats, setPowerStats] = useState<Record<string, { level: number; exp: number }>>({});
  const powerStatsRef = useRef<Record<string, { level: number; exp: number }>>({});

  const awardPowerExp = (powerId: string, amount: number) => {
    if (!powerId) return;
    const currentStats = powerStatsRef.current[powerId] || { level: 1, exp: 0 };
    if (currentStats.level >= 100) return; // Wait, level cap is 3 or 100? The user request says: "level up cap is 100 - exp gain per damage enemy is 30gainexp - max level is 3."
    // Let's analyze: "level up cap is 100" means the EXP cap for a level is 100 EXP. And "max level is 3".
    // So currentStats.level goes from 1 to 2 to 3 (max). EXP cap is 100.
    if (currentStats.level >= 3) return;

    currentStats.exp += amount;
    if (currentStats.exp >= 100) {
      if (currentStats.level < 3) {
        currentStats.level += 1;
        currentStats.exp = currentStats.exp - 100;
        setDialogue(`✨ YOUR POWER [${powerId.toUpperCase()}] LEVELED UP TO LEVEL ${currentStats.level}! Radius and power size increased!`);
      } else {
        currentStats.exp = 0;
      }
    }
    powerStatsRef.current[powerId] = { ...currentStats };
    setPowerStats({ ...powerStatsRef.current });
  };

  const activeUltimatesRef = useRef<UltimateSpell[]>([]);
  const screenShakeTicksRef = useRef<number>(0);
  const screenShakeIntensityRef = useRef<number>(0);

  // Invincibility ticks
  const invincibilityTicksRef = useRef<number>(0);

  // Damage screen flash
  const damageFlashRef = useRef<number>(0);

  // Player position in pixels (starts on path tile in center)
  const [playerX, setPlayerX] = useState<number>(8 * TILE_SIZE + TILE_SIZE / 2);
  const [playerY, setPlayerY] = useState<number>(8 * TILE_SIZE + TILE_SIZE / 2);
  const [direction, setDirection] = useState<Direction>("down");
  const [action, setAction] = useState<Action>("idle");
  const [frameIndex, setFrameIndex] = useState<number>(0);

  const [dialogue, setDialogue] = useState<string | null>(
    "Welcome! Left-Click the map to punch! Move with WASD/Arrows. Walk near chests & signs!"
  );

  // Keyboard input tracking
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  // Animation ticks
  const tickRef = useRef<number>(0);
  const animationFrameId = useRef<number | null>(null);

  // Keep coordinates and states in refs to bypass closures
  const playerPosRef = useRef({ x: 8 * TILE_SIZE + TILE_SIZE / 2, y: 8 * TILE_SIZE + TILE_SIZE / 2 });
  const directionRef = useRef<Direction>("down");
  const actionRef = useRef<Action>("idle");
  const frameIndexRef = useRef<number>(0);

  // Attack timer ticks (punch runs for 18 frames)
  const attackTicksRef = useRef<number>(0);

  // Active power properties sync'ed to refs
  const selectedPowerRef = useRef<Power | null>(selectedPower || null);
  const activePowerCooldownRef = useRef<number>(0);
  const powerCooldownsRef = useRef<Record<string, number>>({});
  const aimingPowerRef = useRef<Power | null>(null);
  const isAimingRef = useRef<boolean>(false);
  const mouseXRef = useRef<number>(0);
  const mouseYRef = useRef<number>(0);

  // Enemy state array, kills counter and unlocking chests
  const enemiesRef = useRef<Enemy[]>([]);
  const enemiesKilledRef = useRef<number>(0);
  const [killsCount, setKillsCount] = useState<number>(0);
  const chestUnlockedRef = useRef<boolean>(false);
  const chestOpenedRef = useRef<boolean>(false);

  // Progression & permanent Level 3 upgrades
  const selectedUpgradeRef = useRef<string | null>(null);
  const upgradeSpeedMultiplierRef = useRef<number>(1.0);
  const upgradeDamageBonusRef = useRef<number>(0);
  const upgradeCooldownMultiplierRef = useRef<number>(1.0);
  const portalMap3SpawnedRef = useRef<boolean>(false);

  // Rainforest Map 3 Storm and Weather Events
  const stormCloudRef = useRef<StormCloud | null>(null);
  const nextStormTicksRef = useRef<number>(240); // ticks before first storm cloud on Map 3
  const activeCastEffectsRef = useRef<CastEffect[]>([]);

  // Rainforest Map 3 Chest & Upgrades State and Refs
  const [showRainforestUpgradeModal, setShowRainforestUpgradeModal] = useState<boolean>(false);
  const selectedRainforestUpgradeRef = useRef<string | null>(null);
  const upgradeAoeBonusRef = useRef<number>(0);
  const upgradeDamageMultiplierRef = useRef<number>(1.0);
  const upgradePowerSplitRef = useRef<boolean>(false);
  const rainforestChestUnlockedRef = useRef<boolean>(false);
  const rainforestChestOpenedRef = useRef<boolean>(false);
  const portalMap4SpawnedRef = useRef<boolean>(false);

  // Snow Map 4 Chest, Weather, and Snowballs
  const snowChestUnlockedRef = useRef<boolean>(false);
  const snowChestOpenedRef = useRef<boolean>(false);
  const snowballRef = useRef<{ x: number; y: number; timer: number; radius: number } | null>(null);
  const snowballTicksRef = useRef<number>(0);

  // Boss Turus (Map 5) state & refs
  const bossHpRef = useRef<number>(150);
  const bossMaxHpRef = useRef<number>(150);
  const [bossHpState, setBossHpState] = useState<number>(150);
  const bossXRef = useRef<number>(16 * TILE_SIZE);
  const bossYRef = useRef<number>(8 * TILE_SIZE);
  const bossStateRef = useRef<"idle" | "walk" | "laser" | "storm" | "asteroid">("idle");
  const bossNextAttackTicksRef = useRef<number>(120);
  const bossAttackCycleRef = useRef<number>(0);
  const laserProgressRef = useRef<number>(0);
  const laserTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const asteroidActiveRef = useRef<boolean>(false);
  const asteroidTimerRef = useRef<number>(0);
  const asteroidXRef = useRef<number>(0);
  const asteroidYRef = useRef<number>(0);
  const asteroidTargetXRef = useRef<number>(0);
  const asteroidTargetYRef = useRef<number>(0);
  const isTurusDefeatedRef = useRef<boolean>(false);
  const [isTurusDefeatedState, setIsTurusDefeatedState] = useState<boolean>(false);
  const bossStormCloudsRef = useRef<Array<{ x: number; y: number; chargeProgress: number }>>([]);

  // Boss Powers and 'X' Key bindings
  const [isBossPowerUnlocked, setIsBossPowerUnlocked] = useState<boolean>(false);
  const isBossPowerUnlockedRef = useRef<boolean>(false);
  const [selectedBossPowerIdx, setSelectedBossPowerIdx] = useState<number>(0);
  const bossPowerCooldownRef = useRef<number>(0);
  const [bossPowerCooldownState, setBossPowerCooldownState] = useState<number>(0);
  const playerStormCloudRef = useRef<{ x: number; y: number; chargeProgress: number } | null>(null);

  // House map entrance and exits
  const enteredHouseDoorRef = useRef<{ r: number; c: number } | null>(null);
  const lastVillagePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Hard Mode NG+ difficulty
  const hardModeActiveRef = useRef<boolean>(false);
  const [hardModeActiveState, setHardModeActiveState] = useState<boolean>(false);
  const hardModeLevelRef = useRef<number>(1);
  const [hardModeLevel, setHardModeLevel] = useState<number>(1);

  // Sync selected power reference when prop changes
  useEffect(() => {
    selectedPowerRef.current = selectedPower || null;
  }, [selectedPower]);

  // Savanna Tornadoes: 3 moving dust devils with velocities
  const tornadoesRef = useRef<Array<{ x: number; y: number; vx: number; vy: number }>>([
    { x: 3 * TILE_SIZE, y: 3 * TILE_SIZE, vx: 0.8, vy: 0.6 },
    { x: 16 * TILE_SIZE, y: 4 * TILE_SIZE, vx: -0.7, vy: 0.8 },
    { x: 10 * TILE_SIZE, y: 12 * TILE_SIZE, vx: 0.6, vy: -0.5 },
  ]);

  // Sync state coordinates occasionally
  useEffect(() => {
    playerPosRef.current = { x: 8 * TILE_SIZE + TILE_SIZE / 2, y: 8 * TILE_SIZE + TILE_SIZE / 2 };
    setPlayerX(playerPosRef.current.x);
    setPlayerY(playerPosRef.current.y);
    setHp(4);
    hpRef.current = 4;
    setMaxHp(4);
    maxHpRef.current = 4;
    setCurrentMap("meadows");
    mapRef.current = "meadows";
    enemiesKilledRef.current = 0;
    setKillsCount(0);
    chestUnlockedRef.current = false;
    chestOpenedRef.current = false;
    selectedUpgradeRef.current = null;
    upgradeSpeedMultiplierRef.current = 1.0;
    upgradeDamageBonusRef.current = 0;
    upgradeCooldownMultiplierRef.current = 1.0;
    portalMap3SpawnedRef.current = false;
    stormCloudRef.current = null;
    activeCastEffectsRef.current = [];
    nextStormTicksRef.current = 240;

    // Reset Rainforest (Map 3) states
    selectedRainforestUpgradeRef.current = null;
    upgradeAoeBonusRef.current = 0;
    upgradeDamageMultiplierRef.current = 1.0;
    upgradePowerSplitRef.current = false;
    rainforestChestUnlockedRef.current = false;
    rainforestChestOpenedRef.current = false;
    portalMap4SpawnedRef.current = false;

    // Reset Snow (Map 4) states
    snowChestUnlockedRef.current = false;
    snowChestOpenedRef.current = false;
    snowballRef.current = null;
    snowballTicksRef.current = 0;

    // Reset Boss Turus (Map 5) states
    bossHpRef.current = 150;
    bossMaxHpRef.current = 150;
    setBossHpState(150);
    bossXRef.current = 16 * TILE_SIZE;
    bossYRef.current = 8 * TILE_SIZE;
    bossStateRef.current = "idle";
    bossNextAttackTicksRef.current = 120;
    bossAttackCycleRef.current = 0;
    laserProgressRef.current = 0;
    asteroidActiveRef.current = false;
    isTurusDefeatedRef.current = false;
    setIsTurusDefeatedState(false);
    bossStormCloudsRef.current = [];

    // Reset Boss Powers
    setIsBossPowerUnlocked(false);
    isBossPowerUnlockedRef.current = false;
    setSelectedBossPowerIdx(0);
    bossPowerCooldownRef.current = 0;
    setBossPowerCooldownState(0);
    playerStormCloudRef.current = null;

    // Reset Hard mode
    hardModeActiveRef.current = false;
    setHardModeActiveState(false);
    hardModeLevelRef.current = 1;
    setHardModeLevel(1);

    // Reset Map 2, 3, 4 grids to original state
    SAVANNA_GRID[4][11] = 5; // Put fence back (clears Map 3 portal)
    RAINFOREST_GRID[4][11] = 5; // Put fence back (clears Map 4 portal)
    SNOW_GRID[3][20] = 5; // Put fence back (clears Map 5 portal)
    VILLAGE_GRID[15][10] = 9; // Restore village house 1 door
    VILLAGE_GRID[15][19] = 9; // Restore village house 2 door
    VILLAGE_GRID[4][4] = 9; // Restore village house 3 door

    spawnEnemiesForCurrentMap();
    setDialogue("Let's explore the pixel RPG meadows!");
  }, [currentConfig]);

  // Spawn active enemies helper based on the active map
  const spawnEnemiesForCurrentMap = () => {
    const current = mapRef.current;
    
    // Scale enemy difficulty if hard mode is active!
    const hardLvl = hardModeLevelRef.current;
    const isHard = hardModeActiveRef.current;
    
    // Calculate difficulty scaling multipliers
    const hpScale = isHard ? (1 + hardLvl * 0.15) : 1.0;
    const speedScale = isHard ? (1 + hardLvl * 0.04) : 1.0;
    
    if (current === "meadows") {
      enemiesRef.current = [
        {
          id: `meadows_dummy_` + Date.now(),
          x: 8 * TILE_SIZE + 16,
          y: 6 * TILE_SIZE + 16,
          maxHp: 1000,
          hp: 1000,
          speed: 0,
          type: "damage_dummy",
          stunTicks: 0,
          attackDelayTicks: 0,
          animFrame: 0,
          animTimer: 0,
          deathTimer: 0,
        },
      ];
    } else if (current === "savanna") {
      const baseCount = 5;
      const count = isHard ? Math.min(8, baseCount + Math.floor(hardLvl / 3)) : baseCount;
      enemiesRef.current = [];
      for (let i = 0; i < count; i++) {
        enemiesRef.current.push({
          id: `savanna_${i}_` + Date.now(),
          x: (3 + (i % 4) * 3) * TILE_SIZE + 16,
          y: (3 + (i % 2) * 2) * TILE_SIZE + 16,
          maxHp: Math.round(5 * hpScale),
          hp: Math.round(5 * hpScale),
          speed: 0.8 * speedScale,
          type: i % 2 === 0 ? "sand_scamp" : "desert_golem",
          stunTicks: 0,
          attackDelayTicks: 0,
          animFrame: 0,
          animTimer: 0,
          deathTimer: 0,
        });
      }
    } else if (current === "rainforest") {
      const baseCount = 6;
      const count = isHard ? Math.min(10, baseCount + Math.floor(hardLvl / 3)) : baseCount;
      enemiesRef.current = [];
      for (let i = 0; i < count; i++) {
        enemiesRef.current.push({
          id: `rainforest_${i}_` + Date.now(),
          x: (3 + (i % 4) * 3) * TILE_SIZE + 16,
          y: (3 + (i % 2) * 2) * TILE_SIZE + 16,
          maxHp: Math.round(7 * hpScale),
          hp: Math.round(7 * hpScale),
          speed: (1.1 + (i % 3) * 0.1) * speedScale,
          type: i % 2 === 0 ? "forest_spider" : "jungle_panther",
          stunTicks: 0,
          attackDelayTicks: 0,
          animFrame: 0,
          animTimer: 0,
          deathTimer: 0,
        });
      }
    } else if (current === "snow") {
      // Spawn 5 snow enemies!
      const count = isHard ? Math.min(8, 5 + Math.floor(hardLvl / 3)) : 5;
      enemiesRef.current = [];
      for (let i = 0; i < count; i++) {
        enemiesRef.current.push({
          id: `snow_${i}_` + Date.now(),
          x: (3 + (i % 4) * 4) * TILE_SIZE + 16,
          y: (4 + (i % 2) * 3) * TILE_SIZE + 16,
          maxHp: Math.round(9 * hpScale),
          hp: Math.round(9 * hpScale),
          speed: 0.9 * speedScale,
          type: "desert_golem", // ice golem
          stunTicks: 0,
          attackDelayTicks: 0,
          animFrame: 0,
          animTimer: 0,
          deathTimer: 0,
        });
      }
    } else if (current === "village") {
      enemiesRef.current = []; // Safe except for giant boss Turus!
    } else if (current === "house") {
      enemiesRef.current = []; // Cozy village interior
    }
    
    // Update react state
    setKillsCount(0);
    enemiesKilledRef.current = 0;
  };

  // Helper to format enemy types beautifully
  const formatEnemyName = (type: string) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Apply the selected level 3 chest upgrade
  const applyUpgrade = (type: "speed" | "damage" | "cooldown") => {
    selectedUpgradeRef.current = type;
    if (type === "speed") {
      upgradeSpeedMultiplierRef.current = 1.4;
    } else if (type === "damage") {
      upgradeDamageBonusRef.current = 1;
    } else if (type === "cooldown") {
      upgradeCooldownMultiplierRef.current = 0.6;
    }

    // Spawn Map 3 Rainforest magic portal right next to the chest at Row 4, Col 11
    SAVANNA_GRID[4][11] = 8;
    portalMap3SpawnedRef.current = true;

    setShowUpgradeModal(false);
    setDialogue(
      `✨ Upgraded! Equipped ${
        type === "speed"
          ? "Swift Windrider Boots (+40% speed)"
          : type === "damage"
          ? "Titan's Might (+1 damage)"
          : "Chrono Ring (-40% cooldown)"
      }! A portal to the Rainforest (Map 3) has opened next to the chest.`
    );
  };

  // Apply the selected level 4 chest upgrade
  const applyRainforestUpgrade = (type: "aoe" | "enhance" | "split") => {
    selectedRainforestUpgradeRef.current = type;
    if (type === "aoe") {
      upgradeAoeBonusRef.current = 30;
    } else if (type === "enhance") {
      upgradeDamageMultiplierRef.current = 2.0;
    } else if (type === "split") {
      upgradePowerSplitRef.current = true;
    }

    // Spawn Map 4 Snow magic portal right next to the Rainforest chest at Row 4, Col 11
    RAINFOREST_GRID[4][11] = 8;
    portalMap4SpawnedRef.current = true;

    setShowRainforestUpgradeModal(false);
    setDialogue(
      `✨ Upgraded! Equipped Rainforest Booster: ${
        type === "aoe"
          ? "+30 Explosion AoE Radius"
          : type === "enhance"
          ? "Enhanced Power (Double Damage!)"
          : "Mystic Power Split (Double Strike!)"
      }! A portal to the Snow World (Map 4) has opened next to the chest.`
    );
  };

  // Track keyboard inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          "shift",
          "z",
          "x",
          "c",
          "v",
        ].includes(key)
      ) {
        e.preventDefault();
        keysPressed.current[key] = true;
      }

      if (key === "z") {
        aimingPowerRef.current = selectedPowerRef.current;
        isAimingRef.current = true;
      } else if (key === "x") {
        const p = POWERS_POOL.find((power) => power.id === "glitch");
        if (p) {
          aimingPowerRef.current = p;
          isAimingRef.current = true;
        }
      } else if (key === "c") {
        const p = POWERS_POOL.find((power) => power.id === "snow");
        if (p) {
          aimingPowerRef.current = p;
          isAimingRef.current = true;
        }
      } else if (key === "v") {
        const p = POWERS_POOL.find((power) => power.id === "asteroid");
        if (p) {
          aimingPowerRef.current = p;
          isAimingRef.current = true;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
          "shift",
          "z",
          "x",
          "c",
          "v",
        ].includes(key)
      ) {
        keysPressed.current[key] = false;
      }

      if (key === "z") {
        if (isAimingRef.current && aimingPowerRef.current?.id === selectedPowerRef.current?.id) {
          isAimingRef.current = false;
          castPower(aimingPowerRef.current);
          aimingPowerRef.current = null;
        }
      } else if (key === "x") {
        if (isAimingRef.current && aimingPowerRef.current?.id === "glitch") {
          isAimingRef.current = false;
          castPower(aimingPowerRef.current);
          aimingPowerRef.current = null;
        }
      } else if (key === "c") {
        if (isAimingRef.current && aimingPowerRef.current?.id === "snow") {
          isAimingRef.current = false;
          castPower(aimingPowerRef.current);
          aimingPowerRef.current = null;
        }
      } else if (key === "v") {
        if (isAimingRef.current && aimingPowerRef.current?.id === "asteroid") {
          isAimingRef.current = false;
          castPower(aimingPowerRef.current);
          aimingPowerRef.current = null;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Cast selected mystic power at aimed mouse targets
  const castPower = (power: Power | null) => {
    if (!power) {
      setDialogue("✨ You don't have a Power selected! Choose one above the world.");
      return;
    }

    const currentCd = powerCooldownsRef.current[power.id] || 0;
    if (currentCd > 0) {
      setDialogue(`⏳ ${power.name} is on cooldown! Wait ${Math.ceil(currentCd / 60)}s.`);
      return;
    }

    // Check MP cost (dynamic depending on Converted Power stats, default to 0)
    const manaCost = power.manaCost || 0;
    if (mpRef.current < manaCost) {
      setDialogue(`🔮 Not enough Mana! Need ${manaCost} MP but you have ${Math.round(mpRef.current)} MP.`);
      return;
    }

    // Deduct MP!
    mpRef.current = Math.max(0, mpRef.current - manaCost);
    setMp(mpRef.current);

    // Cooldown reduction: Apply -10s from base cooldown as requested!
    const baseCooldownSeconds = Math.max(1, power.cooldown - 10);
    const finalCooldown = baseCooldownSeconds * 60 * upgradeCooldownMultiplierRef.current;
    
    powerCooldownsRef.current[power.id] = Math.round(finalCooldown);
    if (selectedPowerRef.current && selectedPowerRef.current.id === power.id) {
      activePowerCooldownRef.current = Math.round(finalCooldown);
    }

    const targetX = mouseXRef.current;
    const targetY = mouseYRef.current;

    // Freeze player for standard casting duration (using dynamic castTime or defaulting to 1.5s)
    const baseCastTime = power.castTime || 1.5;
    attackTicksRef.current = Math.round(baseCastTime * 60);
    actionRef.current = "attack";
    setAction("attack");
    setFrameIndex(0);

    setDialogue(`🔥 Charging ${power.name}...`);

    // Level multiplier for AOE and size
    const stats = powerStatsRef.current[power.id] || { level: 1, exp: 0 };
    const powerLvl = stats.level;
    const sizeMultiplier = powerLvl === 2 ? 1.25 : powerLvl === 3 ? 1.5 : 1.0;

    // Calculate ultimate explosion studs radius (default to 24 studs if not provided)
    const radiusStuds = power.radiusStuds || 24;
    let finalRadiusPixels = radiusStuds * 4 * sizeMultiplier;
    finalRadiusPixels += upgradeAoeBonusRef.current; // Rainforest aoe bonus

    // Add first ultimate spell instance
    activeUltimatesRef.current.push({
      id: "ult_1_" + Date.now() + "_" + Math.random(),
      powerId: power.id,
      powerName: power.name,
      color: power.color,
      targetX,
      targetY,
      playerStartX: playerPosRef.current.x,
      playerStartY: playerPosRef.current.y,
      phase: "charging",
      phaseTicks: 0,
      totalTicks: 0,
      maxRadius: finalRadiusPixels,
      damage: power.damage,
      level: powerLvl,
    });

    // Handle Rainforest Split-Cast Upgrade! Double power split when cast
    if (upgradePowerSplitRef.current) {
      setTimeout(() => {
        const splitX = targetX + 32;
        const splitY = targetY - 16;
        
        activeUltimatesRef.current.push({
          id: "ult_split_" + Date.now() + "_" + Math.random(),
          powerId: power.id,
          powerName: power.name + " (Split)",
          color: power.color,
          targetX: splitX,
          targetY: splitY,
          playerStartX: playerPosRef.current.x,
          playerStartY: playerPosRef.current.y,
          phase: "charging",
          phaseTicks: 20, // slightly accelerated charge-up for the secondary split spell!
          totalTicks: 20,
          maxRadius: finalRadiusPixels,
          damage: power.damage * 0.75, // Split deals 75% power to keep it balanced yet highly destructive!
          level: powerLvl,
        });
        setDialogue("✨ Rainforest Upgrade Triggered: CONVERTED MYSTICAL POWER SPLIT!!");
      }, 200);
    }
  };

  // Helper to handle enemy defeats cleanly
  const handleEnemyDefeat = (enemy: any) => {
    setDialogue(`🎯 Defeated ${formatEnemyName(enemy.type)}! (+1 kill)`);

    if (mapRef.current === "savanna") {
      const updatedKills = Math.min(2, enemiesKilledRef.current + 1);
      enemiesKilledRef.current = updatedKills;
      setKillsCount(updatedKills);
      if (updatedKills >= 2) {
        chestUnlockedRef.current = true;
        setDialogue("✨ SAVANNA HUNT COMPLETED! Step up to the Giga Chest and Punch it to claim your upgrade!");
      }
    } else if (mapRef.current === "rainforest") {
      const updatedKills = Math.min(2, enemiesKilledRef.current + 1);
      enemiesKilledRef.current = updatedKills;
      setKillsCount(updatedKills);
      if (updatedKills >= 2) {
        rainforestChestUnlockedRef.current = true;
        setDialogue("✨ RAINFOREST HUNT COMPLETED! Punch the Rainforest Chest to claim your upgrade!");
      }
    } else if (mapRef.current === "snow") {
      const updatedKills = Math.min(5, enemiesKilledRef.current + 1);
      enemiesKilledRef.current = updatedKills;
      setKillsCount(updatedKills);
      if (updatedKills >= 5) {
        snowChestUnlockedRef.current = true;
        setDialogue("✨ SNOW HUNT COMPLETED! Punch the Frozen Chest to open the Village portal!");
      }
    }
  };

  // Helper to handle Turus boss defeat
  const handleTurusDefeated = () => {
    isTurusDefeatedRef.current = true;
    setIsTurusDefeatedState(true);
    
    // Rewards
    maxHpRef.current = 24;
    setMaxHp(24);
    hpRef.current = 24;
    setHp(24);
    
    isBossPowerUnlockedRef.current = true;
    setIsBossPowerUnlocked(true);
    
    // Spawn portal back to Meadows in Village (Row 21 Col 4 is where we place portal 8)
    VILLAGE_GRID[21][4] = 8;
    
    // Unlock Hard Mode NG+ scaling
    hardModeActiveRef.current = true;
    setHardModeActiveState(true);
    
    setDialogue("🏆 CONGRATULATIONS! You have defeated the giant boss TURUS! Max HP increased to 24 Hearts (Fully Healed!), 'X' Boss Powers unlocked, returning portal open at coordinates (4, 21), and Hard Mode (New Game+ Level 1) is now active!");
  };

  // Helper to handle player deaths cleanly
  const handlePlayerDeath = () => {
    livesRef.current = Math.max(0, livesRef.current - 1);
    setLives(livesRef.current);

    if (livesRef.current <= 0) {
      // Game over! Reset lives back to 4, heal fully, reset level, go back to Meadows
      livesRef.current = 4;
      setLives(4);
      hpRef.current = maxHpRef.current;
      setHp(maxHpRef.current);
      mapRef.current = "meadows";
      setCurrentMap("meadows");
      playerPosRef.current = { x: 8 * TILE_SIZE + TILE_SIZE / 2, y: 8 * TILE_SIZE + TILE_SIZE / 2 };
      spawnEnemiesForCurrentMap();
      setDialogue("💀 GAME OVER! All 4 Lives Lost! Resurrected back at Meadows Map 1 with 4 Lives replenished.");
    } else {
      // Lose 1 life, heal fully, teleports back to Map 1
      hpRef.current = maxHpRef.current;
      setHp(maxHpRef.current);
      mapRef.current = "meadows";
      setCurrentMap("meadows");
      playerPosRef.current = { x: 8 * TILE_SIZE + TILE_SIZE / 2, y: 8 * TILE_SIZE + TILE_SIZE / 2 };
      spawnEnemiesForCurrentMap();
      setDialogue(`💀 You Died! Lost 1 Life (${livesRef.current} Lives remaining). Teleported back to Meadows Map 1.`);
    }
  };

  // Save World Progress
  const saveWorldProgress = () => {
    const saveData = {
      currentMap: mapRef.current,
      hp: hpRef.current,
      maxHp: maxHpRef.current,
      lives: livesRef.current,
      mp: mpRef.current,
      maxMp: maxMpRef.current,
      hardModeLevel: hardModeLevelRef.current,
      hardModeActive: hardModeActiveRef.current,
      upgradeAoeBonus: upgradeAoeBonusRef.current,
      upgradePowerSplit: upgradePowerSplitRef.current,
      upgradeDamageMultiplier: upgradeDamageMultiplierRef.current,
      isBossPowerUnlocked: isBossPowerUnlockedRef.current,
      playerX: playerPosRef.current.x,
      playerY: playerPosRef.current.y,
      powerStats: powerStatsRef.current,
    };
    localStorage.setItem("pixel_rpg_save_state_v3", JSON.stringify(saveData));
    setDialogue("💾 GAME WORLD PROGRESS SAVED! Your level, map coordinates, upgrades, HP, MP, and lives are secured in local browser memory.");
  };

  // Load World Progress
  const loadWorldProgress = () => {
    const rawData = localStorage.getItem("pixel_rpg_save_state_v3") || localStorage.getItem("pixel_rpg_save_state_v2");
    if (!rawData) {
      setDialogue("⚠️ No saved game progress found! Clear some maps, level up, and press 'Save' first.");
      return;
    }
    try {
      const data = JSON.parse(rawData);
      mapRef.current = data.currentMap || "meadows";
      setCurrentMap(data.currentMap || "meadows");
      
      hpRef.current = data.hp || 4;
      setHp(data.hp || 4);

      maxHpRef.current = data.maxHp || 4;
      setMaxHp(data.maxHp || 4);

      livesRef.current = data.lives !== undefined ? data.lives : 4;
      setLives(livesRef.current);

      mpRef.current = data.mp !== undefined ? data.mp : 1000;
      setMp(mpRef.current);

      maxMpRef.current = data.maxMp !== undefined ? data.maxMp : 1000;

      hardModeLevelRef.current = data.hardModeLevel || 0;
      setHardModeLevel(data.hardModeLevel || 0);

      hardModeActiveRef.current = !!data.hardModeActive;
      setHardModeActiveState(!!data.hardModeActive);

      upgradeAoeBonusRef.current = data.upgradeAoeBonus || 0;
      upgradePowerSplitRef.current = !!data.upgradePowerSplit;
      upgradeDamageMultiplierRef.current = data.upgradeDamageMultiplier || 1.0;

      isBossPowerUnlockedRef.current = !!data.isBossPowerUnlocked;
      setIsBossPowerUnlocked(!!data.isBossPowerUnlocked);

      if (data.powerStats) {
        powerStatsRef.current = data.powerStats;
        setPowerStats({ ...data.powerStats });
      }

      playerPosRef.current = {
        x: data.playerX || (8 * TILE_SIZE + 16),
        y: data.playerY || (8 * TILE_SIZE + 16),
      };

      spawnEnemiesForCurrentMap();
      setDialogue(`📂 GAME WORLD PROGRESS LOADED! Welcomed back. Level: NG+ ${hardModeLevelRef.current}. Lives: ${livesRef.current}. Fully restored!`);
    } catch (e) {
      setDialogue("⚠️ Failed to load game world progress. Save file is corrupt.");
    }
  };

  // Cast unlocked Turus Boss Powers using X Key
  const castBossPower = () => {
    if (bossPowerCooldownRef.current > 0) {
      setDialogue(`⏳ Boss Power is on cooldown! Wait ${Math.ceil(bossPowerCooldownRef.current / 60)}s.`);
      return;
    }

    const targetX = mouseXRef.current;
    const targetY = mouseYRef.current;
    const powerIdx = selectedBossPowerIdx;

    if (powerIdx === 0) {
      // 1. Turus Laser Strike (8 damage, 8s Cooldown)
      bossPowerCooldownRef.current = 480;
      setDialogue("👾 Unleashed: Turus Purple Laser Strike!");

      activeCastEffectsRef.current.push({
        id: "player_laser_" + Date.now(),
        x: playerPosRef.current.x,
        y: playerPosRef.current.y,
        color: "#a855f7",
        radius: 18,
        maxRadius: 18,
        life: 25,
        maxLife: 25,
        type: "beam",
        targetX,
        targetY,
      });

      // Damage enemies along the line path
      enemiesRef.current.forEach((enemy) => {
        if (enemy.hp > 0 && enemy.deathTimer === 0) {
          const dist = distToLineSegment(enemy.x, enemy.y, playerPosRef.current.x, playerPosRef.current.y, targetX, targetY);
          if (dist <= 22) {
            enemy.hp = Math.max(0, enemy.hp - 8);
            enemy.stunTicks = 40;
            if (enemy.hp <= 0) {
              enemy.deathTimer = 180;
              handleEnemyDefeat(enemy);
            }
          }
        }
      });

      // Damage boss Turus if fighting
      if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
        const distToBoss = distToLineSegment(bossXRef.current, bossYRef.current, playerPosRef.current.x, playerPosRef.current.y, targetX, targetY);
        if (distToBoss <= 30) {
          bossHpRef.current = Math.max(0, bossHpRef.current - 8);
          setBossHpState(bossHpRef.current);
          setDialogue(`👾 LASER struck Turus! (${bossHpRef.current}/${bossMaxHpRef.current} HP)`);
          if (bossHpRef.current <= 0) {
            handleTurusDefeated();
          }
        }
      }
    } else if (powerIdx === 1) {
      // 2. Summon tracking demonic cloud (6 damage, 12s Cooldown)
      bossPowerCooldownRef.current = 720;
      setDialogue("⛈️ Summoned tracking pink storm cloud!");

      playerStormCloudRef.current = {
        x: targetX,
        y: targetY - 14,
        chargeProgress: 120, // 2s charge
      };
    } else if (powerIdx === 2) {
      // 3. Asteroid Blast (12 damage, 15s Cooldown)
      bossPowerCooldownRef.current = 900;
      setDialogue("☄️ Launched giant destructive Asteroid!");

      activeCastEffectsRef.current.push({
        id: "player_meteor_" + Date.now(),
        x: targetX,
        y: targetY,
        color: "#ea580c",
        radius: 12,
        maxRadius: 60,
        life: 30,
        maxLife: 30,
        type: "aoe",
      });

      // Damage enemies
      enemiesRef.current.forEach((enemy) => {
        if (enemy.hp > 0 && enemy.deathTimer === 0) {
          const dist = Math.hypot(enemy.x - targetX, enemy.y - targetY);
          if (dist <= 60) {
            enemy.hp = Math.max(0, enemy.hp - 12);
            enemy.stunTicks = 60;
            if (enemy.hp <= 0) {
              enemy.deathTimer = 180;
              handleEnemyDefeat(enemy);
            }
          }
        }
      });

      // Damage boss Turus
      if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
        const distToBoss = Math.hypot(bossXRef.current - targetX, bossYRef.current - targetY);
        if (distToBoss <= 60) {
          bossHpRef.current = Math.max(0, bossHpRef.current - 12);
          setBossHpState(bossHpRef.current);
          setDialogue(`☄️ ASTEROID blasted Turus! (${bossHpRef.current}/${bossMaxHpRef.current} HP)`);
          if (bossHpRef.current <= 0) {
            handleTurusDefeated();
          }
        }
      }
    }
  };

  // Distance helper to check line segment collisions
  const distToLineSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;

    let xx, yy;

    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }

    const dx = px - xx;
    const dy = py - yy;
    return Math.hypot(dx, dy);
  };

  // Keep track of internal mouse coordinates with scrolling camera offset
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    // Calculate dynamic camera offset based on active map
    const activeGrid = getMapGrid(mapRef.current);
    const mapRows = activeGrid.length;
    const mapCols = activeGrid[0].length;

    const cameraX = Math.max(0, Math.min(playerPosRef.current.x - 320, mapCols * TILE_SIZE - 640));
    const cameraY = Math.max(0, Math.min(playerPosRef.current.y - 240, mapRows * TILE_SIZE - 480));

    mouseXRef.current = (e.clientX - rect.left) * scaleX + cameraX;
    mouseYRef.current = (e.clientY - rect.top) * scaleY + cameraY;
  };

  // Helper to fetch any map's layout grid
  const getMapGrid = (mapName: string) => {
    switch (mapName) {
      case "meadows": return MEADOWS_GRID;
      case "savanna": return SAVANNA_GRID;
      case "rainforest": return RAINFOREST_GRID;
      case "snow": return SNOW_GRID;
      case "village": return VILLAGE_GRID;
      case "house": return HOUSE_GRID;
      default: return MEADOWS_GRID;
    }
  };

  // Check collision helper with multi-grid and swimming integration
  const checkCollision = (nextX: number, nextY: number, mapName: string): boolean => {
    const size = 7; // Player bounding circle size
    const points = [
      { x: nextX - size, y: nextY - size },
      { x: nextX + size, y: nextY - size },
      { x: nextX - size, y: nextY + size },
      { x: nextX + size, y: nextY + size },
    ];

    const currentGrid = getMapGrid(mapName);
    const mapRows = currentGrid.length;
    const mapCols = currentGrid[0].length;

    for (const pt of points) {
      const col = Math.floor(pt.x / TILE_SIZE);
      const row = Math.floor(pt.y / TILE_SIZE);

      if (row < 0 || row >= mapRows || col < 0 || col >= mapCols) {
        return true; // Out of bounds is collidable
      }

      const tileType = currentGrid[row][col];
      
      // Let player swim in ponds (Water tiles are index 2)
      if (tileType === 2) {
        continue; 
      }

      if (COLLIDABLES.includes(tileType)) {
        return true;
      }
    }
    return false;
  };

  // Canvas left click triggers punch attack
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (attackTicksRef.current > 0) return; // already punching

    attackTicksRef.current = 18; // 18 frames of punch
    actionRef.current = "attack";
    frameIndexRef.current = 0;
    setAction("attack");
    setFrameIndex(0);
    setDialogue("Haaaa! *PUNCH!*");
  };

  // Main game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    // Cache frame images for rendering
    const frameCache = new Map<string, HTMLImageElement>();
    currentFrames.forEach((frame) => {
      const img = new Image();
      img.src = frame.dataUrl;
      const key = `${frame.action}_${frame.direction}_${frame.frameIndex}`;
      frameCache.set(key, img);
    });

    let waterCycle = 0;

    const gameLoop = () => {
      tickRef.current += 1;

      // Decrement invincibility frames
      if (invincibilityTicksRef.current > 0) {
        invincibilityTicksRef.current -= 1;
      }

      // 1. Process Attack vs Normal Movement
      let dx = 0;
      let dy = 0;

      // Steady Mana (MP) regeneration over time
      if (mpRef.current < maxMpRef.current) {
        mpRef.current = Math.min(maxMpRef.current, mpRef.current + 0.35); // regenerates 21 MP per second!
        if (tickRef.current % 15 === 0) {
          setMp(Math.round(mpRef.current));
        }
      }

      // Decrement power cooldowns
      if (activePowerCooldownRef.current > 0) {
        activePowerCooldownRef.current -= 1;
      }

      // Check if character is punching or aiming spell powers
      const isAiming = isAimingRef.current;

      if (attackTicksRef.current > 0) {
        // Attack tick animation handler (3 frames, 6 ticks per frame = 18 ticks)
        attackTicksRef.current -= 1;
        if (attackTicksRef.current >= 12) {
          frameIndexRef.current = 0;
        } else if (attackTicksRef.current >= 6) {
          frameIndexRef.current = 1;
        } else {
          frameIndexRef.current = 2;
        }

        // Freeze player movement during a punch
        dx = 0;
        dy = 0;
      } else if (isAiming) {
        // Freeze player during mouse spell aiming
        dx = 0;
        dy = 0;
        actionRef.current = "idle";
      } else {
        // Normal movement with sprinting, swimming, house escapes, and Swift Boots upgrade bonuses
        const pColIdx = Math.floor(playerPosRef.current.x / TILE_SIZE);
        const pRowIdx = Math.floor(playerPosRef.current.y / TILE_SIZE);
        const activeLayoutGrid = getMapGrid(mapRef.current);
        const layoutRows = activeLayoutGrid.length;
        const layoutCols = activeLayoutGrid[0].length;

        // Check if player is standing on a water tile (value 2)
        let isSwimming = false;
        if (pColIdx >= 0 && pColIdx < layoutCols && pRowIdx >= 0 && pRowIdx < layoutRows) {
          isSwimming = activeLayoutGrid[pRowIdx][pColIdx] === 2;
        }

        // Sprinting escape check from village house interior
        const isSprinting = keysPressed.current["shift"];
        if (mapRef.current === "house" && isSprinting) {
          mapRef.current = "village";
          setCurrentMap("village");
          playerPosRef.current = { ...lastVillagePosRef.current };
          setDialogue("🚪 Sprinted out of the village house! Back on the village streets.");
          return;
        }

        const sprintMultiplier = isSprinting ? 1.8 : 1.0;
        const swimMultiplier = isSwimming ? 0.55 : 1.0;
        const moveSpeed = 1.6 * sprintMultiplier * upgradeSpeedMultiplierRef.current * swimMultiplier;

        if (keysPressed.current["w"] || keysPressed.current["arrowup"]) {
          dy = -moveSpeed;
          directionRef.current = "up";
        } else if (keysPressed.current["s"] || keysPressed.current["arrowdown"]) {
          dy = moveSpeed;
          directionRef.current = "down";
        }

        if (keysPressed.current["a"] || keysPressed.current["arrowleft"]) {
          dx = -moveSpeed;
          directionRef.current = "left";
        } else if (keysPressed.current["d"] || keysPressed.current["arrowright"]) {
          dx = moveSpeed;
          directionRef.current = "right";
        }

        if (dx !== 0 && dy !== 0) {
          dx *= 0.7071;
          dy *= 0.7071;
        }

        // Apply slide-along collision handling
        let nextX = playerPosRef.current.x + dx;
        let nextY = playerPosRef.current.y + dy;

        if (!checkCollision(nextX, playerPosRef.current.y, mapRef.current)) {
          playerPosRef.current.x = nextX;
        }
        if (!checkCollision(playerPosRef.current.x, nextY, mapRef.current)) {
          playerPosRef.current.y = nextY;
        }

        // Set running/idle action
        if (dx !== 0 || dy !== 0) {
          actionRef.current = "run";
        } else {
          actionRef.current = "idle";
        }

        // Increment animation index for run/idle (Slower animations while swimming)
        const frameSpeed = actionRef.current === "run" ? (isSwimming ? 12 : (isSprinting ? 6 : 8)) : 16;
        if (tickRef.current % frameSpeed === 0) {
          const totalFrames = actionRef.current === "idle" ? 2 : 4;
          frameIndexRef.current = (frameIndexRef.current + 1) % totalFrames;
        }
      }

      // Melee Punch Strike Frame (Frame index 1 starts at tick 12)
      if (attackTicksRef.current === 12) {
        const pX = playerPosRef.current.x;
        const pY = playerPosRef.current.y;
        const dir = directionRef.current;

        // Calculate direct face reach
        let reachX = pX;
        let reachY = pY;
        if (dir === "up") reachY -= 18;
        else if (dir === "down") reachY += 18;
        else if (dir === "left") reachX -= 18;
        else if (dir === "right") reachX += 18;

        const meleeDamage = 1 + upgradeDamageBonusRef.current;

        // Damaging standard enemies
        enemiesRef.current.forEach((enemy) => {
          if (enemy.hp > 0 && enemy.deathTimer === 0) {
            const dist = Math.hypot(enemy.x - reachX, enemy.y - reachY);
            if (dist <= 22) {
              // Hit enemy!
              enemy.hp = Math.max(0, enemy.hp - meleeDamage);
              enemy.stunTicks = 30; // 0.5 seconds stun
              enemy.attackDelayTicks = 120; // 2 seconds melee attack delay when hit!

              // Floating damage text for melee punch!
              activeCastEffectsRef.current.push({
                id: "damage_text_melee_" + Date.now() + "_" + Math.random(),
                x: enemy.x + (Math.random() - 0.5) * 6,
                y: enemy.y - 12,
                color: "#ffffff", // high-contrast white for physical punches
                radius: 0,
                maxRadius: 0,
                life: 35,
                maxLife: 35,
                type: "text",
                text: `${meleeDamage}`,
              });

              // Knockback
              if (dir === "up") enemy.y -= 10;
              else if (dir === "down") enemy.y += 10;
              else if (dir === "left") enemy.x -= 10;
              else if (dir === "right") enemy.x += 10;

              // Spark
              activeCastEffectsRef.current.push({
                id: "punch_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y - 8,
                color: "#f59e0b",
                radius: 2,
                maxRadius: 8,
                life: 12,
                maxLife: 12,
                type: "projectile",
              });

              if (enemy.hp <= 0) {
                enemy.deathTimer = 180;
                handleEnemyDefeat(enemy);
              }
            }
          }
        });

        // Melee hit registration on Boss Turus (giant hitbox!)
        if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
          const distToBoss = Math.hypot(bossXRef.current - reachX, bossYRef.current - reachY);
          if (distToBoss <= 34) {
            bossHpRef.current = Math.max(0, bossHpRef.current - meleeDamage * 2); // Double damage for brave melee fighters!
            setBossHpState(bossHpRef.current);
            setDialogue(`👊 MELEE CRIT ON TURUS! (${bossHpRef.current}/${bossMaxHpRef.current} HP)`);
            
            // Knocks player back slightly to avoid getting instantly crushed
            if (dir === "up") playerPosRef.current.y += 12;
            else if (dir === "down") playerPosRef.current.y -= 12;
            else if (dir === "left") playerPosRef.current.x += 12;
            else if (dir === "right") playerPosRef.current.x -= 12;

            if (bossHpRef.current <= 0) {
              handleTurusDefeated();
            }
          }
        }

        // Interactive Chest Punching on Map 2 (Savanna)
        if (mapRef.current === "savanna") {
          const chestX = 12 * TILE_SIZE + 16;
          const chestY = 4 * TILE_SIZE + 16;
          const distToChest = Math.hypot(pX - chestX, pY - chestY);
          if (distToChest < 28) {
            if (!chestUnlockedRef.current) {
              setDialogue("🔒 This ancient chest is sealed! Defeat the 2 desert monsters to unlock its magic.");
            } else if (!chestOpenedRef.current) {
              setDialogue("🎁 GIGA CHEST OPENED! Choose your Level 3 Upgrade.");
              chestOpenedRef.current = true;
              setShowUpgradeModal(true);
            }
          }
        }

        // Interactive Chest Punching on Map 3 (Rainforest)
        if (mapRef.current === "rainforest") {
          const chestX = 12 * TILE_SIZE + 16;
          const chestY = 4 * TILE_SIZE + 16;
          const distToChest = Math.hypot(pX - chestX, pY - chestY);
          if (distToChest < 28) {
            if (!rainforestChestUnlockedRef.current) {
              setDialogue("🔒 This Rainforest Chest is locked! Defeat 2 rainforest monsters to break its seal.");
            } else if (!rainforestChestOpenedRef.current) {
              setDialogue("🎁 RAINFOREST CHEST OPENED! Choose your Level 4 Booster upgrade.");
              rainforestChestOpenedRef.current = true;
              setShowRainforestUpgradeModal(true);
            }
          }
        }

        // Interactive Chest Punching on Map 4 (Snow)
        if (mapRef.current === "snow") {
          const chestX = 21 * TILE_SIZE + 16;
          const chestY = 3 * TILE_SIZE + 16;
          const distToChest = Math.hypot(pX - chestX, pY - chestY);
          if (distToChest < 28) {
            if (!snowChestUnlockedRef.current) {
              setDialogue("🔒 This Frozen Chest is ice-sealed! Defeat 5 winter monsters to thaw its seal.");
            } else if (!snowChestOpenedRef.current) {
              setDialogue("❄️ FROZEN CHEST SHATTERED! The portal next to it (20, 3) has thawed!");
              snowChestOpenedRef.current = true;
              SNOW_GRID[3][20] = 8; // Transform wall tile into active portal
            }
          }
        }
      }

      // 2. Check Portal, Doors & Teleportation
      const pCol = Math.floor(playerPosRef.current.x / TILE_SIZE);
      const pRow = Math.floor(playerPosRef.current.y / TILE_SIZE);
      const currentMapName = mapRef.current;
      const activeGrid = getMapGrid(currentMapName);
      const activeRows = activeGrid.length;
      const activeCols = activeGrid[0].length;

      if (pCol >= 0 && pCol < activeCols && pRow >= 0 && pRow < activeRows) {
        const tile = activeGrid[pRow][pCol];
        
        if (tile === 8) {
          // Portal stepped on!
          if (currentMapName === "meadows") {
            mapRef.current = "savanna";
            setCurrentMap("savanna");
            playerPosRef.current = { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 11 * TILE_SIZE + TILE_SIZE / 2 };
            spawnEnemiesForCurrentMap();
            setDialogue("Zaaaaap! Welcome to Savanna Lands! Dodge the sand tornadoes!");
          } else if (currentMapName === "savanna") {
            if (pRow === 4 && pCol === 11) {
              mapRef.current = "rainforest";
              setCurrentMap("rainforest");
              playerPosRef.current = { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 11 * TILE_SIZE + TILE_SIZE / 2 };
              spawnEnemiesForCurrentMap();
              setDialogue("🌴 Welcome to the Rainforest (Map 3)! Beware of random thunderstorms following you!");
            } else {
              mapRef.current = "meadows";
              setCurrentMap("meadows");
              playerPosRef.current = { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 11 * TILE_SIZE + TILE_SIZE / 2 };
              spawnEnemiesForCurrentMap();
              setDialogue("Zaaaaap! Safely returned to the grassy Meadows.");
            }
          } else if (currentMapName === "rainforest") {
            if (pRow === 4 && pCol === 11) {
              mapRef.current = "snow";
              setCurrentMap("snow");
              playerPosRef.current = { x: 3 * TILE_SIZE + TILE_SIZE / 2, y: 11 * TILE_SIZE + TILE_SIZE / 2 };
              spawnEnemiesForCurrentMap();
              setDialogue("❄️ Welcome to Snow Lands (Map 4)! Giant snowballs fall from the sky every 5 seconds. SPRINT (Hold Shift) to escape!");
            } else {
              mapRef.current = "savanna";
              setCurrentMap("savanna");
              playerPosRef.current = { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 11 * TILE_SIZE + TILE_SIZE / 2 };
              spawnEnemiesForCurrentMap();
              setDialogue("Zaaaaap! Returned to the hot Savanna Lands.");
            }
          } else if (currentMapName === "snow") {
            if (pRow === 3 && pCol === 20) {
              mapRef.current = "village";
              setCurrentMap("village");
              playerPosRef.current = { x: 15 * TILE_SIZE + TILE_SIZE / 2, y: 18 * TILE_SIZE + TILE_SIZE / 2 };
              spawnEnemiesForCurrentMap();
              setDialogue("🏘️ Welcome to the Village (Map 5)! Find the giant boss TURUS. Enter houses (walk into blue doors) to hide from his meteors!");
            } else {
              mapRef.current = "rainforest";
              setCurrentMap("rainforest");
              playerPosRef.current = { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 11 * TILE_SIZE + TILE_SIZE / 2 };
              spawnEnemiesForCurrentMap();
              setDialogue("Zaaaaap! Returned to the wet Rainforest.");
            }
          } else if (currentMapName === "village") {
            if (pRow === 21 && pCol === 4) {
              // Stepped on Returning portal to Meadows!
              // Activate New Game+ Hard Mode level escalation!
              const nextHardLvl = hardModeLevelRef.current + 1;
              hardModeLevelRef.current = nextHardLvl;
              setHardModeLevel(nextHardLvl);
              hardModeActiveRef.current = true;
              setHardModeActiveState(true);

              // Reset progress chest states for NG+ adventure!
              chestUnlockedRef.current = false;
              chestOpenedRef.current = false;
              rainforestChestUnlockedRef.current = false;
              rainforestChestOpenedRef.current = false;
              snowChestUnlockedRef.current = false;
              snowChestOpenedRef.current = false;

              // Restore fences
              SAVANNA_GRID[4][11] = 5;
              RAINFOREST_GRID[4][11] = 5;
              SNOW_GRID[3][20] = 5;

              // Teleport back to Meadows
              mapRef.current = "meadows";
              setCurrentMap("meadows");
              playerPosRef.current = { x: 8 * TILE_SIZE + TILE_SIZE / 2, y: 8 * TILE_SIZE + TILE_SIZE / 2 };
              spawnEnemiesForCurrentMap();
              setDialogue(`🌀 entered New Game+ Level ${nextHardLvl}! Monsters are faster, have higher HP, and spawn in greater numbers! Let's conquer the world!`);
            }
          }
        } else if (tile === 9 && currentMapName === "village") {
          // Walked into a house door! Enter house (Map 6)
          lastVillagePosRef.current = { x: playerPosRef.current.x, y: playerPosRef.current.y + 16 };
          mapRef.current = "house";
          setCurrentMap("house");
          playerPosRef.current = { x: 10 * TILE_SIZE + TILE_SIZE / 2, y: 8 * TILE_SIZE + TILE_SIZE / 2 };
          spawnEnemiesForCurrentMap();
          setDialogue("🚪 Cozy village house interior entered! Safe from Turus's asteroid barrage. Escape by holding SPRINT (Shift).");
        }
      }

      // 3. Process Tornado Mechanics & Collisions (Only in Savanna Lands)
      if (mapRef.current === "savanna") {
        // Move tornadoes
        tornadoesRef.current = tornadoesRef.current.map((tor) => {
          let nx = tor.x + tor.vx;
          let ny = tor.y + tor.vy;
          let nvx = tor.vx;
          let nvy = tor.vy;

          // Bounce off boundaries or rocks
          const nextCol = Math.floor(nx / TILE_SIZE);
          const nextRow = Math.floor(ny / TILE_SIZE);
          if (
            nextCol <= 0 ||
            nextCol >= COLS - 1 ||
            nextRow <= 0 ||
            nextRow >= ROWS - 1 ||
            SAVANNA_GRID[nextRow][nextCol] === 3
          ) {
            // bounce
            if (nextCol <= 0 || nextCol >= COLS - 1) nvx = -nvx;
            if (nextRow <= 0 || nextRow >= ROWS - 1) nvy = -nvy;
            nx = tor.x + nvx;
            ny = tor.y + nvy;
          }

          return { x: nx, y: ny, vx: nvx, vy: nvy };
        });

        // Check damage collision
        if (invincibilityTicksRef.current === 0) {
          for (const tor of tornadoesRef.current) {
            const dist = Math.hypot(playerPosRef.current.x - tor.x, playerPosRef.current.y - tor.y);
            if (dist < 20) {
              // Damage registered!
              hpRef.current = Math.max(0, hpRef.current - 1);
              invincibilityTicksRef.current = 60; // 60 ticks of invincibility
              damageFlashRef.current = 10; // background flashes red for 10 ticks
              setHp(hpRef.current);
              setDialogue("Ouch! Hit by a sand tornado! Lost 1 Heart.");

              if (hpRef.current <= 0) {
                // Death sequence: Restores HP, teleports back to Meadows map!
                hpRef.current = 4;
                setHp(4);
                mapRef.current = "meadows";
                setCurrentMap("meadows");
                playerPosRef.current = { x: 8 * TILE_SIZE + TILE_SIZE / 2, y: 8 * TILE_SIZE + TILE_SIZE / 2 };
                spawnEnemiesForCurrentMap();
                setDialogue("💀 You collapsed in the desert! Resurrected safely back in Pixel Meadows.");
              }
              break;
            }
          }
        }
      }

      // 4. Enemy Actions & Ticking (All active maps including Meadows dummy)
      enemiesRef.current.forEach((enemy) => {
        // If dead, tick respawn timer
        if (enemy.hp <= 0) {
          if (enemy.deathTimer === 0) {
            enemy.deathTimer = 180; // 3 seconds before respawn
          } else {
            enemy.deathTimer -= 1;
            if (enemy.deathTimer === 1) {
              // Respawn enemy!
              enemy.hp = enemy.maxHp;
              enemy.deathTimer = 0;
              enemy.stunTicks = 0;
              enemy.attackDelayTicks = 0;
              
              if (enemy.type === "damage_dummy") {
                // Keep the dummy at its starting center training grounds in Meadows Lobby!
                enemy.x = 8 * TILE_SIZE + 16;
                enemy.y = 6 * TILE_SIZE + 16;
                setDialogue(`🎯 The training dummy has respawned. Test your mystical powers and melee punches!`);
              } else {
                // Random position on the middle ground grasslands
                enemy.x = 4 * TILE_SIZE + Math.random() * 11 * TILE_SIZE;
                enemy.y = 3 * TILE_SIZE + Math.random() * 7 * TILE_SIZE;
                setDialogue(`⚠️ A wild ${formatEnemyName(enemy.type)} has respawned!`);
              }
            }
          }
          return;
        }

          // Decrement stun ticks & hostile attack cooldowns
          if (enemy.stunTicks > 0) enemy.stunTicks -= 1;
          if (enemy.attackDelayTicks > 0) enemy.attackDelayTicks -= 1;

          // Process active ultimate debuffs
          if (enemy.burnTicks && enemy.burnTicks > 0) {
            enemy.burnTicks -= 1;
            if (enemy.burnTicks % 60 === 0) {
              const bDmg = enemy.burnDamagePerTick || 2;
              enemy.hp = Math.max(0, enemy.hp - bDmg);
              // Floating DOT text!
              activeCastEffectsRef.current.push({
                id: "burn_dot_txt_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y - 12,
                color: "#ff5a00",
                radius: 0,
                maxRadius: 0,
                life: 30,
                maxLife: 30,
                type: "text",
                text: `-${bDmg}`,
              });
              // Spawn orange burn spark
              activeCastEffectsRef.current.push({
                id: "burn_spark_" + Date.now() + "_" + Math.random(),
                x: enemy.x + (Math.random() - 0.5) * 12,
                y: enemy.y - 8 + (Math.random() - 0.5) * 12,
                color: "#ff5a00",
                radius: 1,
                maxRadius: 4,
                life: 15,
                maxLife: 15,
                type: "projectile",
              });
              if (enemy.hp <= 0) {
                enemy.deathTimer = 180;
                handleEnemyDefeat(enemy);
              }
            }
          }

          if (enemy.confuseTicks && enemy.confuseTicks > 0) {
            enemy.confuseTicks -= 1;
            if (tickRef.current % 15 === 0) {
              // Spawn digital glitch particles
              activeCastEffectsRef.current.push({
                id: "glitch_spark_" + Date.now() + "_" + Math.random(),
                x: enemy.x + (Math.random() - 0.5) * 16,
                y: enemy.y - 8 + (Math.random() - 0.5) * 16,
                color: Math.random() > 0.5 ? "#06b6d4" : "#ec4899",
                radius: 1,
                maxRadius: 3,
                life: 12,
                maxLife: 12,
                type: "projectile",
              });
            }
          }

          if (enemy.gravityPullTicks && enemy.gravityPullTicks > 0) {
            enemy.gravityPullTicks -= 1;
            if (enemy.gravityPullTicks % 60 === 0) {
              const bDmg = enemy.gravityPullDamage || 25;
              enemy.hp = Math.max(0, enemy.hp - bDmg);
              activeCastEffectsRef.current.push({
                id: "grav_dot_txt_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y - 12,
                color: "#a855f7",
                radius: 0,
                maxRadius: 0,
                life: 30,
                maxLife: 30,
                type: "text",
                text: `-${bDmg}`,
              });
              if (enemy.hp <= 0) {
                enemy.deathTimer = 180;
                handleEnemyDefeat(enemy);
              }
            }
          }

          if (enemy.frostDamageTicks && enemy.frostDamageTicks > 0) {
            enemy.frostDamageTicks -= 1;
            if (enemy.frostDamageTicks % 60 === 0) {
              const bDmg = enemy.frostDamagePerTick || 20;
              enemy.hp = Math.max(0, enemy.hp - bDmg);
              activeCastEffectsRef.current.push({
                id: "frost_dot_txt_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y - 12,
                color: "#38bdf8",
                radius: 0,
                maxRadius: 0,
                life: 30,
                maxLife: 30,
                type: "text",
                text: `-${bDmg}`,
              });
              if (enemy.hp <= 0) {
                enemy.deathTimer = 180;
                handleEnemyDefeat(enemy);
              }
            }
          }

          if (enemy.liftTicks && enemy.liftTicks > 0) {
            enemy.liftTicks -= 1;
            // Lift damage: 30/sec
            if (enemy.liftTicks % 60 === 0) {
              const bDmg = 30;
              enemy.hp = Math.max(0, enemy.hp - bDmg);
              activeCastEffectsRef.current.push({
                id: "lift_dot_txt_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y - 12,
                color: "#94a3b8",
                radius: 0,
                maxRadius: 0,
                life: 30,
                maxLife: 30,
                type: "text",
                text: `-${bDmg}`,
              });
              if (enemy.hp <= 0) {
                enemy.deathTimer = 180;
                handleEnemyDefeat(enemy);
              }
            }
            if (enemy.liftTicks === 1) {
              const slamDmg = 60;
              enemy.hp = Math.max(0, enemy.hp - slamDmg);
              activeCastEffectsRef.current.push({
                id: "slam_dust_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y,
                color: "#cbd5e1",
                radius: 3,
                maxRadius: 20,
                life: 18,
                maxLife: 18,
                type: "aoe",
              });
              activeCastEffectsRef.current.push({
                id: "slam_txt_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y - 14,
                color: "#f1f5f9",
                radius: 0,
                maxRadius: 0,
                life: 35,
                maxLife: 35,
                type: "text",
                text: `-${slamDmg} SLAM!`,
              });
              if (enemy.hp <= 0) {
                enemy.deathTimer = 180;
                handleEnemyDefeat(enemy);
              }
            }
          }

          if (enemy.poisonTicks && enemy.poisonTicks > 0) {
            enemy.poisonTicks -= 1;
            if (enemy.poisonTicks % 60 === 0) {
              const pDmg = enemy.poisonDamagePerTick || 1;
              enemy.hp = Math.max(0, enemy.hp - pDmg);
              activeCastEffectsRef.current.push({
                id: "poison_dot_txt_" + Date.now() + "_" + Math.random(),
                x: enemy.x,
                y: enemy.y - 12,
                color: "#48bb78",
                radius: 0,
                maxRadius: 0,
                life: 30,
                maxLife: 30,
                type: "text",
                text: `-${pDmg}`,
              });
              // Spawn green poison spark
              activeCastEffectsRef.current.push({
                id: "poison_spark_" + Date.now() + "_" + Math.random(),
                x: enemy.x + (Math.random() - 0.5) * 12,
                y: enemy.y - 8 + (Math.random() - 0.5) * 12,
                color: "#48bb78",
                radius: 1,
                maxRadius: 4,
                life: 15,
                maxLife: 15,
                type: "projectile",
              });
              if (enemy.hp <= 0) {
                enemy.deathTimer = 180;
                handleEnemyDefeat(enemy);
              }
            }
          }

          if (enemy.freezeTicks && enemy.freezeTicks > 0) {
            enemy.freezeTicks -= 1;
          }

          if (enemy.blindTicks && enemy.blindTicks > 0) {
            enemy.blindTicks -= 1;
          }

          // Increment anim frame timer
          enemy.animTimer += 1;
          if (enemy.animTimer % 12 === 0) {
            enemy.animFrame = (enemy.animFrame + 1) % 2;
          }

          const isFrozen = !!(enemy.freezeTicks && enemy.freezeTicks > 0);
          const isBlinded = !!(enemy.blindTicks && enemy.blindTicks > 0);
          const isConfused = !!(enemy.confuseTicks && enemy.confuseTicks > 0);

          // Movement toward player if not stunned or frozen
          if (enemy.stunTicks === 0 && !isFrozen) {
            const pX = playerPosRef.current.x;
            const pY = playerPosRef.current.y;
            let targetMoveX = pX;
            let targetMoveY = pY;

            if (isConfused) {
              // Chaotic wandering for glitched/confused enemies!
              targetMoveX = enemy.x + Math.sin(tickRef.current * 0.18 + enemy.id.charCodeAt(0)) * 120;
              targetMoveY = enemy.y + Math.cos(tickRef.current * 0.18 + enemy.id.charCodeAt(0)) * 120;
            } else if (isBlinded) {
              // Wander randomly!
              targetMoveX = enemy.x + Math.sin(tickRef.current * 0.05 + enemy.id.charCodeAt(0)) * 50;
              targetMoveY = enemy.y + Math.cos(tickRef.current * 0.05 + enemy.id.charCodeAt(0)) * 50;
            }

            const distToTarget = Math.hypot(targetMoveX - enemy.x, targetMoveY - enemy.y);
            const distToPlayer = Math.hypot(pX - enemy.x, pY - enemy.y);

            // Aggro range is 160 pixels (wander doesn't require player aggro if blinded/confused)
            if (distToTarget > 15 && (distToPlayer < 160 || isBlinded || isConfused)) {
              const dx = (targetMoveX - enemy.x) / distToTarget;
              const dy = (targetMoveY - enemy.y) / distToTarget;

              // Apply slowed down by active charge if nearby
              let activeSpeed = enemy.speed;
              activeUltimatesRef.current.forEach((ult) => {
                if (ult.phase === "charging") {
                  const distToSpell = Math.hypot(enemy.x - ult.targetX, enemy.y - ult.targetY);
                  if (distToSpell <= ult.maxRadius) {
                    if (ult.powerId === "gravity") {
                      activeSpeed *= 0.4; // 60% slow!
                    } else if (ult.powerId === "snow") {
                      activeSpeed *= 0.4; // 60% slow!
                    } else if (ult.powerId === "tornado") {
                      activeSpeed *= 0.5; // 50% slow!
                    } else {
                      activeSpeed *= 0.3; // standard 70% slow
                    }
                  }
                }
              });

              const nx = enemy.x + dx * activeSpeed;
              const ny = enemy.y + dy * activeSpeed;

              // Collision check slide-along
              if (!checkCollision(nx, enemy.y, mapRef.current)) {
                enemy.x = nx;
              }
              if (!checkCollision(enemy.x, ny, mapRef.current)) {
                enemy.y = ny;
              }
            }

            // Deal contact damage to the player if inside 18px and attack is off cooldown (frozen/blinded/confused/stunned enemies don't strike)
            if (distToPlayer < 20 && enemy.attackDelayTicks === 0 && invincibilityTicksRef.current === 0 && !isBlinded && !isConfused) {
              hpRef.current = Math.max(0, hpRef.current - 1);
              invincibilityTicksRef.current = 60; // 1s invincibility
              damageFlashRef.current = 12;
              setHp(hpRef.current);
              enemy.attackDelayTicks = 120; // reset melee strike cooldown to 2 seconds

              setDialogue(`💥 Ouch! Hit by ${formatEnemyName(enemy.type)}'s hostile strike! (-1 Heart)`);

              if (hpRef.current <= 0) {
                handlePlayerDeath();
              }
            }
          }
        });

      // 5. Rainforest Thunderstorm Mechanics
      if (mapRef.current === "rainforest") {
        if (stormCloudRef.current === null) {
          nextStormTicksRef.current -= 1;
          if (nextStormTicksRef.current <= 0) {
            // Spawn a static tracking storm cloud above the player
            stormCloudRef.current = {
              x: playerPosRef.current.x,
              y: playerPosRef.current.y - 14,
              chargeProgress: 180, // 3 seconds charge before strike
            };
            setDialogue("⛈️ A static storm cloud is gathering directly above you! Evade the red lightning warning zone!");
          }
        } else {
          const cloud = stormCloudRef.current;
          const pX = playerPosRef.current.x;
          const pY = playerPosRef.current.y;

          // Slowly drifts/follows the player coordinates
          cloud.x += (pX - cloud.x) * 0.024;
          cloud.y += (pY - 24 - cloud.y) * 0.024;

          cloud.chargeProgress -= 1;
          if (cloud.chargeProgress <= 0) {
            // Thunderstrike blast triggers!
            damageFlashRef.current = 15; // flashes screen

            const realDist = Math.hypot(pX - cloud.x, pY - (cloud.y + 24));

            // Add lighting visual burst effect
            activeCastEffectsRef.current.push({
              id: "storm_strike_" + Date.now(),
              x: cloud.x,
              y: cloud.y,
              color: "#faf089",
              radius: 12,
              maxRadius: 40,
              life: 25,
              maxLife: 25,
              type: "lightning",
              targetX: cloud.x,
              targetY: pY,
            });

            // Check if player stood inside warning circle range (32px radius)
            if (realDist <= 32 && invincibilityTicksRef.current === 0) {
              hpRef.current = Math.max(0, hpRef.current - 1);
              invincibilityTicksRef.current = 60;
              setHp(hpRef.current);
              setDialogue("⚡ BOOM! You were electrocuted by a thunderstorm lightning strike! Lost 1 Heart.");

              if (hpRef.current <= 0) {
                handlePlayerDeath();
              }
            } else {
              setDialogue("⚡ CRACK! You successfully dodged the lightning bolt!");
            }

            stormCloudRef.current = null;
            nextStormTicksRef.current = 400 + Math.random() * 250; // next storm in 6.6 - 10.8 seconds
          }
        }
      }

      // 5.b Snow Map 4 Falling Snowball hazard
      if (mapRef.current === "snow") {
        if (snowballRef.current === null) {
          snowballTicksRef.current -= 1;
          if (snowballTicksRef.current <= 0) {
            // Spawn snowball aimed at player's position
            const spawnX = Math.max(40, Math.min(600, playerPosRef.current.x + (Math.random() - 0.5) * 80));
            snowballRef.current = {
              x: spawnX,
              y: playerPosRef.current.y,
              timer: 120, // 2 seconds delay
              radius: 20,
            };
            setDialogue("❄️ Watch out! A giant snowball warning zone has appeared under you! SPRINT (Hold Shift) to escape!");
          }
        } else {
          const ball = snowballRef.current;
          ball.timer -= 1;
          if (ball.timer <= 0) {
            // Explode snowball!
            const hitDist = Math.hypot(playerPosRef.current.x - ball.x, playerPosRef.current.y - ball.y);
            
            // Add explosion casting effect
            activeCastEffectsRef.current.push({
              id: "snowball_" + Date.now(),
              x: ball.x,
              y: ball.y,
              color: "#e2e8f0",
              radius: 10,
              maxRadius: 40,
              life: 20,
              maxLife: 20,
              type: "aoe",
            });

            if (hitDist <= 40 && invincibilityTicksRef.current === 0) {
              hpRef.current = Math.max(0, hpRef.current - 1);
              invincibilityTicksRef.current = 60;
              setHp(hpRef.current);
              setDialogue("❄️ CRASH! You got hit by a falling giant snowball! Lost 1 Heart.");

              if (hpRef.current <= 0) {
                handlePlayerDeath();
              }
            } else {
              setDialogue("❄️ Splat! The giant snowball shattered on the ground.");
            }

            snowballRef.current = null;
            snowballTicksRef.current = 300; // spawn every 5 seconds
          }
        }
      }

      // 5.c Boss Turus combat loops (Map 5 - Village)
      if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
        // Slow walk towards the player coordinates
        const bX = bossXRef.current;
        const bY = bossYRef.current;
        const pX = playerPosRef.current.x;
        const pY = playerPosRef.current.y;
        const distToPlayer = Math.hypot(pX - bX, pY - bY);

        // Slow walk towards player (0.35 pixels/tick speed)
        if (distToPlayer > 30) {
          const dx = (pX - bX) / distToPlayer;
          const dy = (pY - bY) / distToPlayer;
          bossXRef.current += dx * 0.35;
          bossYRef.current += dy * 0.35;
          bossStateRef.current = "walk";
        } else {
          bossStateRef.current = "idle";
        }

        // Deal giant contact melee damage if too close (2.0 heart damage if no invincibility)
        if (distToPlayer < 24 && invincibilityTicksRef.current === 0) {
          hpRef.current = Math.max(0, hpRef.current - 2);
          invincibilityTicksRef.current = 60;
          setHp(hpRef.current);
          setDialogue("💥 CRUSHED! Giant boss Turus trampled you! Lost 2 Hearts!");
          if (hpRef.current <= 0) {
            handlePlayerDeath();
          }
        }

        // Handle boss attacking cycles
        bossNextAttackTicksRef.current -= 1;
        if (bossNextAttackTicksRef.current <= 0) {
          const attackType = bossAttackCycleRef.current;
          // Progress to next attack in cycle (1st, 2nd, 3rd)
          bossAttackCycleRef.current = (attackType + 1) % 3;

          if (attackType === 0) {
            // 1st attack: Shoots laser with 4-sec (240 ticks) delay
            bossStateRef.current = "laser";
            bossNextAttackTicksRef.current = 240;
            laserProgressRef.current = 60; // 1s charge
            laserTargetRef.current = { x: pX, y: pY };
            setDialogue("👾 Turus is charging his Laser attack! Charge warning zone appeared!");
          } else if (attackType === 1) {
            // 2nd attack: Summons 3 savanna thunderstorms
            bossStateRef.current = "storm";
            bossNextAttackTicksRef.current = 240;
            bossStormCloudsRef.current = [
              { x: pX, y: pY, chargeProgress: 120 },
              { x: pX + 48, y: pY - 24, chargeProgress: 140 },
              { x: pX - 48, y: pY + 24, chargeProgress: 160 },
            ];
            setDialogue("⛈️ Turus summoned 3 dark storm clouds centered around you! RUN!");
          } else if (attackType === 2) {
            // 3rd attack: Throws giant asteroid with 1-sec delay.
            // Asteroid targets player's position OR if player entered house, it explodes the house!
            bossStateRef.current = "asteroid";
            bossNextAttackTicksRef.current = 180;
            asteroidActiveRef.current = true;
            asteroidTimerRef.current = 60; // 1s delay
            asteroidXRef.current = bX;
            asteroidYRef.current = bY - 32;
            
            // Check if player is currently inside the village house (currentMap === "house")
            if (mapRef.current === "house") {
              // Target the entrance door of the house (which will explode and destroy it!)
              asteroidTargetXRef.current = lastVillagePosRef.current.x;
              asteroidTargetYRef.current = lastVillagePosRef.current.y - 16;
              setDialogue("☄️ TURUS launched a giant asteroid targeting the village house you entered!");
            } else {
              // Direct follow to players! Taking 2 hearts damage!
              asteroidTargetXRef.current = pX;
              asteroidTargetYRef.current = pY;
              setDialogue("☄️ WARNING: TURUS threw a giant asteroid directly at you! Run or hide in a house!");
            }
          }
        }

        // Process active charging Laser strike
        if (laserProgressRef.current > 0) {
          laserProgressRef.current -= 1;
          if (laserProgressRef.current === 0) {
            // Fire laser beam!
            activeCastEffectsRef.current.push({
              id: "laser_beam_" + Date.now(),
              x: bossXRef.current,
              y: bossYRef.current - 16,
              color: "#a855f7",
              radius: 12,
              maxRadius: 12,
              life: 30,
              maxLife: 30,
              type: "beam",
              targetX: laserTargetRef.current.x,
              targetY: laserTargetRef.current.y,
            });

            // Check collision with laser line segment
            if (mapRef.current === "village" && invincibilityTicksRef.current === 0) {
              const dist = distToLineSegment(playerPosRef.current.x, playerPosRef.current.y, bossXRef.current, bossYRef.current - 16, laserTargetRef.current.x, laserTargetRef.current.y);
              if (dist <= 18) {
                hpRef.current = Math.max(0, hpRef.current - 1); // 1 heart damage
                invincibilityTicksRef.current = 60;
                setHp(hpRef.current);
                setDialogue("👾 Lasered! You were sliced by Turus's high-voltage energy beam! Lost 1 Heart.");
                if (hpRef.current <= 0) {
                  handlePlayerDeath();
                }
              }
            }
          }
        }

        // Process active charging Storm clouds
        bossStormCloudsRef.current = bossStormCloudsRef.current.map((cloud) => {
          cloud.chargeProgress -= 1;
          if (cloud.chargeProgress <= 0) {
            // Crack thunder lightning strike!
            activeCastEffectsRef.current.push({
              id: "boss_lightning_" + Date.now() + "_" + Math.random(),
              x: cloud.x,
              y: cloud.y - 24,
              color: "#d946ef",
              radius: 8,
              maxRadius: 36,
              life: 20,
              maxLife: 20,
              type: "lightning",
              targetX: cloud.x,
              targetY: cloud.y,
            });

            // Check damage
            if (mapRef.current === "village" && invincibilityTicksRef.current === 0) {
              const strikeDist = Math.hypot(playerPosRef.current.x - cloud.x, playerPosRef.current.y - cloud.y);
              if (strikeDist <= 32) {
                hpRef.current = Math.max(0, hpRef.current - 1);
                invincibilityTicksRef.current = 60;
                setHp(hpRef.current);
                setDialogue("⚡ ZAP! Struck by one of Turus's pink lightning bolts! Lost 1 Heart.");
                if (hpRef.current <= 0) {
                  handlePlayerDeath();
                }
              }
            }
          }
          return cloud;
        }).filter((cloud) => cloud.chargeProgress > 0);

        // Process flying Asteroid projectile
        if (asteroidActiveRef.current) {
          asteroidTimerRef.current -= 1;
          
          // Animate flying
          const ratio = Math.max(0, asteroidTimerRef.current / 60);
          asteroidXRef.current = asteroidTargetXRef.current * (1 - ratio) + bossXRef.current * ratio;
          asteroidYRef.current = asteroidTargetYRef.current * (1 - ratio) + (bossYRef.current - 32) * ratio;

          if (asteroidTimerRef.current <= 0) {
            // Asteroid explodes!
            asteroidActiveRef.current = false;

            // Trigger explosion effects
            activeCastEffectsRef.current.push({
              id: "asteroid_impact_" + Date.now(),
              x: asteroidTargetXRef.current,
              y: asteroidTargetYRef.current,
              color: "#ea580c",
              radius: 12,
              maxRadius: 65,
              life: 30,
              maxLife: 30,
              type: "aoe",
            });

            // Check if impact hits a village house door! (And destroy it!)
            let hitDoor = false;
            // House doors locations on village grid
            const doors = [
              { r: 15, c: 10 },
              { r: 15, c: 19 },
              { r: 4, c: 4 },
            ];
            for (const d of doors) {
              const doorX = d.c * TILE_SIZE + 8;
              const doorY = d.r * TILE_SIZE + 8;
              const distToDoor = Math.hypot(asteroidTargetXRef.current - doorX, asteroidTargetYRef.current - doorY);
              if (distToDoor <= 40) {
                // Destroy door tile! Turn value 9 into normal ground grass value 0!
                VILLAGE_GRID[d.r][d.c] = 0;
                hitDoor = true;
              }
            }

            if (hitDoor) {
              setDialogue("💥 CRASH! The giant asteroid obliterated the village house entrance! You took no damage inside, but the path is destroyed!");
            } else {
              // direct hit calculation on player
              if (mapRef.current === "village" && invincibilityTicksRef.current === 0) {
                const distToPlayer = Math.hypot(playerPosRef.current.x - asteroidTargetXRef.current, playerPosRef.current.y - asteroidTargetYRef.current);
                if (distToPlayer <= 50) {
                  hpRef.current = Math.max(0, hpRef.current - 2); // 2 hearts damage (4 half-hearts or 2 full hearts)
                  invincibilityTicksRef.current = 60;
                  setHp(hpRef.current);
                  setDialogue("☄️ DIRECT HIT! Struck by Turus's catastrophic Asteroid blast! Lost 2 Hearts!");
                  if (hpRef.current <= 0) {
                    handlePlayerDeath();
                  }
                } else {
                  setDialogue("☄️ Rumble! You successfully evaded the asteroid's shockwave zone!");
                }
              }
            }
          }
        }
      }

      // Process Player-cast Pink Storm Tracking cloud
      if (playerStormCloudRef.current) {
        const cloud = playerStormCloudRef.current;
        cloud.chargeProgress -= 1;
        
        // Find nearest active target to lock onto
        let bestTarget = { x: mouseXRef.current, y: mouseYRef.current };
        if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
          bestTarget = { x: bossXRef.current, y: bossYRef.current };
        } else {
          let minDist = 9999;
          enemiesRef.current.forEach((enemy) => {
            if (enemy.hp > 0 && enemy.deathTimer === 0) {
              const d = Math.hypot(enemy.x - cloud.x, enemy.y - cloud.y);
              if (d < minDist) {
                minDist = d;
                bestTarget = { x: enemy.x, y: enemy.y };
              }
            }
          });
        }

        // Drift towards target
        cloud.x += (bestTarget.x - cloud.x) * 0.04;
        cloud.y += (bestTarget.y - 20 - cloud.y) * 0.04;

        if (cloud.chargeProgress <= 0) {
          // Fire pink thunderbolt!
          activeCastEffectsRef.current.push({
            id: "player_lightning_" + Date.now(),
            x: cloud.x,
            y: cloud.y - 24,
            color: "#d946ef",
            radius: 8,
            maxRadius: 40,
            life: 20,
            maxLife: 20,
            type: "lightning",
            targetX: cloud.x,
            targetY: cloud.y,
          });

          // Damage enemies
          enemiesRef.current.forEach((enemy) => {
            if (enemy.hp > 0 && enemy.deathTimer === 0) {
              const dist = Math.hypot(enemy.x - cloud.x, enemy.y - cloud.y);
              if (dist <= 36) {
                enemy.hp = Math.max(0, enemy.hp - 6);
                enemy.stunTicks = 45;
                if (enemy.hp <= 0) {
                  enemy.deathTimer = 180;
                  handleEnemyDefeat(enemy);
                }
              }
            }
          });

          // Damage Boss Turus
          if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
            const distToBoss = Math.hypot(bossXRef.current - cloud.x, bossYRef.current - cloud.y);
            if (distToBoss <= 40) {
              bossHpRef.current = Math.max(0, bossHpRef.current - 6);
              setBossHpState(bossHpRef.current);
              setDialogue(`⛈️ Demonic Storm lightning struck Turus! (${bossHpRef.current}/${bossMaxHpRef.current} HP)`);
              if (bossHpRef.current <= 0) {
                handleTurusDefeated();
              }
            }
          }

          playerStormCloudRef.current = null; // consume cloud
        }
      }

      // Decrement boss power cooldowns
      if (bossPowerCooldownRef.current > 0) {
        bossPowerCooldownRef.current -= 1;
        if (tickRef.current % 15 === 0) {
          setBossPowerCooldownState(bossPowerCooldownRef.current);
        }
      }

      // Check nearby interactable signs & chests
      if (tickRef.current % 30 === 0 && attackTicksRef.current === 0) {
        const nearbyTiles = [
          { r: pRow - 1, c: pCol },
          { r: pRow + 1, c: pCol },
          { r: pRow, c: pCol - 1 },
          { r: pRow, c: pCol + 1 },
        ];
        let nearThing = false;
        for (const t of nearbyTiles) {
          if (t.r >= 0 && t.r < activeRows && t.c >= 0 && t.c < activeCols) {
            const tile = activeGrid[t.r][t.c];
            if (tile === 6) {
              nearThing = true;
              setDialogue(
                mapRef.current === "meadows"
                  ? "Ooh, a treasure chest! Try punching it?"
                  : mapRef.current === "savanna"
                  ? "An ancient golden chest. Sealed with tornadic energy. Defeat desert monsters!"
                  : "A moss-covered rainforest lockbox. Dusty but empty."
              );
            } else if (tile === 7) {
              nearThing = true;
              setDialogue(
                mapRef.current === "meadows"
                  ? "Meadows Sign: 'Stand on the purple magic portal to travel to the Savanna!'"
                  : mapRef.current === "savanna"
                  ? "Savanna Sign: 'Defeat 2 monsters here to unlock the ancient chest. Orange clay portal returns to Meadows.'"
                  : "Rainforest Sign: 'Rainforest Sanctuary. Deep canopy shields secret paths. Dark portal returns to Savanna.'"
              );
            }
          }
        }
      }

      // Push state updates to React
      if (tickRef.current % 3 === 0) {
        setPlayerX(Math.round(playerPosRef.current.x));
        setPlayerY(Math.round(playerPosRef.current.y));
        setDirection(directionRef.current);
        setAction(actionRef.current);
        setFrameIndex(frameIndexRef.current);
      }

      // 4. Render Game World Canvas
      if (tickRef.current % 10 === 0) {
        waterCycle = (waterCycle + 1) % 60;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      if (screenShakeTicksRef.current > 0) {
        screenShakeTicksRef.current -= 1;
        const dx = (Math.random() - 0.5) * screenShakeIntensityRef.current;
        const dy = (Math.random() - 0.5) * screenShakeIntensityRef.current;
        ctx.translate(dx, dy);
      }

      // Select theme palette based on current map
      const isSavanna = currentMapName === "savanna";
      const isRainforest = currentMapName === "rainforest";

      const groundColor = isSavanna ? "#dd6b20" : isRainforest ? "#064e3b" : "#48bb78"; // clay vs moss vs meadows grass
      const pathColor = isSavanna ? "#c05621" : isRainforest ? "#111827" : "#ecc94b"; // red clay vs dark forest mud vs gold path
      const waterColor = isSavanna ? "#2c7a7b" : isRainforest ? "#0369a1" : "#3182ce"; // teal oasis vs deep blue lagoon vs pond water
      const waterWaveColor = isSavanna ? "#319795" : isRainforest ? "#0284c7" : "#4299e1";
      const wallColor = isSavanna ? "#742a2a" : isRainforest ? "#0f172a" : "#4a5568"; // terracotta brick vs black volcanic stone vs grey rock
      const wallAccent = isSavanna ? "#9b2c2c" : isRainforest ? "#1e293b" : "#718096";

      // Draw map grid tiles
      for (let r = 0; r < activeRows; r++) {
        for (let c = 0; c < activeCols; c++) {
          const tile = activeGrid[r][c];
          const tx = c * TILE_SIZE;
          const ty = r * TILE_SIZE;

          if (tile === 0) {
            // Grass / Ground sand
            ctx.fillStyle = groundColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            if (currentMapName === "meadows") {
              ctx.fillStyle = "#38a169";
              ctx.fillRect(tx + 4, ty + 8, 2, 2);
              ctx.fillRect(tx + 18, ty + 24, 2, 2);
              if ((r + c) % 7 === 0) {
                ctx.fillStyle = "#fc8181";
                ctx.fillRect(tx + 24, ty + 12, 3, 3);
              }
            } else if (isSavanna) {
              ctx.fillStyle = "#9c4221"; // sand grain highlights
              ctx.fillRect(tx + 6, ty + 12, 2, 1);
              ctx.fillRect(tx + 20, ty + 20, 1, 2);
            } else {
              // Rainforest moss clusters
              ctx.fillStyle = "#047857";
              ctx.fillRect(tx + 8, ty + 6, 4, 2);
              ctx.fillRect(tx + 16, ty + 20, 2, 4);
              if ((r + c) % 5 === 0) {
                ctx.fillStyle = "#10b981"; // wild orchids
                ctx.fillRect(tx + 22, ty + 14, 3, 3);
              }
            }
          } else if (tile === 1) {
            // Path
            ctx.fillStyle = pathColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = isSavanna ? "#742a2a" : isRainforest ? "#1e293b" : "#d69e2e";
            ctx.fillRect(tx + 12, ty + 15, 2, 1);
            ctx.fillRect(tx + 26, ty + 6, 1, 2);
          } else if (tile === 2) {
            // Water
            ctx.fillStyle = waterColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = waterWaveColor;
            const waveShift = Math.floor(waterCycle / 15) * 2;
            ctx.fillRect(tx + 4 + waveShift, ty + 12, 8, 2);
            ctx.fillRect(tx + 16 - waveShift, ty + 24, 6, 2);
          } else if (tile === 3) {
            // Rocky Wall
            ctx.fillStyle = wallColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = wallAccent;
            ctx.fillRect(tx + 2, ty + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          } else if (tile === 4) {
            // Tree
            ctx.fillStyle = groundColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            if (currentMapName === "meadows") {
              // Standard Pine/Meadow Tree
              ctx.fillStyle = "#744210";
              ctx.fillRect(tx + 12, ty + 16, 8, 16);
              ctx.fillStyle = "#22543d";
              ctx.beginPath();
              ctx.arc(tx + 16, ty + 12, 12, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#2f855a";
              ctx.beginPath();
              ctx.arc(tx + 13, ty + 9, 8, 0, Math.PI * 2);
              ctx.fill();
            } else if (isSavanna) {
              // Dry Savanna Acacia Tree
              ctx.fillStyle = "#5c2d10";
              ctx.fillRect(tx + 13, ty + 14, 6, 18);
              ctx.fillRect(tx + 6, ty + 12, 20, 3);
              ctx.fillStyle = "#b7791f"; // dry golden leaves
              ctx.beginPath();
              ctx.ellipse(tx + 16, ty + 9, 14, 7, 0, 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Giant Rainforest Canopy Tree with hanging vines
              ctx.fillStyle = "#451a03"; // trunk
              ctx.fillRect(tx + 12, ty + 12, 8, 20);
              ctx.fillStyle = "#065f46"; // deep jungle leaves
              ctx.beginPath();
              ctx.arc(tx + 16, ty + 10, 15, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = "#10b981"; // bright leaves
              ctx.beginPath();
              ctx.arc(tx + 11, ty + 6, 9, 0, Math.PI * 2);
              ctx.fill();
              // Vine drawing
              ctx.strokeStyle = "#047857";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(tx + 8, ty + 10);
              ctx.quadraticCurveTo(tx + 10, ty + 20, tx + 14, ty + 24);
              ctx.stroke();
            }
          } else if (tile === 5) {
            // Fence
            ctx.fillStyle = groundColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = isSavanna ? "#5c2d10" : isRainforest ? "#0f172a" : "#975a16";
            ctx.fillRect(tx, ty + 10, TILE_SIZE, 3);
            ctx.fillRect(tx, ty + 22, TILE_SIZE, 3);
            ctx.fillRect(tx + 4, ty + 4, 4, 24);
            ctx.fillRect(tx + 24, ty + 4, 4, 24);
          } else if (tile === 6) {
            // Chest
            ctx.fillStyle = groundColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = isSavanna ? "#ecc94b" : isRainforest ? "#059669" : "#b7791f";
            ctx.fillRect(tx + 6, ty + 10, 20, 16);
            ctx.fillStyle = isSavanna ? "#b75c1f" : isRainforest ? "#10b981" : "#ecc94b";
            ctx.fillRect(tx + 6, ty + 16, 20, 2);
            ctx.fillStyle = "#2d3748";
            ctx.fillRect(tx + 14, ty + 15, 4, 4);
          } else if (tile === 7) {
            // Sign
            ctx.fillStyle = groundColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = isRainforest ? "#1e293b" : "#5c2d10";
            ctx.fillRect(tx + 14, ty + 18, 4, 14);
            ctx.fillStyle = isRainforest ? "#475569" : "#b7791f";
            ctx.fillRect(tx + 4, ty + 6, 24, 12);
          } else if (tile === 8) {
            // Portal Vortex!
            ctx.fillStyle = groundColor;
            ctx.fillRect(tx, ty, TILE_SIZE, TILE_SIZE);

            // Rotating vortex spirals
            const spin = tickRef.current * 0.08;
            ctx.save();
            ctx.translate(tx + 16, ty + 16);
            ctx.rotate(spin);

            if (currentMapName === "meadows") {
              // Purple magic meadows portal
              ctx.fillStyle = "rgba(68, 51, 122, 0.75)";
              ctx.beginPath();
              ctx.arc(0, 0, 13, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "rgba(107, 70, 193, 0.9)";
              ctx.fillRect(-8, -2, 16, 4);
              ctx.fillRect(-2, -8, 4, 16);

              ctx.fillStyle = "#ffffff";
              ctx.fillRect(-2, -2, 4, 4);
            } else if (isSavanna) {
              // Orange sand storm savanna portal
              ctx.fillStyle = "rgba(156, 66, 33, 0.75)";
              ctx.beginPath();
              ctx.arc(0, 0, 13, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "rgba(221, 107, 32, 0.9)";
              ctx.fillRect(-8, -2, 16, 4);
              ctx.fillRect(-2, -8, 4, 16);

              ctx.fillStyle = "#faf089";
              ctx.fillRect(-2, -2, 4, 4);
            } else {
              // Emerald jungle vortex portal
              ctx.fillStyle = "rgba(6, 78, 59, 0.75)";
              ctx.beginPath();
              ctx.arc(0, 0, 13, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = "rgba(16, 185, 129, 0.9)";
              ctx.fillRect(-8, -2, 16, 4);
              ctx.fillRect(-2, -8, 4, 16);

              ctx.fillStyle = "#34d399";
              ctx.fillRect(-2, -2, 4, 4);
            }
            ctx.restore();
          }
        }
      }

      // Render sand tornadoes when in Savanna Lands
      if (isSavanna) {
        tornadoesRef.current.forEach((tor, idx) => {
          const spinOffset = (tickRef.current * 0.2 + idx * 5) % (Math.PI * 2);

          ctx.save();
          // Draw multiple sand ovals building the cone funnel
          for (let h = 0; h < 32; h += 4) {
            const width = 6 + h * 0.45 + Math.sin(tickRef.current * 0.15 + h * 0.5) * 2;
            const yOffset = tor.y - 16 + h;

            // Draw translucent spinning dust
            ctx.fillStyle = `rgba(221, 107, 32, ${0.15 + h / 70})`;
            ctx.beginPath();
            ctx.ellipse(tor.x, yOffset, width, width * 0.38, 0, 0, Math.PI * 2);
            ctx.fill();

            // Orbiting dark sandstone debris particles
            const angle = spinOffset + h * 0.35;
            const debX = tor.x + Math.cos(angle) * width;
            const debY = yOffset + Math.sin(angle) * width * 0.38;
            ctx.fillStyle = "#742a2a";
            ctx.fillRect(debX - 1.5, debY - 1.5, 3, 3);
          }

          // Center vortex cord line
          ctx.strokeStyle = "rgba(254, 215, 170, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(tor.x, tor.y - 16);
          for (let h = 0; h < 32; h += 4) {
            const wx = tor.x + Math.sin(tickRef.current * 0.15 + h * 0.5) * 2;
            ctx.lineTo(wx, tor.y - 16 + h);
          }
          ctx.stroke();

          // Tornado shadow
          ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
          ctx.beginPath();
          ctx.ellipse(tor.x, tor.y + 14, 9, 3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Draw falling raindrops in Rainforest
      if (isRainforest) {
        ctx.strokeStyle = "rgba(14, 165, 233, 0.45)";
        ctx.lineWidth = 1;
        const rainTick = tickRef.current * 2.8;
        for (let i = 0; i < 40; i++) {
          const rx = (i * 19 + rainTick) % canvas.width;
          const ry = (i * 23 + rainTick * 2) % canvas.height;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3, ry + 12);
          ctx.stroke();
        }
      }

      // Render Active Hostile Enemies
      enemiesRef.current.forEach((enemy) => {
        if (enemy.hp <= 0) return;

        const isStunned = enemy.stunTicks > 0;
        const liftBob = (enemy.liftTicks && enemy.liftTicks > 0) ? -Math.sin((enemy.liftTicks / 180) * Math.PI) * 20 : 0;
        const jumpBob = (enemy.animFrame === 1 ? -3 : 0) + liftBob;

        ctx.save();
        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.beginPath();
        ctx.ellipse(enemy.x, enemy.y + 11, 8, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

          // Render body depending on enemy type
          if (enemy.type === "sand_scamp") {
            ctx.fillStyle = "#dd6b20";
            ctx.fillRect(enemy.x - 6, enemy.y - 10 + jumpBob, 12, 16);
            ctx.fillStyle = isStunned ? "#ffffff" : "#ecc94b"; // glowing yellow eyes
            ctx.fillRect(enemy.x - 4, enemy.y - 6 + jumpBob, 2, 2);
            ctx.fillRect(enemy.x + 2, enemy.y - 6 + jumpBob, 2, 2);
            // Horns
            ctx.fillStyle = "#742a2a";
            ctx.fillRect(enemy.x - 6, enemy.y - 13 + jumpBob, 2, 3);
            ctx.fillRect(enemy.x + 4, enemy.y - 13 + jumpBob, 2, 3);
          } else if (enemy.type === "desert_golem") {
            ctx.fillStyle = "#742a2a";
            ctx.fillRect(enemy.x - 10, enemy.y - 14, 20, 24);
            ctx.fillStyle = "#b7791f"; // sandstone core
            ctx.fillRect(enemy.x - 5, enemy.y - 5, 10, 4);
            ctx.fillStyle = isStunned ? "#ffffff" : "#ef4444"; // red eyes
            ctx.fillRect(enemy.x - 6, enemy.y - 10, 12, 2);
          } else if (enemy.type === "forest_spider") {
            ctx.fillStyle = "#311042"; // purple spider
            ctx.beginPath();
            ctx.arc(enemy.x, enemy.y - 2 + jumpBob, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = isStunned ? "#ffffff" : "#10b981"; // neon green eyes
            ctx.fillRect(enemy.x - 4, enemy.y - 4 + jumpBob, 2, 2);
            ctx.fillRect(enemy.x + 2, enemy.y - 4 + jumpBob, 2, 2);
            // Spider legs
            ctx.strokeStyle = "#1e1b4b";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(enemy.x - 5, enemy.y + jumpBob);
            ctx.lineTo(enemy.x - 12, enemy.y + (enemy.animFrame === 1 ? 4 : -2));
            ctx.moveTo(enemy.x + 5, enemy.y + jumpBob);
            ctx.lineTo(enemy.x + 12, enemy.y + (enemy.animFrame === 1 ? -2 : 4));
            ctx.stroke();
          } else if (enemy.type === "jungle_panther") {
            ctx.fillStyle = "#064e3b"; // sleek green jaguar
            ctx.fillRect(enemy.x - 8, enemy.y - 6 + jumpBob, 16, 14);
            ctx.fillStyle = "#047857"; // head
            ctx.fillRect(enemy.x - 11, enemy.y - 12 + jumpBob, 8, 8);
            ctx.fillStyle = isStunned ? "#ffffff" : "#fde047"; // gold feline eyes
            ctx.fillRect(enemy.x - 10, enemy.y - 9 + jumpBob, 2, 2);
            // Tail
            ctx.strokeStyle = "#064e3b";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(enemy.x + 8, enemy.y + jumpBob);
            ctx.quadraticCurveTo(enemy.x + 14, enemy.y - 4, enemy.x + 10, enemy.y - 10);
            ctx.stroke();
          } else if (enemy.type === "damage_dummy") {
            // Draw straw punch-dummy!
            ctx.fillStyle = "#d97706"; // golden wood/straw body
            ctx.fillRect(enemy.x - 7, enemy.y - 12 + jumpBob, 14, 20);
            ctx.fillStyle = "#78350f"; // base stand
            ctx.fillRect(enemy.x - 10, enemy.y + 8, 20, 4);
            ctx.fillRect(enemy.x - 2, enemy.y + 4, 4, 4);
            // Straw head banding
            ctx.strokeStyle = "#ef4444";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(enemy.x - 7, enemy.y - 4 + jumpBob);
            ctx.lineTo(enemy.x + 7, enemy.y - 4 + jumpBob);
            ctx.stroke();
            // Stitch face
            ctx.fillStyle = "#000";
            ctx.font = "bold 8px monospace";
            ctx.textAlign = "center";
            ctx.fillText("X X", enemy.x, enemy.y - 6 + jumpBob);
          }

          // Floating Enemy HP status bar
          const maxBarWidth = 16;
          const currentBarWidth = (enemy.hp / enemy.maxHp) * maxBarWidth;
          ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
          ctx.fillRect(enemy.x - 8, enemy.y - 22 + jumpBob, maxBarWidth, 3);
          ctx.fillStyle = isStunned ? "#38bdf8" : "#ef4444"; // light blue if stunned
          ctx.fillRect(enemy.x - 8, enemy.y - 22 + jumpBob, currentBarWidth, 3);

          ctx.restore();
        });

      // Draw Rainforest Static Storm warning clouds
      if (isRainforest && stormCloudRef.current) {
        const cloud = stormCloudRef.current;
        const progress = 1 - cloud.chargeProgress / 180;

        ctx.save();
        // 1. Warning warning reticle circle on ground
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.15 + progress * 0.4})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cloud.x, playerPosRef.current.y, 32, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(239, 68, 68, ${0.05 + progress * 0.12})`;
        ctx.beginPath();
        ctx.arc(cloud.x, playerPosRef.current.y, 32, 0, Math.PI * 2);
        ctx.fill();

        // 2. Thick heavy storm cloud drifts
        ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
        ctx.beginPath();
        ctx.arc(cloud.x, cloud.y, 16, 0, Math.PI * 2);
        ctx.arc(cloud.x - 12, cloud.y + 4, 12, 0, Math.PI * 2);
        ctx.arc(cloud.x + 12, cloud.y + 4, 12, 0, Math.PI * 2);
        ctx.fill();

        // 3. Electric static sparks flashing
        if (tickRef.current % 12 < 6) {
          ctx.fillStyle = "#faf089";
          ctx.fillRect(cloud.x - 6, cloud.y + 11, 2, 4);
          ctx.fillRect(cloud.x + 4, cloud.y + 12, 2, 4);
        }
        ctx.restore();
      }

      // Draw falling snowball warning & ball in Snow map
      if (currentMapName === "snow" && snowballRef.current) {
        const ball = snowballRef.current;
        const progress = Math.max(0, ball.timer / 120); // 1.0 down to 0.0

        ctx.save();
        // Warning zone on ground
        ctx.strokeStyle = `rgba(59, 130, 246, ${0.2 + (1 - progress) * 0.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(59, 130, 246, ${0.08 + (1 - progress) * 0.15})`;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        // Falling snowball from sky (starts at y - 160 and hits ball.y)
        const fallingY = ball.y - 160 * progress;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ball.x, fallingY, 12, 0, Math.PI * 2);
        ctx.fill();

        // Blue shading on falling ball
        ctx.fillStyle = "#93c5fd";
        ctx.beginPath();
        ctx.arc(ball.x + 3, fallingY - 3, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Boss Turus
      if (currentMapName === "village" && !isTurusDefeatedRef.current) {
        const bX = bossXRef.current;
        const bY = bossYRef.current;
        const bob = bossStateRef.current === "walk" ? Math.sin(tickRef.current * 0.12) * 5 : 0;

        ctx.save();
        // Giant Shadow
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(bX, bY + 28, 28, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Giant body
        ctx.fillStyle = "#1e1b4b"; // deep void blue
        ctx.fillRect(bX - 22, bY - 36 + bob, 44, 60);

        // Stone plate accents
        ctx.fillStyle = "#4338ca"; // bright purple stones
        ctx.fillRect(bX - 16, bY - 26 + bob, 32, 10);
        ctx.fillRect(bX - 10, bY - 6 + bob, 20, 20);

        // Glowing violet eyes
        ctx.fillStyle = "#d946ef"; // magenta eyes
        ctx.fillRect(bX - 14, bY - 28 + bob, 4, 4);
        ctx.fillRect(bX + 10, bY - 28 + bob, 4, 4);

        // Gold horns
        ctx.fillStyle = "#ecc94b";
        ctx.fillRect(bX - 22, bY - 48 + bob, 6, 12);
        ctx.fillRect(bX + 16, bY - 48 + bob, 6, 12);

        // Laser casting charge overlay (violet beams from eyes!)
        if (bossStateRef.current === "laser" && laserProgressRef.current > 0) {
          ctx.strokeStyle = `rgba(217, 70, 239, ${0.4 + Math.sin(tickRef.current * 0.4) * 0.4})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(bX - 12, bY - 26 + bob);
          ctx.lineTo(laserTargetRef.current.x, laserTargetRef.current.y);
          ctx.moveTo(bX + 12, bY - 26 + bob);
          ctx.lineTo(laserTargetRef.current.x, laserTargetRef.current.y);
          ctx.stroke();
        }

        // Floating Boss HP Bar at top center of canvas
        const canvasW = canvas.width;
        const barW = 280;
        const barX = (canvasW - barW) / 2;
        const barY = 16;
        const currentBarW = (bossHpRef.current / bossMaxHpRef.current) * barW;

        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.fillRect(barX - 4, barY - 4, barW + 8, 22);

        ctx.fillStyle = "rgba(220, 38, 38, 0.25)";
        ctx.fillRect(barX, barY, barW, 14);

        ctx.fillStyle = "#dc2626"; // Crimson
        ctx.fillRect(barX, barY, currentBarW, 14);

        // Boss Name label
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`👹 TURUS, THE COSMIC DEMON - ${bossHpRef.current} / ${bossMaxHpRef.current} HP`, canvasW / 2, barY + 11);
        ctx.restore();
      }

      // Draw flying Asteroid
      if (currentMapName === "village" && asteroidActiveRef.current) {
        ctx.save();
        // Flame particles trailing the asteroid
        for (let i = 0; i < 5; i++) {
          const px = asteroidXRef.current + (Math.random() - 0.5) * 16;
          const py = asteroidYRef.current + (Math.random() - 0.5) * 16;
          ctx.fillStyle = i % 2 === 0 ? "#ea580c" : "#f97316";
          ctx.fillRect(px, py, 6, 6);
        }

        // Giant rock ball
        ctx.fillStyle = "#451a03"; // dark burning red-brown
        ctx.beginPath();
        ctx.arc(asteroidXRef.current, asteroidYRef.current, 14, 0, Math.PI * 2);
        ctx.fill();

        // Molten core highlights
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(asteroidXRef.current - 3, asteroidYRef.current - 3, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw falling snow particles in Snow Land
      if (currentMapName === "snow") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        const snowTick = tickRef.current * 0.9;
        for (let i = 0; i < 35; i++) {
          const sx = (i * 23 + snowTick * 1.2) % canvas.width;
          const sy = (i * 17 + snowTick * 2.2) % canvas.height;
          ctx.fillRect(sx, sy, 3, 3);
        }
      }

      // Render Player Character with optional transparent invincibility flashing
      const shouldDrawPlayer = invincibilityTicksRef.current === 0 || Math.floor(invincibilityTicksRef.current / 4) % 2 === 0;

      if (shouldDrawPlayer) {
        const targetKey = `${actionRef.current}_${directionRef.current}_${frameIndexRef.current}`;
        const cachedImg = frameCache.get(targetKey);

        if (cachedImg && cachedImg.complete) {
          ctx.drawImage(
            cachedImg,
            playerPosRef.current.x - 16,
            playerPosRef.current.y - 24, // adjust feet height alignment
            32,
            32
          );
        } else {
          // simple pixel fallback
          ctx.fillStyle = currentConfig?.hairColor || "#e53e3e";
          ctx.fillRect(playerPosRef.current.x - 8, playerPosRef.current.y - 16, 16, 16);
        }
      }

      // Draw mouse target aiming line and reticles when holding Z key
      if (isAiming && selectedPowerRef.current) {
        const pX = playerPosRef.current.x;
        const pY = playerPosRef.current.y;
        const targetX = mouseXRef.current;
        const targetY = mouseYRef.current;
        const power = selectedPowerRef.current;

        ctx.save();
        // Dashed trace line
        ctx.strokeStyle = power.color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(pX, pY - 12);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        // Pulsing reticle radius depending on AoE
        let retRadius = 24;
        if (power.aoe === "medium") retRadius = 45;
        if (power.aoe === "big") retRadius = 75;

        const pulse = Math.sin(tickRef.current * 0.15) * 4;
        ctx.strokeStyle = power.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(targetX, targetY, retRadius + pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Reticle target point
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(targetX, targetY, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update and Draw Converted Mystical Powers State Machine
      activeUltimatesRef.current = activeUltimatesRef.current.filter((ult) => {
        ult.totalTicks += 1;
        ult.phaseTicks += 1;

        // ---------------- PHASE 1: CHARGING ----------------
        if (ult.phase === "charging") {
          // Slow down player as they raise their hands & charge
          actionRef.current = "attack";
          setAction("attack");
          frameIndexRef.current = 0; // raise hands!
          setFrameIndex(0);

          // Render glowing swirling particle orbital trails around the player casting position
          const angleOffset = tickRef.current * 0.15;
          for (let i = 0; i < 8; i++) {
            const orbitAngle = angleOffset + (i * Math.PI) / 4;
            const orbitRadius = 15 + Math.sin(tickRef.current * 0.1 + i) * 6;
            const px = ult.playerStartX + Math.cos(orbitAngle) * orbitRadius;
            const py = ult.playerStartY - 10 + Math.sin(orbitAngle) * orbitRadius;
            
            ctx.fillStyle = ult.color;
            ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
          }

          // Render dynamic reticle ring at target spot slowly collapsing/glowing to indicate charge readiness
          const chargeRatio = Math.min(1, ult.phaseTicks / 120); // 2 second charge = 120 ticks
          
          ctx.strokeStyle = ult.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ult.targetX, ult.targetY, ult.maxRadius * (2 - chargeRatio), 0, Math.PI * 2);
          ctx.stroke();

          // Draw charging elements description above the player
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.fillText(`⚡ CHARGING ${ult.powerName.toUpperCase()}`, ult.playerStartX, ult.playerStartY - 30);
          
          // Small glowing progress bar above player
          ctx.fillStyle = "rgba(0,0,0,0.5)";
          ctx.fillRect(ult.playerStartX - 20, ult.playerStartY - 26, 40, 4);
          ctx.fillStyle = ult.color;
          ctx.fillRect(ult.playerStartX - 20, ult.playerStartY - 26, 40 * chargeRatio, 4);

          // Atmospheric environmental sky overlays during charging (increasing in intensity)
          const skyOpacity = chargeRatio * 0.35;
          ctx.save();
          if (ult.powerId === "solar_flare") {
            ctx.fillStyle = `rgba(251, 146, 60, ${skyOpacity})`; // warm solar glare
          } else if (ult.powerId === "abyssal_rift") {
            ctx.fillStyle = `rgba(128, 90, 213, ${skyOpacity})`; // dark abyssal void
          } else if (ult.powerId === "frost_nova") {
            ctx.fillStyle = `rgba(56, 189, 248, ${skyOpacity})`; // icy freeze blue
          } else if (ult.powerId === "vortex_storm") {
            ctx.fillStyle = `rgba(234, 179, 8, ${skyOpacity})`; // yellow storm thunder
          } else if (ult.powerId === "earth_spire") {
            ctx.fillStyle = `rgba(183, 121, 31, ${skyOpacity * 0.5})`; // sandy geo dust
          } else if (ult.powerId === "celestial_beam") {
            ctx.fillStyle = `rgba(254, 240, 137, ${skyOpacity})`; // holy divine light
          } else if (ult.powerId === "acid_splatter") {
            ctx.fillStyle = `rgba(72, 187, 120, ${skyOpacity * 0.6})`; // toxic poison vapors
          } else if (ult.powerId === "sonic_scream") {
            ctx.fillStyle = `rgba(203, 213, 224, ${skyOpacity * 0.4})`; // acoustic ripple glaze
          } else if (ult.powerId === "magma_geyser") {
            ctx.fillStyle = `rgba(239, 68, 68, ${skyOpacity})`; // volcano burning ash
          } else if (ult.powerId === "gravity") {
            // Indigo gravity distortion vignette!
            ctx.fillStyle = `rgba(168, 85, 247, ${skyOpacity * 0.5})`; 
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            const vignette = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height / 2 * 0.8, canvas.width / 2, canvas.height / 2, canvas.height);
            vignette.addColorStop(0, "rgba(0,0,0,0)");
            vignette.addColorStop(1, `rgba(107, 33, 168, ${skyOpacity * 0.85})`);
            ctx.fillStyle = vignette;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Rising debris stones particles!
            if (tickRef.current % 5 === 0) {
              activeCastEffectsRef.current.push({
                id: "grav_rock_" + Date.now() + "_" + Math.random(),
                x: ult.targetX + (Math.random() - 0.5) * ult.maxRadius,
                y: ult.targetY + (Math.random() - 0.5) * ult.maxRadius,
                color: "#78716c",
                radius: 1,
                maxRadius: 3,
                life: 30,
                maxLife: 30,
                type: "projectile",
              });
            }
          } else if (ult.powerId === "glitch") {
            // Cyber pink/cyan horizontal overlay strips
            ctx.fillStyle = `rgba(6, 182, 212, ${skyOpacity * 0.35})`; 
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            if (tickRef.current % 4 === 0) {
              const stripY = Math.random() * canvas.height;
              const stripH = 4 + Math.random() * 12;
              ctx.fillStyle = Math.random() > 0.5 ? `rgba(236, 72, 153, ${skyOpacity * 0.6})` : `rgba(6, 182, 212, ${skyOpacity * 0.6})`;
              ctx.fillRect(0, stripY, canvas.width, stripH);
            }
          } else if (ult.powerId === "snow") {
            // Frozen light blue overlay with falling white snowflakes
            ctx.fillStyle = `rgba(14, 165, 233, ${skyOpacity * 0.4})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            if (tickRef.current % 3 === 0) {
              activeCastEffectsRef.current.push({
                id: "flake_charging_" + Date.now() + "_" + Math.random(),
                x: ult.targetX + (Math.random() - 0.5) * ult.maxRadius * 2,
                y: ult.targetY - 50 - Math.random() * 20,
                color: "#ffffff",
                radius: 1,
                maxRadius: 2.5,
                life: 40,
                maxLife: 40,
                type: "projectile",
              });
            }
          } else if (ult.powerId === "asteroid") {
            // Warning targeting rings on ground with warm orange magma sky
            ctx.fillStyle = `rgba(220, 38, 38, ${skyOpacity * 0.4})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.strokeStyle = `rgba(239, 68, 68, ${skyOpacity * 2.0})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(ult.targetX, ult.targetY, ult.maxRadius * 0.5 * (1 + Math.sin(tickRef.current * 0.12)), 0, Math.PI * 2);
            ctx.stroke();
          } else if (ult.powerId === "tornado") {
            // Grey atmospheric gale with rotating wind leaves particles
            ctx.fillStyle = `rgba(148, 163, 184, ${skyOpacity * 0.4})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            if (tickRef.current % 4 === 0) {
              activeCastEffectsRef.current.push({
                id: "tornado_dust_" + Date.now() + "_" + Math.random(),
                x: ult.targetX + (Math.random() - 0.5) * ult.maxRadius * 1.5,
                y: ult.targetY + (Math.random() - 0.5) * ult.maxRadius * 1.5,
                color: Math.random() > 0.5 ? "#15803d" : "#78350f",
                radius: 1,
                maxRadius: 2.5,
                life: 25,
                maxLife: 25,
                type: "projectile",
              });
            }
          }
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.restore();

          // Transition to Phase 2: Summon after 120 ticks (2 seconds)
          if (ult.phaseTicks >= 120) {
            ult.phase = "summon";
            ult.phaseTicks = 0;
            setDialogue(`💫 A miniature core of ${ult.powerName} forms over the targeted zone!`);
          }
        }

        // ---------------- PHASE 2: SUMMON ----------------
        else if (ult.phase === "summon") {
          // Player is free to move/act now! 
          // Miniature core forms over battlefield and continuously radiates heat/damage
          const hoverOffset = Math.sin(tickRef.current * 0.1) * 4;
          const sx = ult.targetX;
          const sy = ult.targetY - 12 + hoverOffset;

          // Drawing different miniature cores depending on element:
          ctx.save();
          if (ult.powerId === "solar_flare") {
            // Miniature blazing sun
            const radius = 10 + Math.sin(tickRef.current * 0.2) * 2;
            ctx.shadowBlur = 15;
            ctx.shadowColor = "#f97316";
            ctx.fillStyle = "#fef08a";
            ctx.beginPath();
            ctx.arc(sx, sy, radius, 0, Math.PI * 2);
            ctx.fill();

            // Flare corona rings
            ctx.strokeStyle = "#ea580c";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(sx, sy, radius + 4, tickRef.current * 0.05, tickRef.current * 0.05 + Math.PI * 1.5);
            ctx.stroke();

            // Spawn minor ember sparks floating up
            if (tickRef.current % 3 === 0) {
              activeCastEffectsRef.current.push({
                id: "ember_" + Date.now() + "_" + Math.random(),
                x: sx + (Math.random() - 0.5) * 20,
                y: sy + (Math.random() - 0.5) * 20,
                color: "#f97316",
                radius: 1,
                maxRadius: 3,
                life: 20,
                maxLife: 20,
                type: "projectile",
              });
            }
          } 
          else if (ult.powerId === "abyssal_rift") {
            // Swirling black hole core
            const radius = 8 + Math.cos(tickRef.current * 0.1) * 1.5;
            ctx.fillStyle = "#000000";
            ctx.beginPath();
            ctx.arc(sx, sy, radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#805ad5";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(sx, sy, radius + 5, -tickRef.current * 0.1, -tickRef.current * 0.1 + Math.PI * 1.8);
            ctx.stroke();

            // Gravitational pull particles flying inward
            if (tickRef.current % 3 === 0) {
              const ang = Math.random() * Math.PI * 2;
              const rStart = 30 + Math.random() * 20;
              activeCastEffectsRef.current.push({
                id: "void_in_" + Date.now() + "_" + Math.random(),
                x: sx + Math.cos(ang) * rStart,
                y: sy + Math.sin(ang) * rStart,
                color: "#c084fc",
                radius: 2,
                maxRadius: 1, // shrink!
                life: 15,
                maxLife: 15,
                type: "projectile",
              });
            }
          }
          else if (ult.powerId === "frost_nova") {
            // Jagged snowflake crystal
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
              const ang = (i * Math.PI) / 3 + tickRef.current * 0.03;
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx + Math.cos(ang) * 12, sy + Math.sin(ang) * 12);
            }
            ctx.stroke();

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(sx, sy, 4, 0, Math.PI * 2);
            ctx.fill();
          }
          else if (ult.powerId === "vortex_storm") {
            // Swirling lightning vortex clouds
            ctx.fillStyle = "rgba(71, 85, 105, 0.8)";
            ctx.beginPath();
            ctx.arc(sx - 5, sy, 7, 0, Math.PI * 2);
            ctx.arc(sx + 5, sy, 7, 0, Math.PI * 2);
            ctx.arc(sx, sy - 4, 8, 0, Math.PI * 2);
            ctx.fill();

            // Crackling yellow lightning sparks
            if (tickRef.current % 4 === 0) {
              ctx.strokeStyle = "#eab308";
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.moveTo(sx + (Math.random() - 0.5) * 20, sy - 5);
              ctx.lineTo(sx + (Math.random() - 0.5) * 20, sy + 15);
              ctx.stroke();
            }
          }
          else if (ult.powerId === "earth_spire") {
            // Floating crystal geode rock
            ctx.fillStyle = "#78350f";
            ctx.beginPath();
            ctx.moveTo(sx, sy - 12);
            ctx.lineTo(sx + 8, sy + 4);
            ctx.lineTo(sx - 8, sy + 4);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = "#d97706";
            ctx.beginPath();
            ctx.arc(sx, sy - 2, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          else if (ult.powerId === "celestial_beam") {
            // Spinning golden holy prism
            ctx.fillStyle = "#fef08a";
            ctx.beginPath();
            ctx.moveTo(sx, sy - 10);
            ctx.lineTo(sx + 8, sy);
            ctx.lineTo(sx, sy + 10);
            ctx.lineTo(sx - 8, sy);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          else if (ult.powerId === "acid_splatter") {
            // Bubbling toxic sludge sphere
            const r = 8 + Math.sin(tickRef.current * 0.25) * 1.5;
            ctx.fillStyle = "#22c55e";
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#15803d";
            ctx.beginPath();
            ctx.arc(sx - 3, sy - 2, 2, 0, Math.PI * 2);
            ctx.arc(sx + 3, sy + 2, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
          else if (ult.powerId === "sonic_scream") {
            // Acoustic bell structure
            ctx.fillStyle = "#cbd5e0";
            ctx.beginPath();
            ctx.arc(sx, sy - 4, 6, Math.PI, 0);
            ctx.lineTo(sx + 8, sy + 6);
            ctx.lineTo(sx - 8, sy + 6);
            ctx.closePath();
            ctx.fill();

            // Concentric sonic ripples
            ctx.strokeStyle = "rgba(255,255,255,0.4)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(sx, sy + 4, 10 + (tickRef.current % 15), 0, Math.PI * 2);
            ctx.stroke();
          }
          else if (ult.powerId === "magma_geyser") {
            // Boiling magma chamber
            ctx.fillStyle = "#b91c1c";
            ctx.beginPath();
            ctx.arc(sx, sy + 4, 8, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.arc(sx, sy + 4, 5, 0, Math.PI * 2);
            ctx.fill();
          }
          else if (ult.powerId === "gravity") {
            // Purple gravitational singularity sphere
            const r = 8 + Math.sin(tickRef.current * 0.1) * 2;
            ctx.shadowBlur = 12;
            ctx.shadowColor = "#a855f7";
            ctx.fillStyle = "#1e1b4b"; // deep void space purple
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();

            // Singular outer lensing ring
            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, sy, r + 6, tickRef.current * 0.08, tickRef.current * 0.08 + Math.PI * 1.6);
            ctx.stroke();
          }
          else if (ult.powerId === "glitch") {
            // Jittery corrupted reality cube
            const dx = (Math.random() - 0.5) * 4;
            const dy = (Math.random() - 0.5) * 4;
            ctx.fillStyle = Math.random() > 0.5 ? "#06b6d4" : "#ec4899"; // Cyan or Magenta
            ctx.fillRect(sx - 6 + dx, sy - 6 + dy, 12, 12);
            
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 8px monospace";
            ctx.textAlign = "center";
            ctx.fillText("ERR", sx + dx, sy + 3 + dy);
          }
          else if (ult.powerId === "snow") {
            // Spinning ice core crystal
            const r = 7;
            ctx.strokeStyle = "#0ea5e9";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
              const ang = (i * Math.PI) / 2 + tickRef.current * 0.05;
              ctx.moveTo(sx - Math.cos(ang) * r, sy - Math.sin(ang) * r);
              ctx.lineTo(sx + Math.cos(ang) * r, sy + Math.sin(ang) * r);
            }
            ctx.stroke();

            ctx.fillStyle = "#e0f2fe";
            ctx.beginPath();
            ctx.arc(sx, sy, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          else if (ult.powerId === "asteroid") {
            // Falling small volcanic chunk model hovering
            ctx.fillStyle = "#450a0a"; // dark magma crust
            ctx.beginPath();
            ctx.arc(sx, sy, 6, 0, Math.PI * 2);
            ctx.fill();

            // Molten cracks
            ctx.fillStyle = "#f97316";
            ctx.beginPath();
            ctx.arc(sx - 2, sy - 1, 2, 0, Math.PI * 2);
            ctx.fill();

            // Flame exhaust tail
            if (tickRef.current % 3 === 0) {
              activeCastEffectsRef.current.push({
                id: "meteor_flame_" + Date.now() + "_" + Math.random(),
                x: sx + (Math.random() - 0.5) * 12,
                y: sy + (Math.random() - 0.5) * 12,
                color: "#dc2626",
                radius: 1,
                maxRadius: 3,
                life: 12,
                maxLife: 12,
                type: "projectile",
              });
            }
          }
          else if (ult.powerId === "tornado") {
            // Drawing a beautiful spinning white/grey transparent tornado cone
            const pulseW = Math.sin(tickRef.current * 0.2) * 2;
            ctx.fillStyle = "rgba(226, 232, 240, 0.4)";
            ctx.beginPath();
            ctx.moveTo(sx - 12 - pulseW, sy - 20);
            ctx.lineTo(sx + 12 + pulseW, sy - 20);
            ctx.lineTo(sx + 3, sy + 8);
            ctx.lineTo(sx - 3, sy + 8);
            ctx.closePath();
            ctx.fill();

            // Swirl lines
            ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(sx, sy - 10, 8 + pulseW, 0, Math.PI, tickRef.current % 2 === 0);
            ctx.stroke();
          }
          ctx.restore();

          // Continuously radiate minor energy ticks onto nearby enemies (e.g. every 15 frames)
          if (ult.phaseTicks % 15 === 0) {
            enemiesRef.current.forEach((enemy) => {
              if (enemy.hp > 0 && enemy.deathTimer === 0) {
                const dist = Math.hypot(enemy.x - ult.targetX, enemy.y - ult.targetY);
                if (dist <= ult.maxRadius) {
                  enemy.hp = Math.max(0, enemy.hp - 1); // 1 tick HP damage
                  enemy.stunTicks = Math.max(enemy.stunTicks, 15); // soft constant stun-lock

                  // Element specific minor effects on ticks (gravity pulls!)
                  if (ult.powerId === "abyssal_rift" || ult.powerId === "gravity") {
                    // Pull inside gravity well towards sx, sy!
                    const angle = Math.atan2(sy - enemy.y, sx - enemy.x);
                    enemy.x += Math.cos(angle) * 3.0; // stronger black hole gravity pull
                    enemy.y += Math.sin(angle) * 3.0;
                  } else if (ult.powerId === "tornado") {
                    // Pull inside tornado vortex!
                    const angle = Math.atan2(sy - enemy.y, sx - enemy.x);
                    enemy.x += Math.cos(angle) * 2.5;
                    enemy.y += Math.sin(angle) * 2.5;
                  }

                  // Floating text indication or minor spark
                  activeCastEffectsRef.current.push({
                    id: "radiate_spark_" + Date.now() + "_" + Math.random(),
                    x: enemy.x,
                    y: enemy.y - 8,
                    color: ult.color,
                    radius: 1,
                    maxRadius: 4,
                    life: 10,
                    maxLife: 10,
                    type: "projectile",
                  });

                  if (enemy.hp <= 0) {
                    enemy.deathTimer = 180;
                    handleEnemyDefeat(enemy);
                  }
                }
              }
            });

            // Damage Boss Turus continuously if present
            if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
              const distToBoss = Math.hypot(bossXRef.current - ult.targetX, bossYRef.current - ult.targetY);
              if (distToBoss <= ult.maxRadius + 12) {
                bossHpRef.current = Math.max(0, bossHpRef.current - 1);
                setBossHpState(bossHpRef.current);
                if (bossHpRef.current <= 0) {
                  handleTurusDefeated();
                }
              }
            }
          }

          // Transition to Phase 3: Explosion after 90 ticks (1.5 seconds)
          if (ult.phaseTicks >= 90) {
            ult.phase = "explode";
            ult.phaseTicks = 0;
          }
        }

        // ---------------- PHASE 3: EXPLOSION ----------------
        else if (ult.phase === "explode") {
          // Trigger violent screen shake!
          screenShakeTicksRef.current = 30; // 0.5 seconds violent shake
          screenShakeIntensityRef.current = 15; // 15 pixels shake displacement

          // Spark full massive expanding blast visual effect!
          activeCastEffectsRef.current.push({
            id: "massive_blast_" + Date.now() + "_" + Math.random(),
            x: ult.targetX,
            y: ult.targetY,
            color: ult.color,
            radius: 8,
            maxRadius: ult.maxRadius,
            life: 30,
            maxLife: 30,
            type: "aoe",
          });

          // Second blast visual offset for multi-depth explosion
          setTimeout(() => {
            activeCastEffectsRef.current.push({
              id: "massive_blast_sub_" + Date.now() + "_" + Math.random(),
              x: ult.targetX,
              y: ult.targetY,
              color: "#ffffff",
              radius: 4,
              maxRadius: ult.maxRadius * 0.7,
              life: 20,
              maxLife: 20,
              type: "aoe",
            });
          }, 100);

          setDialogue(`💥💥 ${ult.powerName.toUpperCase()} DETONATION!! Massive damage and elemental debuffs applied!`);

          // Apply full heavy damage & debuffs to all standard enemies in range
          enemiesRef.current.forEach((enemy) => {
            if (enemy.hp > 0 && enemy.deathTimer === 0) {
              const dist = Math.hypot(enemy.x - ult.targetX, enemy.y - ult.targetY);
              if (dist <= ult.maxRadius) {
                // Apply final burst damage (with Rainforest upgrade multiplier support)
                const baseDamage = (ult.damage + upgradeDamageBonusRef.current) * upgradeDamageMultiplierRef.current;
                enemy.hp = Math.max(0, enemy.hp - baseDamage);
                enemy.stunTicks = 90; // 1.5s stun (90 ticks)
                enemy.attackDelayTicks = 180; // 3 seconds attack delay when blasted

                // Award Converted Mystical Power skill EXP! (30 EXP per hit)
                awardPowerExp(ult.powerId, 30);

                // Spawn floating ultimate damage number over enemy!
                activeCastEffectsRef.current.push({
                  id: "ult_dmg_text_" + Date.now() + "_" + Math.random(),
                  x: enemy.x + (Math.random() - 0.5) * 8,
                  y: enemy.y - 12,
                  color: ult.color,
                  radius: 0,
                  maxRadius: 0,
                  life: 45,
                  maxLife: 45,
                  type: "text",
                  text: `-${Math.round(baseDamage)}`,
                });

                // Launch enemies violently away from blast center (Knockback!)
                const angle = Math.atan2(enemy.y - ult.targetY, enemy.x - ult.targetX);
                const kbDist = 32;
                enemy.x += Math.cos(angle) * kbDist;
                enemy.y += Math.sin(angle) * kbDist;

                // Handle element-specific ultimate debuffs on impact
                if (ult.powerId === "solar_flare") {
                  enemy.burnTicks = 480; // 8 seconds of burn (480 ticks)
                  enemy.burnDamagePerTick = 2; // high burn damage
                  enemy.blindTicks = 300; // 5 seconds of blind (300 ticks)
                } 
                else if (ult.powerId === "abyssal_rift") {
                  enemy.blindTicks = 300; // blinded in pitch darkness
                  enemy.stunTicks = 120; // 2 seconds longer black hole stun!
                }
                else if (ult.powerId === "frost_nova") {
                  enemy.freezeTicks = 240; // 4 seconds frozen solid (240 ticks)
                  enemy.stunTicks = 240; // can't move
                }
                else if (ult.powerId === "vortex_storm") {
                  enemy.stunTicks = 150; // high shock stun (2.5 seconds)
                  enemy.burnTicks = 180; // electrified fire burns for 3s
                  enemy.burnDamagePerTick = 1;
                }
                else if (ult.powerId === "earth_spire") {
                  enemy.stunTicks = 180; // massive geotremor stun (3 seconds!)
                }
                else if (ult.powerId === "celestial_beam") {
                  enemy.blindTicks = 360; // 6 seconds divine blinding starlight!
                  enemy.burnTicks = 240; // holy light purification burn
                  enemy.burnDamagePerTick = 1.5;
                }
                else if (ult.powerId === "acid_splatter") {
                  enemy.poisonTicks = 480; // 8s corrosiveness (480 ticks)
                  enemy.poisonDamagePerTick = 2; // high acid melt damage
                }
                else if (ult.powerId === "sonic_scream") {
                  enemy.stunTicks = 120; // disoriented acoustic stun
                  // Extreme extra knockback
                  enemy.x += Math.cos(angle) * 40;
                  enemy.y += Math.sin(angle) * 40;
                }
                else if (ult.powerId === "magma_geyser") {
                  enemy.burnTicks = 600; // 10s of molten magma burn (600 ticks!)
                  enemy.burnDamagePerTick = 2;
                }
                else if (ult.powerId === "gravity") {
                  enemy.gravityPullTicks = 300; // 5 seconds gravity pull DOT
                  enemy.gravityPullDamage = 25; // 25/sec
                  enemy.stunTicks = 120; // 2 seconds stun (120 ticks)
                }
                else if (ult.powerId === "glitch") {
                  enemy.confuseTicks = 360; // 6 seconds confusion (360 ticks)
                  enemy.blindTicks = 240; // 4 seconds blind/distortion (240 ticks)
                }
                else if (ult.powerId === "snow") {
                  enemy.freezeTicks = 240; // 4 seconds frozen solid (240 ticks)
                  enemy.frostDamageTicks = 600; // 10 seconds slow/cold DOT (600 ticks)
                  enemy.frostDamagePerTick = 20; // 20/sec
                }
                else if (ult.powerId === "asteroid") {
                  enemy.stunTicks = 180; // 3 seconds crater blast knockdown stun (180 ticks)
                  enemy.burnTicks = 480; // 8 seconds magma burn DOT (480 ticks)
                  enemy.burnDamagePerTick = 15; // 15/sec
                }
                else if (ult.powerId === "tornado") {
                  enemy.liftTicks = 240; // 4 seconds vacuum lift bob (240 ticks)
                  enemy.stunTicks = 150; // 2.5 seconds stun (150 ticks)
                }
                if (enemy.hp <= 0) {
                  enemy.deathTimer = 180;
                  handleEnemyDefeat(enemy);
                }
              }
            }
          });

          // Apply damage to Boss Turus if present in village
          if (mapRef.current === "village" && !isTurusDefeatedRef.current) {
            const distToBoss = Math.hypot(bossXRef.current - ult.targetX, bossYRef.current - ult.targetY);
            if (distToBoss <= ult.maxRadius + 12) {
              const baseDamage = (ult.damage + upgradeDamageBonusRef.current) * upgradeDamageMultiplierRef.current;
              bossHpRef.current = Math.max(0, bossHpRef.current - baseDamage);
              setBossHpState(bossHpRef.current);
              setDialogue(`💥💥 DIRECT ULTIMATE DETONATION ON TURUS! Deal ${baseDamage} DMG (${bossHpRef.current}/${bossMaxHpRef.current} HP)`);
              if (bossHpRef.current <= 0) {
                handleTurusDefeated();
              }
            }
          }

          // ---------------- TILE INTERACTION EFFECTS (ENVIRONMENTAL HARMONY) ----------------
          const activeLayoutGrid = getMapGrid(mapRef.current);
          const layoutRows = activeLayoutGrid.length;
          const layoutCols = activeLayoutGrid[0].length;

          // Search all tiles within explosion grid radius
          const gridCenterCol = Math.floor(ult.targetX / TILE_SIZE);
          const gridCenterRow = Math.floor(ult.targetY / TILE_SIZE);
          const gridRange = Math.ceil(ult.maxRadius / TILE_SIZE);

          for (let r = Math.max(0, gridCenterRow - gridRange); r < Math.min(layoutRows, gridCenterRow + gridRange + 1); r++) {
            for (let c = Math.max(0, gridCenterCol - gridRange); c < Math.min(layoutCols, gridCenterCol + gridRange + 1); c++) {
              const tx = c * TILE_SIZE + TILE_SIZE / 2;
              const ty = r * TILE_SIZE + TILE_SIZE / 2;
              const distToCenter = Math.hypot(tx - ult.targetX, ty - ult.targetY);

              if (distToCenter <= ult.maxRadius) {
                const originalTile = activeLayoutGrid[r][c];

                if (ult.powerId === "solar_flare") {
                  // Grass burns / Scorched earth! Turn grass tiles (0) into dirt path (1) or temporary embers!
                  if (originalTile === 0) {
                    activeLayoutGrid[r][c] = 1; // turn to path/clay
                  }
                  // Water briefs evaporates into steam particles!
                  if (originalTile === 2) {
                    // spawn steam effect
                    for (let i = 0; i < 3; i++) {
                      activeCastEffectsRef.current.push({
                        id: "steam_" + Date.now() + "_" + Math.random(),
                        x: tx + (Math.random() - 0.5) * TILE_SIZE,
                        y: ty - 12 + (Math.random() - 0.5) * 12,
                        color: "#e2e8f0", // light grey steam cloud
                        radius: 2,
                        maxRadius: 12,
                        life: 25,
                        maxLife: 25,
                        type: "projectile",
                      });
                    }
                  }
                }
                else if (ult.powerId === "vortex_storm") {
                  // Shocking water tiles triggers random electrocutions!
                  if (originalTile === 2) {
                    activeCastEffectsRef.current.push({
                      id: "water_electrify_" + Date.now() + "_" + Math.random(),
                      x: tx,
                      y: ty,
                      color: "#fef08a",
                      radius: 2,
                      maxRadius: 18,
                      life: 15,
                      maxLife: 15,
                      type: "lightning",
                    });
                  }
                }
                else if (ult.powerId === "magma_geyser") {
                  // Magma pool creation! Turn grass (0) to dirt path (1) and spark magma pools
                  if (originalTile === 0) {
                    activeLayoutGrid[r][c] = 1;
                  }
                }
              }
            }
          }

          // Spawn a blinding flash overlay!
          activeCastEffectsRef.current.push({
            id: "blinding_light_flash_" + Date.now() + "_" + Math.random(),
            x: ult.targetX,
            y: ult.targetY,
            color: "#ffffff", // bright white flash
            radius: 1,
            maxRadius: ult.maxRadius * 1.5,
            life: 8,
            maxLife: 8,
            type: "aoe",
          });

          ult.phase = "done";
        }

        // Keep active cast effect in list only if it's not completed!
        return ult.phase !== "done";
      });

      // Draw active spell cast shockwaves and particles
      activeCastEffectsRef.current = activeCastEffectsRef.current.filter((effect) => {
        effect.life -= 1;
        if (effect.life <= 0) return false;

        const prog = 1 - effect.life / effect.maxLife;

        ctx.save();
        if (effect.type === "lightning") {
          // Blitzing jagged vertical lightning lines
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(effect.x, 0);
          ctx.lineTo(effect.x - 12, effect.y * 0.3);
          ctx.lineTo(effect.x + 12, effect.y * 0.6);
          ctx.lineTo(effect.x, effect.targetY || effect.y);
          ctx.stroke();

          ctx.strokeStyle = effect.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(effect.x, 0);
          ctx.lineTo(effect.x - 12, effect.y * 0.3);
          ctx.lineTo(effect.x + 12, effect.y * 0.6);
          ctx.lineTo(effect.x, effect.targetY || effect.y);
          ctx.stroke();

          // Floor ring
          ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
          ctx.beginPath();
          ctx.arc(effect.x, effect.targetY || effect.y, effect.maxRadius * prog, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect.type === "aoe") {
          // Expanding magic circles
          ctx.strokeStyle = effect.color;
          ctx.lineWidth = 3 * (1 - prog) + 0.5;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, effect.maxRadius * prog, 0, Math.PI * 2);
          ctx.stroke();

          // Fill ring
          ctx.fillStyle = effect.color + "22";
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, effect.maxRadius * prog, 0, Math.PI * 2);
          ctx.fill();
        } else if (effect.type === "beam") {
          // Vertical pillar of light
          ctx.fillStyle = effect.color + "77";
          ctx.fillRect(effect.x - 14, 0, 28, canvas.height);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(effect.x - 4, 0, 8, canvas.height);
        } else if (effect.type === "text") {
          // Floating damage text!
          const floatY = effect.y - prog * 24; // rise up
          const opacity = Math.max(0, 1 - prog); // fade out
          ctx.fillStyle = effect.color;
          ctx.font = "bold 11px monospace";
          ctx.textAlign = "center";
          ctx.save();
          ctx.globalAlpha = opacity;
          ctx.shadowBlur = 3;
          ctx.shadowColor = "#000000";
          ctx.fillText(effect.text || "", effect.x, floatY);
          ctx.restore();
        } else {
          // Contact hit sparks / regular punches
          ctx.fillStyle = effect.color;
          const r = effect.maxRadius * prog;
          ctx.fillRect(effect.x - r, effect.y - r, r * 2, r * 2);
        }
        ctx.restore();
        return true;
      });

      // Draw red transparent damage flash effect
      if (damageFlashRef.current > 0) {
        ctx.fillStyle = `rgba(229, 62, 62, ${0.12 * damageFlashRef.current})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        damageFlashRef.current -= 1;
      }

      ctx.restore(); // Restore screen shake translate

      animationFrameId.current = requestAnimationFrame(gameLoop);
    };

    animationFrameId.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [currentFrames, currentConfig]);

  return (
    <div className="w-full flex flex-col gap-6 p-6 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
      {/* Screen Header / HUD */}
      <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        {/* Active Map Info */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600/10 border border-indigo-500/30 rounded-xl">
            <Keyboard className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-base text-white tracking-tight flex items-center gap-2">
              RPG Map Tester V2
              <span
                className={`text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded border ${
                  currentMap === "meadows"
                    ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-400"
                    : currentMap === "savanna"
                    ? "bg-amber-950/60 border-amber-500/30 text-amber-400"
                    : currentMap === "rainforest"
                    ? "bg-teal-950/60 border-teal-500/30 text-teal-400"
                    : currentMap === "snow"
                    ? "bg-sky-950/60 border-sky-500/30 text-sky-400"
                    : currentMap === "village"
                    ? "bg-purple-950/60 border-purple-500/30 text-purple-400"
                    : "bg-amber-950/60 border-amber-500/30 text-amber-500"
                }`}
              >
                {currentMap === "meadows"
                  ? "Pixel Meadows (Map 1)"
                  : currentMap === "savanna"
                  ? "Savanna Lands (Map 2)"
                  : currentMap === "rainforest"
                  ? "Jungle Rainforest (Map 3)"
                  : currentMap === "snow"
                  ? "Frozen Snowlands (Map 4)"
                  : currentMap === "village"
                  ? "Village Streets (Map 5 - Boss)"
                  : "Village House Interior (Map 6)"}
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Left-click to punch, or hold <kbd className="px-1 bg-slate-950 text-indigo-400 rounded">Z</kbd> + aim with mouse to release mystic spell powers!
            </p>
          </div>
        </div>

        {/* Lives / Retro Hearts System & Progress Saving */}
        <div className="flex flex-col md:flex-row items-center gap-4 bg-slate-950/80 p-3 rounded-2xl border border-slate-800 shadow-inner shrink-0">
          <div className="flex flex-col items-center md:items-end">
            <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest font-bold">
              Adventurer HP & Lives
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs font-bold text-white font-mono">
                {currentConfig?.characterName || "Adventurer"}
              </span>
              <span className="text-[10px] bg-red-950 text-red-400 border border-red-500/30 px-1.5 py-0.2 rounded font-mono font-bold">
                LIVES: {lives}/4
              </span>
              {hardModeActiveState && (
                <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-500/30 px-1.5 py-0.2 rounded font-mono font-bold animate-pulse">
                  NG+ Lvl {hardModeLevel}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {/* Hearts row wrapped nicely to support up to 24 hearts! */}
            <div className="flex flex-wrap max-w-[190px] md:max-w-[260px] gap-1 bg-rose-950/20 px-3 py-1.5 rounded-xl border border-rose-500/20 items-center">
              {[...Array(maxHp)].map((_, i) => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 transition-transform shrink-0 ${
                    i < hp
                      ? "text-rose-500 fill-rose-500 scale-110"
                      : "text-slate-800 fill-slate-950 scale-90"
                  }`}
                />
              ))}
            </div>

            {/* Mana Points (MP) Bar */}
            <div className="flex flex-col gap-0.5 max-w-[190px] md:max-w-[260px] bg-cyan-950/15 px-3 py-1 rounded-xl border border-cyan-500/10">
              <div className="flex justify-between items-center text-[8px] font-mono text-cyan-400 font-bold uppercase tracking-wider">
                <span>Mana Points (MP)</span>
                <span>{Math.round(mp)} / {maxMpRef.current}</span>
              </div>
              <div className="w-full bg-slate-950/90 border border-slate-900 rounded-full h-1.5 shadow-inner overflow-hidden mt-0.5">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full transition-all duration-75 shadow-[0_0_8px_rgba(6,182,212,0.6)]" 
                  style={{ width: `${(mp / maxMpRef.current) * 100}%` }}
                />
              </div>
            </div>

            {/* Save & Load Progress Row */}
            <div className="flex gap-2 justify-end">
              <button
                onClick={saveWorldProgress}
                className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer border border-indigo-500/40 shadow shadow-indigo-600/20"
              >
                💾 Save Progress
              </button>
              <button
                onClick={loadWorldProgress}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer border border-slate-700"
              >
                📂 Load Progress
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* The Map Canvas container */}
      <div className="relative border-4 border-slate-950 rounded-2xl overflow-hidden shadow-inner bg-slate-950 max-w-full mx-auto flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={COLS * TILE_SIZE}
          height={ROWS * TILE_SIZE}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMouseMove}
          className="w-full aspect-[4/3] block cursor-pointer hover:brightness-105 active:scale-[99.5%] transition-all"
          style={{ imageRendering: "pixelated" }}
        />

        {/* Dialogue bubble overlay */}
        {dialogue && (
          <div className="absolute bottom-4 left-4 right-4 bg-slate-950/95 border border-indigo-500/30 text-indigo-200 px-4 py-3 rounded-xl text-xs font-mono flex gap-2 items-start shadow-xl backdrop-blur-md animate-fade-in z-10">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">
              <span className="text-white font-bold block mb-0.5">
                {currentConfig?.characterName || "Adventurer"}
              </span>
              {dialogue}
            </div>
          </div>
        )}

        {/* Savanna Danger indicator */}
        {currentMap === "savanna" && (
          <div className="absolute top-4 left-4 bg-amber-950/90 border border-amber-500/40 text-amber-400 px-3 py-1.5 rounded-lg text-[10px] font-mono flex items-center gap-1.5 shadow-md backdrop-blur-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
            <span>Tornadic Sand Storm Active! Avoid Whirlwinds. [Kills: {killsCount}/2]</span>
          </div>
        )}

        {/* Rainforest Danger indicator */}
        {currentMap === "rainforest" && (
          <div className="absolute top-4 left-4 bg-teal-950/90 border border-teal-500/40 text-teal-400 px-3 py-1.5 rounded-lg text-[10px] font-mono flex items-center gap-1.5 shadow-md backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-ping" />
            <span>Tropical Rainforest Thunderstorm Cloud Tracking Active!</span>
          </div>
        )}

        {/* Upgrade Selection Modal overlay */}
        {showUpgradeModal && (
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-20 animate-fade-in">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl mb-4">
                <Sparkles className="w-8 h-8 text-amber-400" />
              </div>
              <h4 className="font-sans font-bold text-xl text-white tracking-tight">
                Claim Giga Chest Upgrade!
              </h4>
              <p className="text-xs text-slate-400 mt-2 mb-6">
                You opened the ancient Level 3 savanna chest. Choose one legendary booster power to modify your character stats:
              </p>

              <div className="w-full flex flex-col gap-3">
                <button
                  onClick={() => applyUpgrade("speed")}
                  className={`w-full flex items-center gap-4 p-3.5 rounded-2xl border text-left transition-all ${
                    selectedUpgradeRef.current === "speed"
                      ? "bg-amber-600/20 border-amber-500 text-white shadow-lg"
                      : "bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className={`p-2 rounded-xl ${selectedUpgradeRef.current === "speed" ? "bg-amber-500/20 text-amber-400" : "bg-slate-900 text-slate-400"}`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <span className="font-sans font-bold text-sm block">
                      Swift Windrider Boots (+40% Speed) {selectedUpgradeRef.current === "speed" && "⭐️"}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Legendary boots that make you sprint with extreme swiftness.
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => applyUpgrade("damage")}
                  className={`w-full flex items-center gap-4 p-3.5 rounded-2xl border text-left transition-all ${
                    selectedUpgradeRef.current === "damage"
                      ? "bg-amber-600/20 border-amber-500 text-white shadow-lg"
                      : "bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className={`p-2 rounded-xl ${selectedUpgradeRef.current === "damage" ? "bg-amber-500/20 text-amber-400" : "bg-slate-900 text-slate-400"}`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <span className="font-sans font-bold text-sm block">
                      Titan's Might (+1 Power Damage) {selectedUpgradeRef.current === "damage" && "⭐️"}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Empowers punches and mystic powers to deal massive destructive force.
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => applyUpgrade("cooldown")}
                  className={`w-full flex items-center gap-4 p-3.5 rounded-2xl border text-left transition-all ${
                    selectedUpgradeRef.current === "cooldown"
                      ? "bg-amber-600/20 border-amber-500 text-white shadow-lg"
                      : "bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700"
                  }`}
                >
                  <div className={`p-2 rounded-xl ${selectedUpgradeRef.current === "cooldown" ? "bg-amber-500/20 text-amber-400" : "bg-slate-900 text-slate-400"}`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <span className="font-sans font-bold text-sm block">
                      Chrono Ring (-40% Cooldown) {selectedUpgradeRef.current === "cooldown" && "⭐️"}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Ancient ring that speeds up time and lets you cast mystic powers rapidly.
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 🔮 MYSTICAL POWERS HOTBAR & SKILL LEVELING HUD */}
      <div className="bg-slate-950/90 p-5 rounded-2xl border border-indigo-500/10 shadow-xl flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-3">
          <div>
            <h4 className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <Star className="w-3.5 h-3.5 animate-pulse text-indigo-400 fill-indigo-500/30" />
              CONVERTED MYSTICAL POWERS LEVELING & EXP HUD
            </h4>
            <p className="text-[10px] text-slate-500 font-sans mt-0.5">
              Harness your cosmic skills! Hitting enemies earns skill EXP. Every level up increases power range, radius, and total damage!
            </p>
          </div>
          <div className="text-[10px] text-indigo-300 font-mono bg-indigo-950/60 border border-indigo-500/20 px-2.5 py-1 rounded-lg shrink-0 self-start sm:self-center">
            🔥 Cooldown Modifier: -10s applied!
          </div>
        </div>

        <div className="flex justify-center items-center">
          {selectedPower ? (
            <div className="bg-slate-900/80 border border-indigo-500/30 rounded-2xl p-4 flex flex-col justify-between relative max-w-sm w-full group hover:border-indigo-500/50 transition duration-300 shadow-lg">
              <span className="absolute top-3 right-3 px-2 py-0.5 bg-indigo-600/20 text-indigo-300 text-[9px] font-mono rounded-full font-bold uppercase border border-indigo-500/30">
                ACTIVE KEY [Z]
              </span>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-3 h-3 rounded-full shrink-0 shadow-[0_0_8px_currentColor]" style={{ backgroundColor: selectedPower.color, color: selectedPower.color }} />
                  <span className="text-sm font-sans font-bold text-white tracking-tight">
                    {selectedPower.name}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed mb-1">
                  {selectedPower.description}
                </p>
                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-400 mt-2">
                  <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800">Cooldown: {selectedPower.cooldown}s</span>
                  <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800">Damage: {selectedPower.damage}</span>
                  <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 capitalize">AoE: {selectedPower.aoe}</span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800">
                <div className="flex justify-between items-center text-xs font-mono mb-1.5">
                  <span className="font-bold text-indigo-300">LEVEL {powerStats[selectedPower.id || ""]?.level || 1}</span>
                  <span className="text-[10px] text-slate-500 font-medium">{(powerStats[selectedPower.id || ""]?.exp || 0)}/100 EXP</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-900 overflow-hidden shadow-inner">
                  <div 
                    className="h-full transition-all duration-350 rounded-full"
                    style={{ 
                      width: `${(powerStats[selectedPower.id || ""]?.exp || 0)}%`,
                      backgroundColor: selectedPower.color,
                      boxShadow: `0 0 8px ${selectedPower.color}`
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-slate-500 font-mono text-xs">
              🔮 No mystical power selected for Key [Z]. Go to the top selector to pick one!
            </div>
          )}
        </div>
      </div>

      {/* Quick controls help */}
      <div className="flex flex-wrap gap-4 items-center justify-center text-xs text-slate-400 font-mono border-t border-slate-800/60 pt-4">
        <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1 rounded-md border border-slate-800">
          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-bold">W</span>
          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-bold">A</span>
          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-bold">S</span>
          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-bold">D</span>
          <span>/ Arrows: Move</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1 rounded-md border border-slate-800">
          <span className="bg-slate-800 px-2 py-0.5 rounded text-white font-bold">Shift</span>
          <span>Sprint</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1 rounded-md border border-slate-800">
          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-bold">Left-Click</span>
          <span>Punch Attack</span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-950/50 px-2.5 py-1 rounded-md border border-slate-800">
          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-bold">Hold Z + Move Mouse</span>
          <span>Aim mystic spell powers</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-950/50 px-2.5 py-1 rounded-md border border-slate-800">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block animate-ping mr-1" />
          <span>Step into Portals to teleport maps</span>
        </div>
      </div>
    </div>
  );
}
