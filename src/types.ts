export type HairStyle = "short" | "long" | "spiky" | "pony" | "curly" | "bald";
export type ShirtStyle = "normal" | "armor" | "vest" | "robe";
export type PantsStyle = "normal" | "shorts" | "skirt";
export type AccessoryStyle = "none" | "cape" | "sword_back";

export interface CharacterConfig {
  skinColor: string;
  hairColor: string;
  hairStyle: HairStyle;
  eyeColor: string;
  shirtColor: string;
  shirtStyle: ShirtStyle;
  pantsColor: string;
  pantsStyle: PantsStyle;
  shoesColor: string;
  hasAccessory: AccessoryStyle;
  accessoryColor: string;
  characterName: string;
  description: string;
}

export type Direction = "down" | "up" | "left" | "right";
export type Action = "idle" | "run" | "attack";

export interface Power {
  id: string;
  name: string;
  description: string;
  damage: number;
  cooldown: number; // in seconds
  aoe: "small" | "medium" | "big";
  color: string;
  type: "projectile" | "aoe" | "beam";
  iconName: string;
  element?: string;
  manaCost?: number;
  castTime?: number;
  radiusStuds?: number;
}

export interface SpriteFrame {
  direction: Direction;
  action: Action;
  frameIndex: number;
  dataUrl: string; // Base64 PNG representing this frame
}
