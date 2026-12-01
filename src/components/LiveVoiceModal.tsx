import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, PhoneOff, Radio, Sparkles, Send, Waves, X } from 'lucide-react';
import { OFFICIAL_JOEY_AVATAR } from '../lib/joeyUnifiedRenderer';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTranscriptToChat?: (userText: string, assistantText: string) => void;
}

interface TranscriptEntry {
  id: string;
  speaker: 'user' | 'joey';
  text: string;
  timestamp: string;
}

export default function LiveVoiceModal({ isOpen, onClose, onAddTranscriptToChat }: LiveVoiceModalProps) {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isMicMuted, setIsMicMuted] = useState<boolean>(false);
  const [isJoeySpeaking, setIsJoeySpeaking] = useState<boolean>(false);
  const [micLevel, setMicLevel] = useState<number>(0);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [textInput, setTextInput] = useState<string>('');

  const wsRef = useRef<WebSocket | null>(null);
  const captureContextRef = useRef<AudioContext | null>(null);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const nextStartTimeRef = useRef<number>(0);
  const isMicMutedRef = useRef<boolean>(false);

  useEffect(() => {
    isMicMutedRef.current = isMicMuted;
  }, [isMicMuted]);

  useEffect(() => {
    if (!isOpen) {
      cleanupSession();
    }
    return () => {
      cleanupSession();
    };
  }, [isOpen]);

  const stopPlaybackQueue = () => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
        src.disconnect();
      } catch {}
    }
    activeSourcesRef.current = [];
    if (playbackContextRef.current) {
      nextStartTimeRef.current = playbackContextRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setIsJoeySpeaking(false);
  };

  const cleanupSession = () => {
    stopPlaybackQueue();
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {}
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (captureContextRef.current) {
      try {
        captureContextRef.current.close();
      } catch {}
      captureContextRef.current = null;
    }
    if (playbackContextRef.current) {
      try {
        playbackContextRef.current.close();
      } catch {}
      playbackContextRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {}
      wsRef.current = null;
    }
    setStatus('idle');
    setMicLevel(0);
    setIsJoeySpeaking(false);
  };

  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
    }
    return btoa(binary);
  };

  const playPcm24kBase64 = (base64Data: string) => {
    if (!playbackContextRef.current) {
      playbackContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 24000
      });
    }
    const ctx = playbackContextRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const binaryString = atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768.0;
    }

    const audioBuffer = ctx.createBuffer(1, float32Array.length, 24000);
    audioBuffer.getChannelData(0).set(float32Array);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const currentTime = ctx.currentTime;
    if (nextStartTimeRef.current < currentTime) {
      nextStartTimeRef.current = currentTime + 0.02;
    }

    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += audioBuffer.duration;
    activeSourcesRef.current.push(source);
    setIsJoeySpeaking(true);

    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
      if (activeSourcesRef.current.length === 0) {
        setIsJoeySpeaking(false);
      }
    };
  };

  const appendTranscript = (speaker: 'user' | 'joey', text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    setTranscripts((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].speaker === speaker) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          text: `${updated[updated.length - 1].text} ${clean}`.trim()
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `tr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          speaker,
          text: clean,
          timestamp: now
        }
      ];
    });
  };

  const startLiveSession = async () => {
    cleanupSession();
    setErrorMessage('');
    setStatus('connecting');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'connected') {
            setStatus('connected');
            await startMicCapture(ws);
          } else if (msg.type === 'audio' && msg.data) {
            playPcm24kBase64(msg.data);
          } else if (msg.type === 'interrupted') {
            stopPlaybackQueue();
          } else if (msg.type === 'input_transcript' && msg.text) {
            appendTranscript('user', msg.text);
          } else if (msg.type === 'output_transcript' && msg.text) {
            appendTranscript('joey', msg.text);
          } else if (msg.type === 'text' && msg.text) {
            appendTranscript('joey', msg.text);
          } else if (msg.type === 'error') {
            setErrorMessage(msg.message || 'Live voice error occurred.');
            setStatus('error');
          }
        } catch (err) {
          console.error('Error parsing Live WS message:', err);
        }
      };

      ws.onerror = () => {
        setErrorMessage('WebSocket connection error to Gemini 3.8 Live bridge.');
        setStatus('error');
      };

      ws.onclose = () => {
        setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
      };
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not start Live voice session.');
      setStatus('error');
    }
  };

  const startMicCapture = async (ws: WebSocket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      mediaStreamRef.current = stream;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000
      });
      captureContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(audioCtx.destination);

      processor.onaudioprocess = (e) => {
        if (isMicMutedRef.current || ws.readyState !== WebSocket.OPEN) {
          setMicLevel(0);
          return;
        }
        const inputData = e.inputBuffer.getChannelData(0);
        let sumSq = 0;
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const sample = Math.max(-1, Math.min(1, inputData[i]));
          sumSq += sample * sample;
          pcm16[i] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        }
        const rms = Math.sqrt(sumSq / inputData.length);
        setMicLevel(Math.min(100, Math.round(rms * 350)));

        const base64Audio = arrayBufferToBase64(pcm16.buffer);
        ws.send(JSON.stringify({ type: 'audio', data: base64Audio }));
      };
    } catch (micErr: any) {
      setErrorMessage(`Microphone access unavailable (${micErr.message}). You can still send live text turns below.`);
    }
  };

  const handleSendLiveText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    const raw = textInput;
    wsRef.current.send(JSON.stringify({ type: 'text', text: raw }));
    appendTranscript('user', raw);
    setTextInput('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="relative w-full max-w-2xl bg-[#0b0818] border border-[#00f0ff]/40 rounded-2xl shadow-[0_0_50px_rgba(0,240,255,0.2)] overflow-hidden flex flex-col max-h-[90vh]">
        <div className="h-1 w-full bg-gradient-to-r from-[#00f0ff] via-[#ff007f] to-[#ff2a54]" />

        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-[#110c24]">
          <div className="flex items-center gap-3">
            <img
              src={OFFICIAL_JOEY_AVATAR}
              alt="Joey Palma"
              className="w-10 h-10 rounded-xl object-cover object-center border border-[#00f0ff]/60"
            />
            <div>
              <h2 className="text-sm font-bold font-mono text-white tracking-wider uppercase flex items-center gap-2">
                Joey Palma Live Audio Link
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#ff007f]/20 border border-[#ff007f]/40 text-[#ff80bf]">
                  gemini-3.8-live
                </span>
              </h2>
              <p className="text-[11px] font-mono text-slate-400">
                Full-Duplex Encrypted Voice Bridge (16kHz PCM In / 24kHz Out)
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              cleanupSession();
              onClose();
            }}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center justify-center bg-[#080612] border-b border-white/10 relative">
          <div className="relative w-28 h-28 rounded-full p-1 border-2 border-[#00f0ff]/50 shadow-[0_0_30px_rgba(0,240,255,0.25)]">
            <img
              src={OFFICIAL_JOEY_AVATAR}
              alt="Joey Palma Official Avatar"
              className="w-full h-full rounded-full object-cover object-center"
            />
            {status === 'connected' && (
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-[#080612]" />
            )}
          </div>

          <div className="mt-4 text-center">
            {status === 'idle' && (
              <span className="text-xs font-mono text-slate-400">
                Initialize the bidirectional voice link to speak directly with Joey Palma.
              </span>
            )}
            {status === 'connecting' && (
              <span className="text-xs font-mono text-[#00f0ff] animate-pulse">
                Establishing TLS 1.3 WebSocket Voice Channel...
              </span>
            )}
            {status === 'connected' && (
              <span className="text-xs font-mono text-emerald-400">
                {isJoeySpeaking
                  ? 'JOEY SPEAKING — Speak anytime to interrupt'
                  : isMicMuted
                  ? 'MICROPHONE MUTED'
                  : `LISTENING (LEVEL: ${micLevel}%)`}
              </span>
            )}
            {status === 'error' && (
              <span className="text-xs font-mono text-rose-400">{errorMessage}</span>
            )}
          </div>

          <div className="mt-5 flex items-center gap-3">
            {status !== 'connected' ? (
              <button
                onClick={startLiveSession}
                disabled={status === 'connecting'}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#ff007f] text-black font-mono font-bold text-xs uppercase tracking-wider hover:brightness-110 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Radio className="w-4 h-4" />
                {status === 'connecting' ? 'Connecting...' : 'Start Voice Session'}
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsMicMuted(!isMicMuted)}
                  className={`px-4 py-2 rounded-xl font-mono font-bold text-xs uppercase tracking-wider border transition flex items-center gap-2 cursor-pointer ${
                    isMicMuted
                      ? 'bg-amber-950/60 border-amber-500 text-amber-300'
                      : 'bg-white/5 border-[#00f0ff]/50 text-[#00f0ff]'
                  }`}
                >
                  {isMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {isMicMuted ? 'Unmute' : 'Mute'}
                </button>
                <button
                  onClick={cleanupSession}
                  className="px-4 py-2 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-300 hover:bg-rose-900 font-mono font-bold text-xs uppercase tracking-wider transition flex items-center gap-2 cursor-pointer"
                >
                  <PhoneOff className="w-4 h-4" />
                  Disconnect
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#06040e] min-h-[150px] max-h-[240px]">
          {transcripts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 font-mono text-xs py-8">
              <Waves className="w-5 h-5 mb-1.5 opacity-40" />
              Live audio transcripts appear here.
            </div>
          ) : (
            transcripts.map((item) => (
              <div
                key={item.id}
                className={`flex ${item.speaker === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-3.5 py-2 text-xs font-mono ${
                    item.speaker === 'user'
                      ? 'bg-[#00f0ff]/15 border border-[#00f0ff]/40 text-cyan-100'
                      : 'bg-[#ff007f]/15 border border-[#ff007f]/40 text-pink-100'
                  }`}
                >
                  <div className="text-[10px] uppercase opacity-60 mb-0.5 flex justify-between gap-3">
                    <span>{item.speaker === 'user' ? 'YOU' : 'JOEY PALMA'}</span>
                    <span>{item.timestamp}</span>
                  </div>
                  <div>{item.text}</div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-3 bg-[#110c24] border-t border-white/10 flex items-center gap-2">
          <form onSubmit={handleSendLiveText} className="flex-1 flex items-center gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              disabled={status !== 'connected'}
              placeholder={status === 'connected' ? 'Send a live text message...' : 'Start voice session above...'}
              className="flex-1 bg-[#080612] border border-white/15 focus:border-[#00f0ff] rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={status !== 'connected' || !textInput.trim()}
              className="p-2 rounded-lg bg-[#00f0ff]/20 border border-[#00f0ff]/50 text-[#00f0ff] disabled:opacity-40 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {transcripts.length > 0 && onAddTranscriptToChat && (
            <button
              onClick={() => {
                const summary = transcripts
                  .map((t) => `**${t.speaker === 'user' ? 'You' : 'Joey Palma'}:** ${t.text}`)
                  .join('\n\n');
                onAddTranscriptToChat('Live Voice Transcript', summary);
                onClose();
              }}
              className="px-3 py-2 rounded-lg bg-[#ff007f]/20 border border-[#ff007f]/50 text-[#ff80bf] font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Export to Chat
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
