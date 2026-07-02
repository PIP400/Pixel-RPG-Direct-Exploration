import React, { useState, useEffect, useRef } from "react";
import { CharacterConfig, SpriteFrame, Direction, Action, Power } from "./types";
import { generateCharacterSprites, drawCharacterFrame } from "./utils/pixelDrawer";
import { createCharacterZip } from "./utils/zipHandler";
import { SAMPLE_CHARACTERS, SampleCharacter } from "./utils/samples";
import { getRandomThreePowers } from "./utils/powerGenerator";
import RpgGameWorld from "./components/RpgGameWorld";
import {
  Upload,
  Download,
  Sliders,
  Sparkles,
  Map,
  Play,
  RotateCcw,
  Palette,
  FileDown,
  Info,
  CheckCircle2,
} from "lucide-react";

export default function App() {
  // Initialize with the first sample character "Ignis" so the screen is immediately loaded and beautiful
  const [config, setConfig] = useState<CharacterConfig>(SAMPLE_CHARACTERS[0].config);
  const [frames, setFrames] = useState<SpriteFrame[]>([]);
  const [uploadedImage, setUploadedImage] = useState<string | null>(SAMPLE_CHARACTERS[0].imageUrl);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Power state
  const [availablePowers, setAvailablePowers] = useState<Power[]>([]);
  const [selectedPower, setSelectedPower] = useState<Power | null>(null);

  // Preview options
  const [previewDir, setPreviewDir] = useState<Direction>("down");
  const [previewFrameIdx, setPreviewFrameIdx] = useState<number>(0);

  // Game state map synchronization
  const [gameConfig, setGameConfig] = useState<CharacterConfig>(SAMPLE_CHARACTERS[0].config);
  const [gameFrames, setGameFrames] = useState<SpriteFrame[]>([]);

  // Trigger procedural generation whenever config changes
  useEffect(() => {
    async function updateSprites() {
      try {
        const generated = await generateCharacterSprites(config);
        setFrames(generated);

        // If game frames are empty, sync them with the first generated ones
        if (gameFrames.length === 0) {
          setGameFrames(generated);
        }
      } catch (e) {
        console.error("Failed to generate sprite frames:", e);
      }
    }
    updateSprites();
  }, [config]);

  // Generate random powers whenever config changes (new hero selected or created)
  useEffect(() => {
    const powers = getRandomThreePowers();
    setAvailablePowers(powers);
    setSelectedPower(powers[0]);
  }, [config]);

  // Keep an animation ticker for the previews
  useEffect(() => {
    const timer = setInterval(() => {
      setPreviewFrameIdx((prev) => (prev + 1) % 4);
    }, 150); // animate frames every 150ms
    return () => clearInterval(timer);
  }, []);

  // Handle source image file selection
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);
    setUploadError(null);

    // Convert file to Base64
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setUploadedImage(base64);
      await analyzeCharacterArt(base64);
    };
    reader.onerror = () => {
      setAnalyzing(false);
      setUploadError("Failed to read image file.");
    };
    reader.readAsDataURL(file);
  };

  // Select a preset sample character
  const handleSelectSample = (sample: SampleCharacter) => {
    setConfig(sample.config);
    setUploadedImage(sample.imageUrl);
    setUploadError(null);
  };

  // Call Express proxy API to analyze image with Gemini 3.5 Flash
  const analyzeCharacterArt = async (base64Image: string) => {
    setAnalyzing(true);
    setUploadError(null);
    try {
      const response = await fetch("/api/analyze-character", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ imageBase64: base64Image }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData?.error || "Gemini was unable to parse the image. Please try again.");
      }

      const characterData: CharacterConfig = await response.json();
      setConfig(characterData);
    } catch (err: any) {
      console.error(err);
      setUploadError(err?.message || "Communication failure. Check connection and api keys.");
    } finally {
      setAnalyzing(false);
    }
  };

  // Download ch1.zip
  const handleDownloadZip = async () => {
    try {
      const blob = await createCharacterZip(config, frames);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ch1.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("ZIP Generation error:", e);
      alert("Failed to build ch1.zip. Please check your browser specifications.");
    }
  };

  // Synergize imported characters from game map back to studio
  const handleImportedFromMap = (importedConfig: CharacterConfig, importedFrames: SpriteFrame[]) => {
    setConfig(importedConfig);
    setFrames(importedFrames);
    setGameConfig(importedConfig);
    setGameFrames(importedFrames);
  };

  // Sync current edited studio character to the playable game map instantly
  const handleSyncToMap = () => {
    setGameConfig(config);
    setGameFrames(frames);
    // Alert user briefly in game world dialogue
    const event = new CustomEvent("game-dialogue", { detail: `Spawned ${config.characterName} onto map!` });
    window.dispatchEvent(event);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/10 border border-indigo-500/30 rounded-2xl">
              <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Pixel RPG Character Studio
              </h1>
              <p className="text-xs text-slate-400">
                AI Art Analysis • Procedural Pixel Generator • 2D Map Tester
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-indigo-400 font-mono bg-indigo-950/40 border border-indigo-800/30 px-3 py-1.5 rounded-lg font-bold">
              Active Hero: {config ? config.characterName : "Adventurer"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-8">
        {/* Row 1: Source Upload & Preset Selection + AI Output Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Col 1: Upload and Presets (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5 bg-slate-900 border border-slate-850 p-6 rounded-3xl shadow-xl">
            <div>
              <h2 className="font-sans font-bold text-base text-white mb-1 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-400" />
                Upload Character Art
              </h2>
              <p className="text-xs text-slate-400">
                Upload a character drawing containing faces, hair, and body structure.
              </p>
            </div>

            {/* Drag & Drop Art Area */}
            <div className="relative border-2 border-dashed border-slate-800 hover:border-indigo-500/40 transition bg-slate-950/80 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[200px] group">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={analyzing}
              />
              {uploadedImage ? (
                <div className="relative flex flex-col items-center">
                  <img
                    src={uploadedImage}
                    alt="Uploaded character"
                    className="max-h-32 object-contain rounded-xl border border-slate-800 mb-2 shadow"
                  />
                  <span className="text-[11px] font-semibold text-slate-400 group-hover:text-indigo-400 transition-colors mb-2">
                    Click or drag to replace image
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setUploadedImage(null);
                      setUploadError(null);
                      // Reset to default character config
                      setConfig(SAMPLE_CHARACTERS[0].config);
                    }}
                    className="relative z-20 px-3 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-lg text-[10px] font-mono border border-rose-500/20 font-bold cursor-pointer transition-colors"
                  >
                    Remove Uploaded Art
                  </button>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 mb-2">
                    <Upload className="w-6 h-6 text-slate-400 group-hover:text-indigo-400 transition" />
                  </div>
                  <span className="text-xs font-bold text-slate-300">
                    Choose file or drag image here
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1 font-mono">
                    PNG, JPG or SVG
                  </span>
                </>
              )}

              {/* Loader Overlay */}
              {analyzing && (
                <div className="absolute inset-0 bg-slate-950/90 rounded-2xl flex flex-col items-center justify-center gap-3 backdrop-blur-sm">
                  <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <div>
                    <span className="text-sm font-bold text-white block">
                      Gemini Analyzing Art...
                    </span>
                    <span className="text-[11px] text-slate-400 block px-4 font-mono">
                      Extracting features, armor layers and hair palettes
                    </span>
                  </div>
                </div>
              )}
            </div>

            {uploadError && (
              <div className="p-3.5 bg-rose-950/30 border border-rose-500/20 text-rose-300 rounded-xl text-xs font-mono">
                ⚠️ {uploadError}
              </div>
            )}

            {/* Quick Presets Grid */}
            <div className="border-t border-slate-850 pt-4">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold block mb-2.5">
                Or Select a Preset Template
              </span>
              <div className="grid grid-cols-3 gap-3">
                {SAMPLE_CHARACTERS.map((char) => (
                  <button
                    key={char.id}
                    onClick={() => handleSelectSample(char)}
                    className={`flex flex-col items-center p-2.5 rounded-xl border transition text-center group cursor-pointer ${
                      config.characterName.includes(char.name.split(" ")[0])
                        ? "bg-indigo-600/10 border-indigo-500 text-white"
                        : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-850 flex items-center justify-center overflow-hidden mb-1.5 group-hover:scale-105 transition">
                      <img
                        src={char.imageUrl}
                        alt={char.name}
                        className="w-10 h-10 object-contain rounded"
                      />
                    </div>
                    <span className="text-[10px] font-bold truncate w-full">
                      {char.role}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Col 2: Interactive Spritesheet Anim Grid (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5 bg-slate-900 border border-slate-850 p-6 rounded-3xl shadow-xl justify-between">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div>
                <h2 className="font-sans font-bold text-base text-white mb-1 flex items-center gap-2">
                  <Palette className="w-5 h-5 text-indigo-400" />
                  Pixel Asset Preview & Animations
                </h2>
                <p className="text-xs text-slate-400">
                  Generated 32x32 spritesheets for idle and running. Use directions to isolate.
                </p>
              </div>

              {/* Mini Direction selector */}
              <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1 shrink-0">
                {(["down", "up", "left", "right"] as Direction[]).map((dir) => (
                  <button
                    key={dir}
                    onClick={() => setPreviewDir(dir)}
                    className={`text-[10px] font-mono px-2.5 py-1 rounded capitalize transition cursor-pointer ${
                      previewDir === dir
                        ? "bg-slate-800 text-white font-bold border border-slate-700"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview Stage */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
              {/* Idle Animation Card */}
              <div className="bg-slate-950/80 border border-slate-850 p-5 rounded-2xl flex flex-col items-center justify-center relative group">
                <span className="absolute top-3 left-3 text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-wider">
                  Idle Breath Anim
                </span>
                <div className="w-32 h-32 flex items-center justify-center bg-slate-950 border border-slate-850 rounded-xl relative overflow-hidden my-3">
                  {/* Procedural pixel zoom-in */}
                  <img
                    src={
                      frames.find(
                        (f) =>
                          f.action === "idle" &&
                          f.direction === previewDir &&
                          f.frameIndex === (previewFrameIdx % 2)
                      )?.dataUrl || ""
                    }
                    alt="Idle Anim Frame"
                    className="w-24 h-24 object-contain pixelated"
                    style={{ imageRendering: "pixelated" }}
                  />
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-slate-300">
                    Idle Loop
                  </span>
                  <span className="text-[10px] text-slate-500 block font-mono">
                    2 Frames • {previewDir} direction
                  </span>
                </div>
              </div>

              {/* Running Animation Card */}
              <div className="bg-slate-950/80 border border-slate-850 p-5 rounded-2xl flex flex-col items-center justify-center relative group">
                <span className="absolute top-3 left-3 text-[10px] font-mono text-indigo-400 uppercase font-bold tracking-wider">
                  Running Cycle Anim
                </span>
                <div className="w-32 h-32 flex items-center justify-center bg-slate-950 border border-slate-850 rounded-xl relative overflow-hidden my-3">
                  <img
                    src={
                      frames.find(
                        (f) =>
                          f.action === "run" &&
                          f.direction === previewDir &&
                          f.frameIndex === previewFrameIdx
                      )?.dataUrl || ""
                    }
                    alt="Run Anim Frame"
                    className="w-24 h-24 object-contain pixelated"
                    style={{ imageRendering: "pixelated" }}
                  />
                </div>
                <div className="text-center">
                  <span className="text-xs font-bold text-slate-300">
                    Running Loop
                  </span>
                  <span className="text-[10px] text-slate-500 block font-mono">
                    4 Frames • {previewDir} direction
                  </span>
                </div>
              </div>
            </div>

            {/* Mystic Powers Converted (Choose 1) */}
            <div className="border-t border-slate-850 pt-4 mt-1">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-2.5 font-mono">
                🔮 CONVERTED MYSTICAL POWERS (CHOOSE 1 FOR ACTION KEY: [Z])
              </span>
              <div className="grid grid-cols-3 gap-3">
                {availablePowers.map((pow) => {
                  const isSelected = selectedPower?.id === pow.id;
                  return (
                    <div
                      key={pow.id}
                      onClick={() => setSelectedPower(pow)}
                      className={`relative flex flex-col p-3 rounded-xl border transition-all cursor-pointer group select-none ${
                        isSelected
                          ? "bg-indigo-600/10 border-indigo-500 text-white shadow-lg shadow-indigo-500/5"
                          : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <div
                          className="w-2.5 h-2.5 rounded-full animate-pulse shrink-0"
                          style={{ backgroundColor: pow.color }}
                        />
                        <span className="text-[11px] font-bold truncate text-slate-200">
                          {pow.name}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 leading-normal line-clamp-2 h-6 group-hover:text-slate-400 transition-colors">
                        {pow.description}
                      </p>

                      <div className="mt-1.5 flex items-center justify-between text-[8px] font-mono border-t border-slate-900 pt-1 text-slate-500">
                        <span>CD: {pow.cooldown}s</span>
                        <span>DMG: {pow.damage}</span>
                        <span className="capitalize">{pow.aoe} AoE</span>
                      </div>

                      {/* Tooltip on Hover */}
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-52 bg-slate-950 border border-slate-850 p-2.5 rounded-lg shadow-2xl text-left z-50 pointer-events-none transition-all">
                        <div className="flex items-center gap-1.5 mb-1 border-b border-slate-900 pb-1">
                          <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: pow.color }} />
                          <span className="text-[10px] font-bold text-white">{pow.name}</span>
                          <span className="text-[8px] text-indigo-400 font-mono ml-auto uppercase">{pow.type}</span>
                        </div>
                        <p className="text-[9px] text-slate-300 leading-normal mb-1.5">
                          {pow.description}
                        </p>
                        <div className="grid grid-cols-3 gap-1 text-[8px] font-mono text-center">
                          <div className="bg-slate-900 p-1 rounded">
                            <span className="text-slate-500 block text-[7px]">CD</span>
                            <span className="text-amber-400 font-bold">{pow.cooldown}s</span>
                          </div>
                          <div className="bg-slate-900 p-1 rounded">
                            <span className="text-slate-500 block text-[7px]">DMG</span>
                            <span className="text-rose-400 font-bold">{pow.damage}</span>
                          </div>
                          <div className="bg-slate-900 p-1 rounded">
                            <span className="text-slate-500 block text-[7px]">AOE</span>
                            <span className="text-emerald-400 font-bold capitalize">{pow.aoe}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action controls row */}
            <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-950 p-4 rounded-xl border border-slate-850">
              <div className="flex-1">
                <span className="text-xs font-bold text-white block mb-0.5">
                  Spawn character on RPG Map
                </span>
                <span className="text-[11px] text-slate-400 leading-relaxed block">
                  Instantly teleport your active pixel adventurer onto the playable RPG stage below.
                </span>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={handleSyncToMap}
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg text-xs transition cursor-pointer shadow-md shadow-indigo-600/10"
                >
                  <Play className="w-3.5 h-3.5 animate-pulse" />
                  Spawn on Map
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Live RPG Map Simulator */}
        <RpgGameWorld
          currentConfig={gameConfig}
          currentFrames={gameFrames}
          onImportCharacter={handleImportedFromMap}
          selectedPower={selectedPower}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 justify-center md:justify-start">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Designed for HTML5 game integration. Assets conform to traditional 4-directional tilesets.
            </span>
          </div>
          <span>Pixel RPG Studio V1 • Built with React & Gemini</span>
        </div>
      </footer>
    </div>
  );
}
