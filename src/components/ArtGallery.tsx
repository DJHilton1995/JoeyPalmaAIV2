import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  X,
  Copy,
  Check,
  Maximize2,
  Send,
  SlidersHorizontal
} from 'lucide-react';
import { ArtisticStylePreset } from '../lib/joeyUnifiedRenderer';

export interface GalleryArtworkItem {
  id: string;
  imageUrl: string;
  prompt: string;
  enhancedPrompt: string;
  stylePreset: ArtisticStylePreset;
  category: string;
  label: string;
  engine: string;
  createdAt: string;
}

interface ArtGalleryProps {
  items: GalleryArtworkItem[];
  isLoading?: boolean;
  onRefresh: () => void;
  onGenerateNew: (prompt: string, stylePreset: ArtisticStylePreset) => Promise<GalleryArtworkItem | null>;
  onRepromptInChat: (prompt: string) => void;
}

const STYLE_LABELS: Record<ArtisticStylePreset, string> = {
  comic_physique: 'Comic / Graphic-Novel Physique',
  photoreal_athletic: 'Editorial Photorealistic',
  cyber_neon: 'Retro-Cyber Neon',
  classical_anatomy: 'AAA Classical Anatomy',
  anatomical_sketch: 'AAA Male Penis & Anatomy Sketch'
};

export default function ArtGallery({
  items,
  isLoading,
  onRefresh,
  onGenerateNew,
  onRepromptInChat
}: ArtGalleryProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | ArtisticStylePreset>('all');
  const [quickPrompt, setQuickPrompt] = useState<string>('');
  const [quickStyle, setQuickStyle] = useState<ArtisticStylePreset>('comic_physique');
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);

  // Active Modal Item & Re-Prompt State
  const [selectedItem, setSelectedItem] = useState<GalleryArtworkItem | null>(null);
  const [modalRepromptText, setModalRepromptText] = useState<string>('');
  const [modalRepromptStyle, setModalRepromptStyle] = useState<ArtisticStylePreset>('comic_physique');
  const [isModalRegenerating, setIsModalRegenerating] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems =
    selectedFilter === 'all'
      ? items
      : items.filter((item) => item.stylePreset === selectedFilter);

  const openModal = (item: GalleryArtworkItem) => {
    setSelectedItem(item);
    setModalRepromptText(item.prompt);
    setModalRepromptStyle(item.stylePreset || 'comic_physique');
  };

  const handleDownloadImage = (item: GalleryArtworkItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const link = document.createElement('a');
    link.href = item.imageUrl;
    const ext = item.imageUrl.startsWith('data:image/webp')
      ? 'webp'
      : item.imageUrl.startsWith('data:image/jpeg')
      ? 'jpg'
      : 'png';
    link.download = `joey_palma_${item.id}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyPrompt = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleQuickGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim() || isSynthesizing) return;
    setIsSynthesizing(true);
    try {
      const created = await onGenerateNew(quickPrompt.trim(), quickStyle);
      setQuickPrompt('');
      if (created) {
        openModal(created);
      }
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleModalRepromptGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalRepromptText.trim() || isModalRegenerating) return;
    setIsModalRegenerating(true);
    try {
      const created = await onGenerateNew(modalRepromptText.trim(), modalRepromptStyle);
      if (created) {
        setSelectedItem(created);
        setModalRepromptText(created.prompt);
      }
    } finally {
      setIsModalRegenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Synthesis Composer */}
      <div className="bg-[#0e0a1f] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight font-['Roboto',sans-serif]">
              Joey Image Library
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1 font-mono">
              <span>{items.length} images created with Joey</span>
              <span aria-hidden="true">·</span>
              <span>Visual Library Collection</span>
              <span aria-hidden="true">·</span>
              <span>Click any image to inspect, download, or re-prompt</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#00f0ff] ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync Library</span>
          </button>
        </div>

        {/* Direct Library Synthesis Bar */}
        <form onSubmit={handleQuickGenerate} className="flex flex-col md:flex-row gap-2.5 pt-1">
          <input
            type="text"
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
            placeholder="Create a new image directly into your Image Library..."
            className="flex-1 bg-[#070510] border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00f0ff]"
          />
          <select
            value={quickStyle}
            onChange={(e) => setQuickStyle(e.target.value as ArtisticStylePreset)}
            className="bg-[#070510] border border-white/15 rounded-xl px-3 py-2.5 text-xs font-mono text-[#00f0ff] focus:outline-none focus:border-[#00f0ff]"
          >
            <option value="comic_physique">Style: Comic / Graphic-Novel Physique</option>
            <option value="photoreal_athletic">Style: Editorial Photorealistic</option>
            <option value="cyber_neon">Style: Retro-Cyber Neon</option>
            <option value="classical_anatomy">Style: AAA Classical Anatomy</option>
            <option value="anatomical_sketch">Style: Male Penis &amp; Anatomy Sketch</option>
          </select>
          <button
            type="submit"
            disabled={isSynthesizing || !quickPrompt.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff007f] text-black font-mono font-bold text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 shrink-0"
          >
            {isSynthesizing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Rendering...</span>
              </>
            ) : (
              <span>Generate into Gallery</span>
            )}
          </button>
        </form>

        {/* Interactive Style Filter Segmented Control */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#00f0ff]" />
            <span>Filter by Style:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070510] rounded-xl border border-white/10">
            {(
              [
                { id: 'all', label: `All (${items.length})` },
                { id: 'comic_physique', label: 'Comic Physique' },
                { id: 'cyber_neon', label: 'Retro-Cyber Neon' },
                { id: 'photoreal_athletic', label: 'Photorealistic' },
                { id: 'classical_anatomy', label: 'Classical Anatomy' },
                { id: 'anatomical_sketch', label: 'Penis & Anatomy Sketch' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg transition cursor-pointer ${
                  selectedFilter === tab.id
                    ? 'bg-[#00f0ff]/20 text-white font-semibold border border-[#00f0ff]/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Responsive Artwork Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-[#0e0a1f] border border-white/10 rounded-2xl p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-white">No artworks match the selected filter.</p>
          <p className="text-xs text-slate-400 font-mono">
            Generate a new illustration above or switch the style filter back to All.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => openModal(item)}
              className="group bg-[#0e0a1f] border border-white/10 hover:border-[#00f0ff]/50 rounded-2xl overflow-hidden flex flex-col transition cursor-pointer shadow-lg"
            >
              {/* Artwork Preview */}
              <div className="relative aspect-square bg-[#070510] overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.prompt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070510]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end justify-between p-3.5">
                  <span className="text-xs font-mono text-[#00f0ff] flex items-center gap-1.5 font-semibold">
                    <Maximize2 className="w-3.5 h-3.5" />
                    Inspect & Re-Prompt
                  </span>
                  <button
                    type="button"
                    onClick={(e) => handleDownloadImage(item, e)}
                    className="p-2 rounded-lg bg-black/70 hover:bg-black text-white border border-white/20 transition cursor-pointer"
                    title="Download Artwork"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Card Body with Unboxed Metadata */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 truncate">
                    <span className="text-[#00f0ff]">{STYLE_LABELS[item.stylePreset] || 'Comic Physique'}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-100 font-medium line-clamp-2 leading-relaxed">
                    {item.prompt}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-xs font-mono">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openModal(item);
                    }}
                    className="text-[#ff80bf] hover:underline cursor-pointer"
                  >
                    Re-Prompt / Variation
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDownloadImage(item, e)}
                    className="text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full-Detail Artwork Inspection & Re-Prompt Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-[#0d091c] border border-[#00f0ff]/40 rounded-2xl max-w-4xl w-full overflow-hidden shadow-[0_0_50px_rgba(0,240,255,0.2)] my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#130d29] border-b border-white/10 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">
                  {selectedItem.label || 'Synthesized Graphic-Novel Physique Artwork'}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400 mt-0.5">
                  <span className="text-[#00f0ff]">
                    {STYLE_LABELS[selectedItem.stylePreset] || 'Comic Physique'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedItem.engine}</span>
                  <span aria-hidden="true">·</span>
                  <span>{new Date(selectedItem.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6">
              {/* Left: High-Resolution Artwork */}
              <div className="md:col-span-6 flex flex-col justify-between space-y-3">
                <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black/70 aspect-square flex items-center justify-center">
                  {isModalRegenerating && (
                    <div className="absolute inset-0 bg-black/75 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-3 p-4 text-center">
                      <RefreshCw className="w-8 h-8 text-[#00f0ff] animate-spin" />
                      <span className="text-xs font-mono text-[#00f0ff]">
                        Synthesizing new variation from re-prompt...
                      </span>
                    </div>
                  )}
                  <img
                    src={selectedItem.imageUrl}
                    alt={selectedItem.prompt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDownloadImage(selectedItem)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono font-semibold text-white flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#00f0ff]" />
                    <span>Download High-Res</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(selectedItem.prompt, selectedItem.id)}
                    className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedId === selectedItem.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Prompt</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right: Prompt Details & Interactive Re-Prompt Studio */}
              <div className="md:col-span-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="bg-[#070510] border border-white/10 rounded-xl p-3.5 space-y-1.5">
                    <div className="text-[11px] font-mono text-slate-400">Original User Prompt</div>
                    <p className="text-xs text-white leading-relaxed">{selectedItem.prompt}</p>
                  </div>

                  <div className="bg-[#070510] border border-white/10 rounded-xl p-3.5 space-y-1.5">
                    <div className="text-[11px] font-mono text-[#ff80bf]">
                      Gemini Art Director Enhanced Prompt
                    </div>
                    <p className="text-xs text-slate-300 font-mono leading-relaxed max-h-28 overflow-y-auto">
                      {selectedItem.enhancedPrompt}
                    </p>
                  </div>
                </div>

                {/* Re-Prompt Form */}
                <form
                  onSubmit={handleModalRepromptGenerate}
                  className="bg-[#120c26] border border-[#00f0ff]/30 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white">
                      Re-Prompt or Customize Scene
                    </label>
                    <span className="text-[11px] font-mono text-[#00f0ff]">Live Synthesis</span>
                  </div>

                  <textarea
                    rows={3}
                    value={modalRepromptText}
                    onChange={(e) => setModalRepromptText(e.target.value)}
                    placeholder="Edit the prompt to change the pose, outfit, setting, or lighting..."
                    className="w-full bg-[#070510] border border-white/15 rounded-lg p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00f0ff] resize-none"
                  />

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-slate-400 block">
                      Target Visual Style
                    </label>
                    <select
                      value={modalRepromptStyle}
                      onChange={(e) => setModalRepromptStyle(e.target.value as ArtisticStylePreset)}
                      className="w-full bg-[#070510] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono text-[#00f0ff] focus:outline-none focus:border-[#00f0ff]"
                    >
                      <option value="comic_physique">Comic / Graphic-Novel Physique</option>
                      <option value="photoreal_athletic">Editorial Photorealistic Physique</option>
                      <option value="cyber_neon">1980s Retro-Cyber Neon</option>
                      <option value="classical_anatomy">AAA Fine-Art Anatomical Study</option>
                      <option value="anatomical_sketch">AAA Male Penis &amp; Anatomy Sketch</option>
                    </select>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={isModalRegenerating || !modalRepromptText.trim()}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff007f] text-black font-mono font-bold text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isModalRegenerating ? 'animate-spin' : ''}`}
                      />
                      <span>
                        {isModalRegenerating ? 'Synthesizing...' : 'Re-Generate Variation'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const target = modalRepromptText.trim() || selectedItem.prompt;
                        setSelectedItem(null);
                        onRepromptInChat(`Generate an image: ${target}`);
                      }}
                      className="py-2.5 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-[#00f0ff] flex items-center justify-center gap-1.5 transition cursor-pointer"
                      title="Send this prompt into the main Chat composer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Re-Prompt in Chat</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
