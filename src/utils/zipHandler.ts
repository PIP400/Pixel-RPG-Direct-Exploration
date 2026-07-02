import JSZip from "jszip";
import { CharacterConfig, SpriteFrame, Direction, Action } from "../types";

export async function createCharacterZip(
  config: CharacterConfig,
  frames: SpriteFrame[]
): Promise<Blob> {
  const zip = new JSZip();

  // Add character configuration metadata
  zip.file("config.json", JSON.stringify(config, null, 2));

  // Add individual PNG frames to the zip
  for (const frame of frames) {
    const base64Data = frame.dataUrl.split(",")[1];
    const filename = `${frame.action}_${frame.direction}_${frame.frameIndex}.png`;
    zip.file(filename, base64Data, { base64: true });
  }

  // Generate ZIP blob
  return await zip.generateAsync({ type: "blob" });
}

export async function loadCharacterFromZip(
  file: File
): Promise<{ config: CharacterConfig; frames: SpriteFrame[] }> {
  const zip = await JSZip.loadAsync(file);

  // Read config.json
  const configFile = zip.file("config.json");
  if (!configFile) {
    throw new Error("Invalid character package: config.json not found inside ZIP");
  }
  const configText = await configFile.async("text");
  const config: CharacterConfig = JSON.parse(configText);

  // Read frames
  const frames: SpriteFrame[] = [];
  const directions: Direction[] = ["down", "up", "left", "right"];
  const actions: Action[] = ["idle", "run"];

  for (const dir of directions) {
    for (const act of actions) {
      const maxFrames = act === "idle" ? 2 : 4;
      for (let f = 0; f < maxFrames; f++) {
        const filename = `${act}_${dir}_${f}.png`;
        const fileInZip = zip.file(filename);
        if (fileInZip) {
          const base64 = await fileInZip.async("base64");
          frames.push({
            direction: dir,
            action: act,
            frameIndex: f,
            dataUrl: `data:image/png;base64,${base64}`,
          });
        }
      }
    }
  }

  return { config, frames };
}
