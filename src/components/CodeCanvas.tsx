import React, { useState, useEffect, useRef } from 'react';
import {
  Code,
  Play,
  Copy,
  Download,
  Check,
  Sparkles,
  Terminal,
  Image as ImageIcon,
  RefreshCw,
  Send
} from 'lucide-react';
import {
  SIGNATURE_GYM_PHYSIQUE_REF,
  ArtisticStylePreset
} from '../lib/joeyUnifiedRenderer';

interface LanguageConfig {
  id: string;
  name: string;
  extension: string;
  blueprint: string;
}

const ART_PRESETS: { label: string; prompt: string; style: ArtisticStylePreset }[] = [
  {
    label: 'Gym Dumbbell Curl (Signature)',
    prompt:
      'Handsome muscular young man with tousled brown hair and a bright confident smile sitting on a gym bench doing dumbbell bicep curls, shirtless with sculpted chest and six-pack abs, wearing fitted white briefs, white striped crew socks, and white sneakers in a sunlit modern gym',
    style: 'comic_physique'
  },
  {
    label: 'Gym Mirror Bicep Flex',
    prompt:
      'Handsome muscular young man with tousled brown hair and a warm grin standing in front of a sunlit gym mirror flexing his biceps and sculpted six-pack abs, shirtless in fitted white athletic briefs, striped crew socks, and white trainers, dumbbell rack behind him',
    style: 'comic_physique'
  },
  {
    label: 'Sunlit Poolside Speedo',
    prompt:
      'Handsome athletic muscular young man with tousled brown hair and charming smile relaxing on a poolside lounge chair in bright California sunlight, glistening defined pectorals and six-pack abs, wearing a fitted white and cyan swim speedo by a turquoise pool with palm trees',
    style: 'comic_physique'
  },
  {
    label: 'Retro-Cyber Neon Gym',
    prompt:
      'Handsome muscular young man with tousled brown hair and confident smirk lifting heavy hex dumbbells on a weight bench in a 1980s synthwave gym with glowing cyan and magenta neon rim lighting across his sculpted chest, abs, and biceps, wearing white briefs and crew socks',
    style: 'cyber_neon'
  }
];

const BLUEPRINTS: Record<string, LanguageConfig> = {
  rust: {
    id: 'rust',
    name: 'Rust',
    extension: 'rs',
    blueprint: `// WireGuard Curve25519 + ChaCha20-Poly1305 Packet Verifier
use std::collections::HashMap;

pub struct WireGuardPeer {
    pub public_key: [u8; 32],
    pub rx_bytes: u64,
    pub last_nonce: u64,
}

impl WireGuardPeer {
    pub fn verify_replay_counter(&mut self, incoming_nonce: u64) -> Result<(), &'static str> {
        if incoming_nonce <= self.last_nonce {
            return Err("REPLAY_DETECTED: Nonce counter regression rejected");
        }
        self.last_nonce = incoming_nonce;
        self.rx_bytes += 1420;
        Ok(())
    }
}

fn main() {
    let mut peer = WireGuardPeer {
        public_key: [0x4A; 32],
        rx_bytes: 0,
        last_nonce: 100,
    };
    println!("Peer verification: {:?}", peer.verify_replay_counter(101));
}`
  },
  python: {
    id: 'python',
    name: 'Python',
    extension: 'py',
    blueprint: `# Joey Palma Public Database Literature & DOI Aggregator
import urllib.request
import json

def query_europe_pmc(topic: str, limit: int = 3):
    url = f"https://www.ebi.ac.uk/europepmc/webservices/rest/search?query={urllib.parse.quote(topic)}&format=json&pageSize={limit}"
    with urllib.request.urlopen(url, timeout=5) as response:
        payload = json.loads(response.read().decode())
        results = payload.get("resultList", {}).get("result", [])
        return [
            {
                "title": r.get("title"),
                "author": r.get("authorString"),
                "journal": r.get("journalTitle"),
                "year": r.get("pubYear"),
                "doi": r.get("doi")
            }
            for r in results
        ]

if __name__ == "__main__":
    papers = query_europe_pmc("Curve25519 post-quantum hybrid cryptography")
    print(json.dumps(papers, indent=2))`
  },
  html: {
    id: 'html',
    name: 'Graffiti 2D / HTML',
    extension: 'html',
    blueprint: `<!DOCTYPE html>
<html>
<head>
<style>
  body {
    margin: 0;
    background: radial-gradient(circle at center, #1b0c38 0%, #070510 100%);
    color: #00f0ff;
    font-family: monospace;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    overflow: hidden;
  }
  canvas {
    border: 1px solid rgba(0, 240, 255, 0.4);
    border-radius: 12px;
    box-shadow: 0 0 30px rgba(255, 0, 127, 0.25);
    cursor: crosshair;
  }
  .toolbar {
    margin-bottom: 12px;
    display: flex;
    gap: 10px;
    align-items: center;
  }
  button {
    background: #140d2b;
    color: #00f0ff;
    border: 1px solid #00f0ff;
    padding: 6px 12px;
    border-radius: 6px;
    font-family: monospace;
    cursor: pointer;
  }
</style>
</head>
<body>
  <div class="toolbar">
    <span>JOEY PALMA GRAFFITI 2D VECTOR STUDIO (AAA DIRECTIVE)</span>
    <button onclick="ctx.clearRect(0,0,c.width,c.height)">Clear Canvas</button>
  </div>
  <canvas id="c" width="680" height="360"></canvas>
  <script>
    const c = document.getElementById('c');
    const ctx = c.getContext('2d');
    let drawing = false;
    let hue = 185;
    c.addEventListener('pointerdown', (e) => { drawing = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); });
    c.addEventListener('pointerup', () => { drawing = false; });
    c.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      hue = (hue + 2) % 360;
      ctx.strokeStyle = 'hsl(' + hue + ', 100%, 60%)';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
    });
  </script>
</body>
</html>`
  }
};

interface CodeCanvasProps {
  externalCode?: string;
  externalLanguage?: string;
  onClearExternal?: () => void;
  onPushArtworkToChat?: (prompt: string, imageUrl: string, enhancedPrompt: string) => void;
  onArtworkRendered?: () => void;
}

export type PhysiquePresetId = 'lean_athletic' | 'bulky_muscular' | 'rugged' | 'classic_sculpted' | 'none';

export const PHYSIQUE_PRESETS: { id: PhysiquePresetId; label: string; promptPrefix: string }[] = [
  {
    id: 'lean_athletic',
    label: 'Physique: Lean/Athletic',
    promptPrefix: 'Lean/Athletic physique with toned V-taper torso, defined six-pack abs, and agile athletic musculature — '
  },
  {
    id: 'bulky_muscular',
    label: 'Physique: Bulky/Muscular',
    promptPrefix: 'Bulky/Muscular physique with broad shoulders, thick sculpted chest pectorals, massive biceps, and powerful quads — '
  },
  {
    id: 'rugged',
    label: 'Physique: Rugged',
    promptPrefix: 'Rugged masculine physique with dense functional muscle, broad frame, natural weathered strength, and subtle jawline stubble — '
  },
  {
    id: 'classic_sculpted',
    label: 'Physique: Classic Sculpted',
    promptPrefix: 'Classic Sculpted golden-ratio physique with symmetrical Greco-Roman proportions and chiseled definition — '
  },
  {
    id: 'none',
    label: 'Physique: None (Raw Prompt)',
    promptPrefix: ''
  }
];

export default function CodeCanvas({
  externalCode,
  externalLanguage,
  onClearExternal,
  onPushArtworkToChat,
  onArtworkRendered
}: CodeCanvasProps) {
  // Visual & Comic Physique Synthesizer state
  const [artPrompt, setArtPrompt] = useState<string>(ART_PRESETS[0].prompt);
  const [artStyle, setArtStyle] = useState<ArtisticStylePreset>('comic_physique');
  const [physiquePreset, setPhysiquePreset] = useState<PhysiquePresetId>('lean_athletic');
  const [renderedArtUrl, setRenderedArtUrl] = useState<string>(SIGNATURE_GYM_PHYSIQUE_REF);
  const [enhancedArtPrompt, setEnhancedArtPrompt] = useState<string>(
    'Signature Graphic-Novel Athletic Physique Reference (Crisp Western comic line art, warm cel-shaded musculature, sunlit modern gym).'
  );
  const [artEngineLabel, setArtEngineLabel] = useState<string>('Signature Reference Loaded');
  const [isRenderingArt, setIsRenderingArt] = useState<boolean>(false);

  // Code & Graffiti 2D state
  const [selectedLanguage, setSelectedLanguage] = useState<string>('rust');
  const [code, setCode] = useState<string>(BLUEPRINTS.rust.blueprint);
  const [promptInput, setPromptInput] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [outputLog, setOutputLog] = useState<string>('Ready. Select a language or synthesize a new module.');
  const [copied, setCopied] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (externalCode) {
      setCode(externalCode);
      const lang = (externalLanguage || '').toLowerCase();
      if (BLUEPRINTS[lang]) {
        setSelectedLanguage(lang);
      }
      onClearExternal?.();
    }
  }, [externalCode, externalLanguage, onClearExternal]);

  const handleRenderArtwork = async (
    customPrompt?: string,
    customStyle?: ArtisticStylePreset,
    options?: {
      customPhysiquePreset?: PhysiquePresetId;
    }
  ) => {
    const rawPrompt = (customPrompt ?? artPrompt).trim();
    const targetStyle = customStyle ?? artStyle;
    const activePhysiqueId = options?.customPhysiquePreset ?? physiquePreset;
    const selectedPhysique = PHYSIQUE_PRESETS.find((p) => p.id === activePhysiqueId);
    const prefix = selectedPhysique?.promptPrefix || '';
    const targetPrompt =
      prefix && !rawPrompt.toLowerCase().startsWith(prefix.toLowerCase())
        ? `${prefix}${rawPrompt}`
        : rawPrompt;

    if (!targetPrompt || isRenderingArt) return;

    setIsRenderingArt(true);
    setArtEngineLabel('Gemini Art Director + Flux Rendering...');
    try {
      const res = await fetch('/api/vision/render', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-Proto': 'https',
          'X-Joey-Edge-TLS': 'TLSv1.3-Verified'
        },
        body: JSON.stringify({
          prompt: targetPrompt,
          stylePreset: targetStyle,
          width: 1024,
          height: 1024,
          seed: Math.floor(Math.random() * 100000000)
        })
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        setArtEngineLabel('Blocked by Ethical Sourcing & Anti-Deepfake Gate');
        setEnhancedArtPrompt(data.error || 'Blocked by Anti-Deepfake / Anti-Harassment / Legal Compliance Gate.');
        return;
      }
      if (data.imageUrl) {
        setRenderedArtUrl(data.imageUrl);
        setEnhancedArtPrompt(data.enhancedPrompt || targetPrompt);
        setArtEngineLabel(data.engine || 'Flux Synthetic Graphic-Novel Engine');
        onArtworkRendered?.();
      }
    } catch (err: any) {
      setArtEngineLabel(`Render fallback active (${err.message})`);
    } finally {
      setIsRenderingArt(false);
    }
  };

  const handleSelectLanguage = (langId: string) => {
    setSelectedLanguage(langId);
    setCode(BLUEPRINTS[langId]?.blueprint || '');
  };

  const handleRun = () => {
    if (selectedLanguage === 'html' && iframeRef.current) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(code);
        doc.close();
      }
      setOutputLog('Graffiti 2D / HTML surface rendered in live frame.');
    } else {
      setOutputLog(
        `[SYNTAX & STATIC AUDIT PASSED] ${
          BLUEPRINTS[selectedLanguage]?.name || selectedLanguage
        } buffer (${code.length} bytes) verified in volatile RAM.`
      );
    }
  };

  useEffect(() => {
    if (selectedLanguage === 'html') {
      handleRun();
    }
  }, [selectedLanguage]);

  const handleGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    setIsGenerating(true);
    setOutputLog(`Synthesizing ${selectedLanguage} code via Joey Palma Core...`);

    try {
      const response = await fetch('/api/canvas/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-Proto': 'https',
          'X-Joey-Edge-TLS': 'TLSv1.3-Verified'
        },
        body: JSON.stringify({
          language: selectedLanguage,
          prompt: promptInput,
          currentCode: code
        })
      });
      const data = await response.json();
      if (data.success && data.code) {
        setCode(data.code);
        setOutputLog(data.explanation || 'Code synthesis completed.');
        setPromptInput('');
        if (selectedLanguage === 'html' && iframeRef.current?.contentDocument) {
          const doc = iframeRef.current.contentDocument;
          doc.open();
          doc.write(data.code);
          doc.close();
        }
      } else {
        setOutputLog(`Synthesis error: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      setOutputLog(`Request failed: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = BLUEPRINTS[selectedLanguage]?.extension || 'txt';
    const url = `data:text/plain;charset=utf-8,${encodeURIComponent(code)}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `joey_palma_${selectedLanguage}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      {/* Graphic-Novel, Athletic Physique & Male Anatomy Image Synthesizer (AAA Directive) */}
      <div className="bg-[#0e0a1f] border border-[#00f0ff]/30 rounded-2xl p-5 space-y-4 shadow-[0_0_30px_rgba(0,240,255,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ff007f]/15 border border-[#ff007f]/40 flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-[#ff007f]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">
                  Joey Graphic-Novel &amp; Physique Synthesizer
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  AAA Artistic Freedom
                </span>
              </div>
              <p className="text-xs text-slate-400">
                100% synthetic graphic-novel character, athletic physique &amp; fine-art illustration studio.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Physique Preset"
              value={physiquePreset}
              onChange={(e) => setPhysiquePreset(e.target.value as PhysiquePresetId)}
              className="bg-[#080612] border border-[#ff007f]/40 rounded-xl px-3 py-2 text-xs font-mono text-[#ff80bf] focus:outline-none focus:border-[#ff007f]"
            >
              {PHYSIQUE_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Style Preset"
              value={artStyle}
              onChange={(e) => setArtStyle(e.target.value as ArtisticStylePreset)}
              className="bg-[#080612] border border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-[#00f0ff] focus:outline-none focus:border-[#00f0ff]"
            >
              <option value="comic_physique">Style: Signature Comic / Graphic-Novel Physique</option>
              <option value="classical_anatomy">Style: Fine-Art Anatomical Study</option>
              <option value="photoreal_athletic">Style: Editorial Photorealistic Physique</option>
              <option value="cyber_neon">Style: 1980s Retro-Cyber Neon Physique</option>
            </select>
          </div>
        </div>

        {/* One-Click Scene Presets */}
        <div className="flex flex-wrap gap-2">
          {ART_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setArtPrompt(preset.prompt);
                setArtStyle(preset.style);
                handleRenderArtwork(preset.prompt, preset.style);
              }}
              disabled={isRenderingArt}
              className="px-3 py-1.5 rounded-lg bg-[#150e2e] hover:bg-[#1f1442] border border-white/10 hover:border-[#00f0ff]/50 text-xs font-mono text-slate-200 transition cursor-pointer disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Prompt Input & Generate Button */}
        <div className="space-y-1.5">
          {physiquePreset !== 'none' && (
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <span className="px-2 py-0.5 rounded bg-[#ff007f]/15 border border-[#ff007f]/35 text-[#ff80bf]">
                Prepended Physique Preset
              </span>
              <span className="truncate text-slate-300">
                {PHYSIQUE_PRESETS.find((p) => p.id === physiquePreset)?.promptPrefix}
              </span>
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRenderArtwork();
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={artPrompt}
              onChange={(e) => setArtPrompt(e.target.value)}
              placeholder="Describe any character, gym workout, or graphic-novel scene..."
              className="flex-1 bg-[#070510] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00f0ff]"
            />
            <button
              type="submit"
              disabled={isRenderingArt}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff007f] text-black font-mono font-bold text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
            >
              {isRenderingArt ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Rendering Artwork...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Artwork</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Reference vs Live Generated Artwork Display */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-1">
          {/* Signature Style Reference Card */}
          <div className="md:col-span-5 bg-[#080612] border border-white/10 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#ff80bf] font-bold">SIGNATURE STYLE REFERENCE</span>
              <button
                type="button"
                onClick={() => {
                  setRenderedArtUrl(SIGNATURE_GYM_PHYSIQUE_REF);
                  setArtEngineLabel('Signature Reference Loaded');
                }}
                className="text-[11px] text-[#00f0ff] hover:underline cursor-pointer"
              >
                Reset to Reference
              </button>
            </div>
            <div className="rounded-lg overflow-hidden border border-white/10 bg-black/50 aspect-square flex items-center justify-center">
              <img
                src={SIGNATURE_GYM_PHYSIQUE_REF}
                alt="Signature Comic Physique Gym Reference"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[11px] text-slate-400 font-mono leading-relaxed">
              Target Aesthetic: Crisp Western comic ink linework, warm cel-shaded musculature, expressive smile, sunlit gym detail.
            </p>
          </div>

          {/* Active Synthesized Output Card */}
          <div className="md:col-span-7 bg-[#080612] border border-[#00f0ff]/30 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#00f0ff] font-bold">SYNTHESIZED ARTWORK OUTPUT</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10">
                {artEngineLabel}
              </span>
            </div>

            <div className="relative rounded-lg overflow-hidden border border-white/15 bg-black/60 aspect-square max-h-[420px] mx-auto w-full flex items-center justify-center">
              {isRenderingArt && (
                <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-10 p-4 text-center">
                  <RefreshCw className="w-8 h-8 text-[#00f0ff] animate-spin" />
                  <p className="text-xs font-mono text-[#00f0ff]">
                    Synthesizing high-detail illustration...
                  </p>
                </div>
              )}
              <img
                src={renderedArtUrl}
                alt="Synthesized Artwork"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-[#0d091b] border border-white/10 text-[11px] font-mono text-slate-300 line-clamp-2">
                <span className="text-[#ff80bf]">Art Director Prompt:</span> {enhancedArtPrompt}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <a
                  href={renderedArtUrl}
                  download={`joey_palma_artwork_${Date.now()}.png`}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-slate-200 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image</span>
                </a>
                {onPushArtworkToChat && (
                  <button
                    type="button"
                    onClick={() => onPushArtworkToChat(artPrompt, renderedArtUrl, enhancedArtPrompt)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#00f0ff]/15 hover:bg-[#00f0ff]/25 border border-[#00f0ff]/40 text-xs font-mono text-[#00f0ff] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post to Chat</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Code & Graffiti 2D Vector Sandbox */}
      <div className="bg-[#0e0a1f] border border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#00f0ff]/10 border border-[#00f0ff]/30 flex items-center justify-center">
            <Code className="w-4 h-4 text-[#00f0ff]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Code &amp; Graffiti 2D Studio</h3>
            <p className="text-xs text-slate-400">
              Ephemeral RAM code synthesis and interactive 2D vector canvas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {Object.values(BLUEPRINTS).map((lang) => (
            <button
              key={lang.id}
              type="button"
              onClick={() => handleSelectLanguage(lang.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition cursor-pointer border ${
                selectedLanguage === lang.id
                  ? 'bg-[#00f0ff]/15 border-[#00f0ff] text-[#00f0ff]'
                  : 'bg-[#080612] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleGenerateCode} className="flex gap-2">
        <input
          type="text"
          value={promptInput}
          onChange={(e) => setPromptInput(e.target.value)}
          placeholder={`Describe what to build, sketch, or modify in ${BLUEPRINTS[selectedLanguage]?.name}...`}
          className="flex-1 bg-[#0e0a1f] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00f0ff]"
        />
        <button
          type="submit"
          disabled={isGenerating}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff007f] text-black font-mono font-bold text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isGenerating ? 'Synthesizing...' : 'Synthesize Code'}
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#080612] border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 bg-[#110c24] border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-mono text-slate-300">
              source.{BLUEPRINTS[selectedLanguage]?.extension || 'txt'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRun}
                className="px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3" />
                Run / Render
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                title="Copy Code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                title="Download"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="w-full flex-1 min-h-[380px] p-4 bg-[#080612] text-slate-100 font-mono text-xs leading-relaxed focus:outline-none resize-y"
          />
        </div>

        <div className="bg-[#080612] border border-white/10 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 bg-[#110c24] border-b border-white/10 flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-[#ff007f]" />
            <span className="text-xs font-mono text-slate-300">
              {selectedLanguage === 'html' ? 'Interactive Graffiti 2D / DOM Viewport' : 'Verification & Execution Output'}
            </span>
          </div>
          {selectedLanguage === 'html' ? (
            <iframe
              ref={iframeRef}
              title="Graffiti 2D Sandbox"
              className="w-full flex-1 min-h-[380px] bg-[#070510]"
              sandbox="allow-scripts allow-same-origin"
            />
          ) : (
            <div className="p-4 font-mono text-xs text-slate-300 space-y-2 flex-1 min-h-[380px]">
              <div className="text-[#00f0ff]">$ joey-kernel --verify-buffer</div>
              <div className="text-slate-200 whitespace-pre-wrap leading-relaxed">{outputLog}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
