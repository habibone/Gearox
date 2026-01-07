
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality, Type } from '@google/genai';
import { Mic, X, Loader2, PhoneCall, CheckCircle2 } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../constants';
import { encode, decode, decodeAudioData } from '../services/audioUtils';
import { logOrderToSheet } from '../services/sheetService';

interface VoiceAgentProps {
  isOpen: boolean;
  onClose: () => void;
}

const VoiceAgent: React.FC<VoiceAgentProps> = ({ isOpen, onClose }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    if (sessionRef.current) sessionRef.current.close();
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    setIsActive(false);
    setIsConnecting(false);
  }, []);

  const handleOrderSubmission = async (orderDetails: any) => {
    setIsSyncing(true);
    await logOrderToSheet({ ...orderDetails, source: 'Voice Agent' });
    setIsSyncing(false);
    setIsSuccess(true);
    const message = `Hello GEAROX Sports 👋\nOrder from Voice Agent: ${orderDetails.capModel} for ${orderDetails.customerName}.`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER.replace(/\+/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const startSession = async () => {
    try {
      setIsConnecting(true);
      setError(null);
      setIsSuccess(false);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: `You are the GEAROX Assistant. You help Pakistani shoppers buy branded sports caps. Be professional and high-energy.`,
          tools: [{
            functionDeclarations: [{
              name: 'submitOrder',
              parameters: {
                type: Type.OBJECT,
                properties: {
                  customerName: { type: Type.STRING },
                  capModel: { type: Type.STRING },
                  city: { type: Type.STRING },
                  address: { type: Type.STRING },
                  paymentMethod: { type: Type.STRING, enum: ['COD', 'Online'] }
                },
                required: ['customerName', 'capModel', 'city', 'address', 'paymentMethod']
              }
            }]
          }]
        },
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            const source = audioContextRef.current!.createMediaStreamSource(streamRef.current!);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message) => {
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'submitOrder') {
                  handleOrderSubmission(fc.args);
                  sessionPromise.then(s => s.sendToolResponse({
                    functionResponses: { id: fc.id, name: fc.name, response: { result: "Logged" } }
                  }));
                }
              }
            }
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => { setError("Signal lost. Check connection."); cleanup(); },
          onclose: () => cleanup()
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) { setError("Microphone blocked."); setIsConnecting(false); }
  };

  useEffect(() => cleanup, [cleanup]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-3xl p-6">
      <div className="bg-slate-700 w-full max-w-lg rounded-[60px] overflow-hidden shadow-[0_60px_120px_rgba(0,0,0,0.5)] border border-slate-500 animate-in zoom-in duration-500">
        <div className="p-12 bg-slate-800/60 border-b border-slate-500 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-amber-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-amber-500/30 rotate-3"><PhoneCall className="w-8 h-8 text-slate-900" /></div>
            <div>
              <h3 className="sporty-heading text-2xl leading-tight text-white tracking-tighter">AI Pulse</h3>
              <p className="text-[11px] text-amber-400 font-black uppercase tracking-[0.25em]">Direct Audio Line</p>
            </div>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-slate-700 rounded-full transition-all text-slate-400 hover:text-white"><X className="w-8 h-8" /></button>
        </div>

        <div className="p-16 flex flex-col items-center text-center gap-12">
          {isSuccess && (
            <div className="bg-green-500/20 border border-green-500/30 p-6 rounded-[32px] w-full flex items-center gap-5 animate-bounce shadow-2xl">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <p className="text-sm font-black text-green-200 uppercase tracking-widest text-left">Manifest Confirmed!</p>
            </div>
          )}

          {!isActive ? (
            <>
              <div className="space-y-6">
                <h2 className="text-4xl font-black italic uppercase text-white tracking-tight">Voice Comm</h2>
                <p className="text-slate-300 font-medium text-lg opacity-80">Our AI assistant is ready to help you gear up. Speak naturally to browse or buy.</p>
              </div>
              <button 
                onClick={startSession}
                disabled={isConnecting}
                className="w-full bg-amber-500 text-slate-900 sporty-heading py-6 rounded-[32px] flex items-center justify-center gap-4 transition-all hover:bg-amber-400 shadow-2xl shadow-amber-500/20 text-xl"
              >
                {isConnecting ? <Loader2 className="w-7 h-7 animate-spin" /> : <Mic className="w-7 h-7" />} Establish Link
              </button>
              {error && <p className="text-red-400 text-xs font-black uppercase tracking-widest bg-red-500/10 px-6 py-2 rounded-full border border-red-500/20">{error}</p>}
            </>
          ) : (
            <>
              <div className="relative">
                <div className="w-40 h-40 bg-amber-500/10 rounded-full flex items-center justify-center border-4 border-amber-500 animate-pulse">
                  <div className="w-36 h-36 bg-amber-500 rounded-full animate-ping absolute opacity-5"></div>
                  <Mic className="w-16 h-16 text-amber-500" />
                </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-black italic uppercase text-white tracking-widest">{isSyncing ? 'Transmitting' : "Receiving..."}</h2>
                <p className="text-amber-400 font-bold uppercase text-xs tracking-[0.3em]">{isSyncing ? 'Logging to Gearox records...' : 'Waiting for audio input.'}</p>
              </div>
              <button onClick={cleanup} className="text-slate-400 hover:text-white font-black uppercase text-xs tracking-widest underline transition-colors underline-offset-8">Terminate Link</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceAgent;
