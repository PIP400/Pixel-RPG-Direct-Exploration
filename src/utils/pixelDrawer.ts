import { CharacterConfig, Direction, Action } from "../types";

// Helper to darken a hex color
function adjustColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16),
    amt = Math.round(2.55 * percent),
    R = (num >> 16) + amt,
    G = ((num >> 8) & 0x00ff) + amt,
    B = (num & 0x0000ff) + amt;
  return (
    "#" +
    (
      0x1000000 +
      (R < 255 ? (R < 0 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 0 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 0 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
  );
}

export function drawCharacterFrame(
  ctx: CanvasRenderingContext2D,
  config: CharacterConfig,
  direction: Direction,
  action: Action,
  frameIndex: number
) {
  // Clear the 32x32 area
  ctx.clearRect(0, 0, 32, 32);

  // Setup palette
  const skin = config.skinColor;
  const skinShadow = adjustColor(skin, -20);
  const hair = config.hairColor;
  const hairHighlight = adjustColor(hair, 25);
  const hairShadow = adjustColor(hair, -25);
  const shirt = config.shirtColor;
  const shirtShadow = adjustColor(shirt, -20);
  const pants = config.pantsColor;
  const pantsShadow = adjustColor(pants, -20);
  const shoes = config.shoesColor;
  const eyes = config.eyeColor;
  const acc = config.accessoryColor || "#000000";
  const accShadow = adjustColor(acc, -20);

  // Determine bobbing offset based on action and frame
  let bob = 0;
  if (action === "idle") {
    // 2 frames: 0 and 1
    bob = frameIndex % 2 === 1 ? 1 : 0;
  } else if (action === "run") {
    // 4 frames: 0, 1, 2, 3
    bob = frameIndex % 2 === 1 ? 1 : 0; // bob down on odd frames (contact)
  } else if (action === "attack") {
    // 3 frames: 0, 1, 2
    bob = frameIndex === 1 ? 1 : 0;
  }

  // Animation values for running (legs and arms movement)
  const isRunning = action === "run";
  const isAttacking = action === "attack";
  const runCycle = frameIndex % 4;
  const attackCycle = frameIndex % 3;

  // Let's draw in layers
  // Layer 1: Back Accessory (Cape or Sword on back)
  if (direction !== "up") {
    if (config.hasAccessory === "cape") {
      ctx.fillStyle = acc;
      // Cape hangs behind
      ctx.fillRect(10, 15 + bob, 12, 10);
      ctx.fillStyle = accShadow;
      ctx.fillRect(11, 21 + bob, 10, 5);
    } else if (config.hasAccessory === "sword_back") {
      // Diagonal sword
      ctx.fillStyle = "#888888"; // blade
      for (let i = 0; i < 7; i++) {
        ctx.fillRect(20 - i, 8 + i + bob, 1, 1);
      }
      ctx.fillStyle = shoes; // hilt
      ctx.fillRect(21, 7 + bob, 2, 2);
    }
  }

  // Layer 2: Head base and Neck
  ctx.fillStyle = skin;
  // Neck
  ctx.fillRect(14, 13 + bob, 4, 2);

  // Head base - 12x10 rounded box
  // x: 10 to 21, y: 4 to 13
  // Rounded corners: rows 4 & 13 have inset
  ctx.fillRect(11, 4 + bob, 10, 10);
  ctx.fillRect(10, 5 + bob, 12, 8);

  // Shadow on lower face/neck
  ctx.fillStyle = skinShadow;
  ctx.fillRect(11, 12 + bob, 10, 1);

  // Layer 3: Eyes & Face Details
  if (direction === "down") {
    // Two eyes
    ctx.fillStyle = eyes;
    ctx.fillRect(12, 8 + bob, 2, 2);
    ctx.fillRect(18, 8 + bob, 2, 2);
    // Eye shines (white)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(12, 8 + bob, 1, 1);
    ctx.fillRect(18, 8 + bob, 1, 1);

    // Mouth
    ctx.fillStyle = skinShadow;
    ctx.fillRect(15, 11 + bob, 2, 1);
  } else if (direction === "left") {
    // Single eye facing left
    ctx.fillStyle = eyes;
    ctx.fillRect(11, 8 + bob, 2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(11, 8 + bob, 1, 1);

    // Nose bump
    ctx.fillStyle = skin;
    ctx.fillRect(9, 9 + bob, 1, 2);
  } else if (direction === "right") {
    // Single eye facing right
    ctx.fillStyle = eyes;
    ctx.fillRect(19, 8 + bob, 2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(20, 8 + bob, 1, 1);

    // Nose bump
    ctx.fillStyle = skin;
    ctx.fillRect(22, 9 + bob, 1, 2);
  }

  // Layer 4: Hair Style
  ctx.fillStyle = hair;
  if (config.hairStyle !== "bald") {
    // Top of hair (always present except bald)
    ctx.fillRect(11, 3 + bob, 10, 2);
    ctx.fillRect(12, 2 + bob, 8, 1);

    if (direction === "down" || direction === "left" || direction === "right") {
      // Hair sides/fringe
      ctx.fillRect(10, 4 + bob, 2, 4);
      ctx.fillRect(20, 4 + bob, 2, 4);

      if (config.hairStyle === "long") {
        // Long hair strands down the sides
        ctx.fillRect(9, 7 + bob, 2, 7);
        ctx.fillRect(21, 7 + bob, 2, 7);
        // Shadowing long hair
        ctx.fillStyle = hairShadow;
        ctx.fillRect(9, 14 + bob, 2, 2);
        ctx.fillRect(21, 14 + bob, 2, 2);
      } else if (config.hairStyle === "spiky") {
        // Spiky highlights/top
        ctx.fillStyle = hairHighlight;
        ctx.fillRect(11, 1 + bob, 1, 1);
        ctx.fillRect(13, 1 + bob, 1, 1);
        ctx.fillRect(15, 1 + bob, 1, 1);
        ctx.fillRect(17, 1 + bob, 1, 1);
        ctx.fillRect(19, 1 + bob, 1, 1);
        ctx.fillRect(21, 2 + bob, 1, 1);
        ctx.fillRect(10, 2 + bob, 1, 1);
      } else if (config.hairStyle === "curly") {
        ctx.fillStyle = hairHighlight;
        ctx.fillRect(10, 2 + bob, 3, 2);
        ctx.fillRect(19, 2 + bob, 3, 2);
        ctx.fillRect(14, 1 + bob, 4, 2);
      } else if (config.hairStyle === "pony") {
        // Ponytail sticking out the side slightly or back
        ctx.fillStyle = hairShadow;
        ctx.fillRect(8, 6 + bob, 2, 4);
        ctx.fillRect(7, 7 + bob, 1, 2);
      }
    } else {
      // UP direction - full hair back of head
      ctx.fillRect(10, 4 + bob, 12, 10);
      if (config.hairStyle === "long") {
        ctx.fillRect(9, 10 + bob, 14, 6);
        ctx.fillStyle = hairShadow;
        ctx.fillRect(9, 16 + bob, 14, 2);
      } else if (config.hairStyle === "pony") {
        ctx.fillRect(15, 12 + bob, 2, 6);
        ctx.fillStyle = hairShadow;
        ctx.fillRect(14, 15 + bob, 4, 4);
      } else if (config.hairStyle === "spiky") {
        ctx.fillStyle = hairHighlight;
        ctx.fillRect(11, 1 + bob, 1, 1);
        ctx.fillRect(14, 1 + bob, 1, 1);
        ctx.fillRect(17, 1 + bob, 1, 1);
        ctx.fillRect(20, 1 + bob, 1, 1);
      }
    }
  }

  // Layer 5: Torso (Shirt / Armor)
  // Base torso width 10, x: 11 to 20, y: 15 to 24
  ctx.fillStyle = shirt;
  ctx.fillRect(11, 15 + bob, 10, 9);

  // Clothing styles
  if (config.shirtStyle === "armor") {
    // Metal look with highlights
    ctx.fillStyle = "#a0aec0"; // silver/grey
    ctx.fillRect(11, 16 + bob, 10, 8);
    // Gold trim at the neck
    ctx.fillStyle = "#ecc94b";
    ctx.fillRect(12, 15 + bob, 8, 1);
    ctx.fillRect(15, 16 + bob, 2, 4); // emblem
    ctx.fillStyle = "#718096"; // shadow
    ctx.fillRect(11, 23 + bob, 10, 1);
  } else if (config.shirtStyle === "vest") {
    // Open vest showing skin in middle
    ctx.fillStyle = skin;
    ctx.fillRect(14, 15 + bob, 4, 6);
    ctx.fillStyle = skinShadow;
    ctx.fillRect(15, 20 + bob, 2, 1);
  } else if (config.shirtStyle === "robe") {
    // Robe covers down to 26
    ctx.fillRect(11, 15 + bob, 10, 11);
    ctx.fillStyle = shirtShadow;
    ctx.fillRect(11, 25 + bob, 10, 1);
  }

  // Layer 6: Arms (Down, Up, Side) with punching attack animations
  if (direction === "down" || direction === "up") {
    let leftArmY = 15 + bob;
    let rightArmY = 15 + bob;
    let leftArmHeight = 7;
    let rightArmHeight = 7;

    if (isRunning) {
      if (runCycle === 0) {
        leftArmY -= 1;
        leftArmHeight += 1;
        rightArmY += 1;
        rightArmHeight -= 1;
      } else if (runCycle === 2) {
        leftArmY += 1;
        leftArmHeight -= 1;
        rightArmY -= 1;
        rightArmHeight += 1;
      }
    }

    // Left Arm (standard)
    ctx.fillStyle = shirt;
    if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
    ctx.fillRect(8, leftArmY, 3, leftArmHeight - 2);
    ctx.fillStyle = skin; // Hand
    ctx.fillRect(8, leftArmY + leftArmHeight - 2, 3, 2);

    // Right Arm (standard, but with special punch drawing during attack)
    if (isAttacking) {
      if (attackCycle === 0) {
        // Cocked back wind-up
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(21, 13 + bob, 3, 5);
        ctx.fillStyle = skin;
        ctx.fillRect(21, 11 + bob, 3, 2);
      } else if (attackCycle === 1) {
        // Extended punch!
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        if (direction === "down") {
          ctx.fillRect(21, 15 + bob, 3, 9); // extend down
          ctx.fillStyle = skin;
          ctx.fillRect(21, 24 + bob, 3, 3); // fist
          // Draw bright yellow impact spark!
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(20, 27 + bob, 5, 2);
          ctx.fillRect(22, 26 + bob, 1, 4);
          ctx.fillStyle = "#ecc94b";
          ctx.fillRect(22, 27 + bob, 1, 1);
        } else {
          // up punch
          ctx.fillRect(21, 11 + bob, 3, 6); // extend up
          ctx.fillStyle = skin;
          ctx.fillRect(21, 8 + bob, 3, 3); // fist
          // Impact spark above
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(20, 6 + bob, 5, 2);
          ctx.fillRect(22, 5 + bob, 1, 4);
          ctx.fillStyle = "#ecc94b";
          ctx.fillRect(22, 6 + bob, 1, 1);
        }
      } else {
        // Recovery frame
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(21, 15 + bob, 3, 5);
        ctx.fillStyle = skin;
        ctx.fillRect(21, 20 + bob, 3, 2);
      }
    } else {
      // Standard right arm drawing
      ctx.fillStyle = shirt;
      if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
      ctx.fillRect(21, rightArmY, 3, rightArmHeight - 2);
      ctx.fillStyle = skin; // Hand
      ctx.fillRect(21, rightArmY + rightArmHeight - 2, 3, 2);
    }
  } else if (direction === "left") {
    if (isAttacking) {
      if (attackCycle === 0) {
        // Pulled back windup to the right (inward)
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(15, 15 + bob, 4, 5);
        ctx.fillStyle = skin;
        ctx.fillRect(17, 18 + bob, 2, 2);
      } else if (attackCycle === 1) {
        // Horizontal punch far left!
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(8, 15 + bob, 8, 4); // extended arm horizontally
        ctx.fillStyle = skin;
        ctx.fillRect(5, 15 + bob, 3, 4); // fist
        // Impact spark at left
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(2, 13 + bob, 3, 8);
        ctx.fillStyle = "#ecc94b";
        ctx.fillRect(3, 15 + bob, 1, 4);
      } else {
        // Recovery
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(11, 15 + bob, 6, 4);
        ctx.fillStyle = skin;
        ctx.fillRect(9, 15 + bob, 2, 4);
      }
    } else {
      // Profile arm (only one visible in foreground)
      let armY = 15 + bob;
      let armHeight = 7;
      if (isRunning) {
        armY += runCycle % 2 === 0 ? 1 : -1;
      }
      ctx.fillStyle = shirt;
      if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
      ctx.fillRect(13, armY, 4, armHeight - 2);
      ctx.fillStyle = skin;
      ctx.fillRect(13, armY + armHeight - 2, 4, 2);
    }
  } else if (direction === "right") {
    if (isAttacking) {
      if (attackCycle === 0) {
        // Pulled back windup to the left
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(13, 15 + bob, 4, 5);
        ctx.fillStyle = skin;
        ctx.fillRect(13, 18 + bob, 2, 2);
      } else if (attackCycle === 1) {
        // Horizontal punch far right!
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(16, 15 + bob, 8, 4); // extended arm horizontally
        ctx.fillStyle = skin;
        ctx.fillRect(24, 15 + bob, 3, 4); // fist
        // Impact spark at right
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(27, 13 + bob, 3, 8);
        ctx.fillStyle = "#ecc94b";
        ctx.fillRect(28, 15 + bob, 1, 4);
      } else {
        // Recovery
        ctx.fillStyle = shirt;
        if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
        ctx.fillRect(15, 15 + bob, 6, 4);
        ctx.fillStyle = skin;
        ctx.fillRect(21, 15 + bob, 2, 4);
      }
    } else {
      let armY = 15 + bob;
      let armHeight = 7;
      if (isRunning) {
        armY += runCycle % 2 === 0 ? 1 : -1;
      }
      ctx.fillStyle = shirt;
      if (config.shirtStyle === "armor") ctx.fillStyle = "#a0aec0";
      ctx.fillRect(15, armY, 4, armHeight - 2);
      ctx.fillStyle = skin;
      ctx.fillRect(15, armY + armHeight - 2, 4, 2);
    }
  }

  // Layer 7: Pants / Skirt
  // y: 24 to 29
  ctx.fillStyle = pants;
  if (config.pantsStyle === "shorts") {
    ctx.fillRect(11, 24, 10, 2);
    ctx.fillStyle = skin; // skin showing
    ctx.fillRect(11, 26, 4, 3);
    ctx.fillRect(17, 26, 4, 3);
  } else if (config.pantsStyle === "skirt") {
    // Flared bottom
    ctx.fillRect(10, 24, 12, 4);
    ctx.fillStyle = pantsShadow;
    ctx.fillRect(10, 28, 12, 1);
  } else {
    // Normal pants
    ctx.fillRect(11, 24, 10, 5);
  }

  // Layer 8: Legs & Shoes
  // Shoes/feet on y: 29 to 31
  let leftLegOffset = 0;
  let rightLegOffset = 0;

  if (isRunning) {
    // Alternate foot lift
    if (runCycle === 0 || runCycle === 1) {
      leftLegOffset = -2; // left foot lifted
    } else {
      rightLegOffset = -2; // right foot lifted
    }
  }

  // Left Leg / Foot
  ctx.fillStyle = config.pantsStyle === "shorts" ? skin : pants;
  ctx.fillRect(11, 27 + leftLegOffset, 4, 3 - leftLegOffset);
  ctx.fillStyle = shoes;
  ctx.fillRect(11, 30 + leftLegOffset, 4, 2);

  // Right Leg / Foot
  ctx.fillStyle = config.pantsStyle === "shorts" ? skin : pants;
  ctx.fillRect(17, 27 + rightLegOffset, 4, 3 - rightLegOffset);
  ctx.fillStyle = shoes;
  ctx.fillRect(17, 30 + rightLegOffset, 4, 2);

  // Layer 9: Back cape overlay (drawn behind shoes/cape in up direction)
  if (direction === "up" && config.hasAccessory === "cape") {
    ctx.fillStyle = acc;
    ctx.fillRect(10, 15 + bob, 12, 12);
    ctx.fillStyle = accShadow;
    ctx.fillRect(11, 27 + bob, 10, 2);
  }
}

// Generates all frames for a character configuration
// Returns an array of frames containing the direction, action, frame index, and Base64 PNG image string.
export async function generateCharacterSprites(
  config: CharacterConfig
): Promise<import("../types").SpriteFrame[]> {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create canvas context");

  // Disable image smoothing for perfect pixel extraction
  ctx.imageSmoothingEnabled = false;

  const directions: Direction[] = ["down", "up", "left", "right"];
  const actions: { name: Action; frames: number }[] = [
    { name: "idle", frames: 2 },
    { name: "run", frames: 4 },
    { name: "attack", frames: 3 },
  ];

  const results: import("../types").SpriteFrame[] = [];

  for (const dir of directions) {
    for (const act of actions) {
      for (let f = 0; f < act.frames; f++) {
        drawCharacterFrame(ctx, config, dir, act.name, f);
        const dataUrl = canvas.toDataURL("image/png");
        results.push({
          direction: dir,
          action: act.name,
          frameIndex: f,
          dataUrl,
        });
      }
    }
  }

  return results;
}
