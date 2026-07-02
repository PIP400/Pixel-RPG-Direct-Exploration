import { CharacterConfig } from "../types";

export interface SampleCharacter {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string; // Base64 or placeholder representing full art
  config: CharacterConfig;
}

export const SAMPLE_CHARACTERS: SampleCharacter[] = [
  {
    id: "ignis",
    name: "Ignis the Crimson Mage",
    role: "Fire Pyromancer",
    description: "A powerful pyromancer with flaming red spiky hair, wearing dark charcoal robes with a bright gold trim.",
    imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='160' viewBox='0 0 120 160'><rect width='120' height='160' fill='%231e293b'/><circle cx='60' cy='50' r='20' fill='%23fcd5b5'/><path d='M40,50 L80,50 L75,20 L60,35 L45,20 Z' fill='%23ef4444'/><rect x='45' y='70' width='30' height='60' fill='%237f1d1d' rx='4'/><rect x='40' y='70' width='40' height='10' fill='%23f59e0b'/><circle cx='53' cy='48' r='3' fill='%230ea5e9'/><circle cx='67' cy='48' r='3' fill='%230ea5e9'/></svg>",
    config: {
      skinColor: "#fcd5b5",
      hairColor: "#ef4444",
      hairStyle: "spiky",
      eyeColor: "#0ea5e9",
      shirtColor: "#7f1d1d",
      shirtStyle: "robe",
      pantsColor: "#1e293b",
      pantsStyle: "normal",
      shoesColor: "#111111",
      hasAccessory: "cape",
      accessoryColor: "#f59e0b",
      characterName: "Ignis Pyromancer",
      description: "A pyromancer with flaming red spiky hair, dark robes with gold trims, and an orange cape.",
    },
  },
  {
    id: "elara",
    name: "Elara the Windrunner",
    role: "Forest Ranger",
    description: "An agile scout wearing protective leather armor, featuring long blonde ponytail hair and emerald eyes.",
    imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='160' viewBox='0 0 120 160'><rect width='120' height='160' fill='%231e293b'/><circle cx='60' cy='50' r='20' fill='%23fde047'/><path d='M35,45 L85,45 L75,65 L45,65 Z' fill='%2315803d'/><rect x='45' y='70' width='30' height='55' fill='%23166534' rx='4'/><circle cx='53' cy='50' r='3' fill='%2322c55e'/><circle cx='67' cy='50' r='3' fill='%2322c55e'/><path d='M35,60 C35,60 30,80 30,100' stroke='%23fde047' stroke-width='6' fill='none'/></svg>",
    config: {
      skinColor: "#ffe4e6",
      hairColor: "#fde047",
      hairStyle: "pony",
      eyeColor: "#22c55e",
      shirtColor: "#15803d",
      shirtStyle: "vest",
      pantsColor: "#78350f",
      pantsStyle: "shorts",
      shoesColor: "#451a03",
      hasAccessory: "sword_back",
      accessoryColor: "#94a3b8",
      characterName: "Elara Windrunner",
      description: "An agile forest ranger wearing dark green vestments with a custom steel blade resting on her back.",
    },
  },
  {
    id: "kerr",
    name: "Sir Kerr the Vanguard",
    role: "Steel Paladin",
    description: "A heavily armored royal guard with short dark hair, wearing a high-contrast iron breastplate and blue highlights.",
    imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='160' viewBox='0 0 120 160'><rect width='120' height='160' fill='%231e293b'/><circle cx='60' cy='50' r='20' fill='%23ffedd5'/><rect x='45' y='70' width='30' height='60' fill='%2364748b' rx='4'/><rect x='48' y='75' width='24' height='20' fill='%23cbd5e1' rx='2'/><circle cx='53' cy='48' r='3' fill='%233b82f6'/><circle cx='67' cy='48' r='3' fill='%233b82f6'/></svg>",
    config: {
      skinColor: "#ffedd5",
      hairColor: "#1e293b",
      hairStyle: "short",
      eyeColor: "#3b82f6",
      shirtColor: "#cbd5e1",
      shirtStyle: "armor",
      pantsColor: "#1e3a8a",
      pantsStyle: "normal",
      shoesColor: "#0f172a",
      hasAccessory: "none",
      accessoryColor: "#000000",
      characterName: "Sir Kerr",
      description: "A heavy vanguard knight with shiny plate armor, blue leggings, and vigilant blue eyes.",
    },
  },
];
