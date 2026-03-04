import { useEffect, useState, useRef } from "react";
import { useWaitingRoomState } from "@/hooks/use-waiting-room";
import { Activity, ArrowRight, CheckCircle2, User, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SalaEspera() {
  const { data: state, isError } = useWaitingRoomState();
  const [audioEnabled, setAudioEnabled] = useState(false);
  const previousCallId = useRef<number | null>(null);

  // Audio synthesis function
  const playNotification = (patientName: string, doctorName: string, room: string) => {
    if (!audioEnabled) return;

    try {
      // 1. Play simple chime via AudioContext (no external file needed)
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
        
        gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + startTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + startTime);
        osc.stop(ctx.currentTime + startTime + duration);
      };

      // Ding-Dong pattern
      playTone(660, 0, 0.5);   // E5
      playTone(554.37, 0.4, 0.8); // C#5

      // 2. Speak via TTS after chime
      setTimeout(() => {
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(
            `Paciente ${patientName}, por favor pasar al consultorio ${room} con el doctor ${doctorName}.`
          );
          utterance.lang = 'es-ES';
          utterance.rate = 0.9; // Slightly slower for clarity
          utterance.pitch = 1;
          window.speechSynthesis.speak(utterance);
        }
      }, 1200);

    } catch (e) {
      console.error("Audio error:", e);
    }
  };

  // Detect new call and trigger audio
  useEffect(() => {
    if (state?.currentCall) {
      if (previousCallId.current !== state.currentCall.id) {
        playNotification(
          state.currentCall.patientName,
          state.currentCall.doctor.name,
          state.currentCall.doctor.room
        );
        previousCallId.current = state.currentCall.id;
      }
    }
  }, [state?.currentCall, audioEnabled]);

  // Initial setup screen if audio is not enabled
  if (!audioEnabled) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="max-w-md text-center space-y-6 bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl">
          <Activity className="w-16 h-16 text-primary mx-auto" />
          <h1 className="text-3xl font-display font-bold text-white">Sistema de Turnos</h1>
          <p className="text-slate-400">
            Para que la pantalla pueda reproducir sonido y llamar a los pacientes por voz, 
            el navegador requiere que interactúe con la página primero.
          </p>
          <Button 
            size="lg" 
            className="w-full text-lg h-14"
            onClick={() => {
              setAudioEnabled(true);
              // Initialize empty audio context on click to unlock it
              const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
              ctx.resume();
            }}
          >
            <Volume2 className="w-6 h-6 mr-2" />
            Activar Pantalla y Audio
          </Button>
        </div>
      </div>
    );
  }

  if (isError && !state) {
    return (
      <div className="min-h-screen tv-screen flex items-center justify-center text-white bg-slate-900">
        <div className="text-center space-y-4">
          <Activity className="w-12 h-12 text-red-500 mx-auto animate-pulse" />
          <p className="text-2xl text-red-400">Error conectando con el servidor...</p>
          <p className="text-slate-400">Reintentando conexión automáticamente.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen tv-screen text-slate-100 flex flex-col overflow-hidden">
      
      {/* Header */}
      <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-black/20 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Activity className="w-8 h-8 text-sky-400" />
          <h1 className="text-2xl font-display font-bold tracking-widest text-white">CLÍNICA CENTRAL</h1>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full">
            {audioEnabled ? <Volume2 className="w-4 h-4 text-green-400" /> : <VolumeX className="w-4 h-4 text-red-400" />}
            <span className="text-sm font-medium">Audio {audioEnabled ? 'Activado' : 'Desactivado'}</span>
          </div>
          <div className="text-2xl font-display font-light">
            {new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </header>

      {/* Main TV Layout */}
      <main className="flex-1 flex flex-col lg:flex-row">
        
        {/* Left Side: CURRENT CALL (Giant) */}
        <div className="flex-1 p-8 lg:p-16 flex flex-col justify-center relative border-b lg:border-b-0 lg:border-r border-white/10">
          {state?.currentCall ? (
            <div key={state.currentCall.id} className="animate-slide-up space-y-8 relative z-10">
              <div className="inline-flex items-center gap-3 bg-sky-500/20 text-sky-400 px-6 py-3 rounded-full border border-sky-500/30 text-xl font-medium">
                <div className="w-3 h-3 bg-sky-400 rounded-full animate-pulse" />
                TURNO ACTUAL
              </div>
              
              <div>
                <h2 className="text-6xl lg:text-[7rem] font-display font-bold text-white leading-tight mb-4 tracking-tight drop-shadow-2xl">
                  {state.currentCall.patientName}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16">
                <div className="bg-white/5 backdrop-blur-md p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden group animate-pulse-call">
                  <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 to-transparent" />
                  <p className="text-sky-300 text-xl font-medium mb-2 uppercase tracking-wider">Dirigirse a</p>
                  <p className="text-5xl lg:text-7xl font-display font-bold text-white">
                    Cons. {state.currentCall.doctor.room}
                  </p>
                </div>
                
                <div className="bg-white/5 backdrop-blur-md p-8 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
                  <p className="text-slate-400 text-xl font-medium mb-2 uppercase tracking-wider">Atiende</p>
                  <p className="text-4xl lg:text-5xl font-display font-bold text-white">
                    Dr. {state.currentCall.doctor.name}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-500 space-y-6 h-full">
              <Activity className="w-32 h-32 opacity-20" />
              <p className="text-4xl font-display font-light">Esperando pacientes...</p>
            </div>
          )}
          
          {/* Subtle background glow based on state */}
          <div className={`absolute inset-0 bg-sky-500/5 blur-[150px] pointer-events-none transition-opacity duration-1000 ${state?.currentCall ? 'opacity-100' : 'opacity-0'}`} />
        </div>

        {/* Right Side: LISTS */}
        <div className="w-full lg:w-[450px] xl:w-[550px] bg-black/40 flex flex-col border-l border-white/5 relative z-20 shadow-[-20px_0_50px_-15px_rgba(0,0,0,0.5)]">
          
          {/* Next in Line */}
          <div className="flex-1 p-8 flex flex-col border-b border-white/10">
            <h3 className="text-xl font-display font-bold text-slate-300 mb-6 flex items-center gap-3">
              <ArrowRight className="w-5 h-5 text-yellow-500" />
              PRÓXIMOS EN ESPERA
            </h3>
            <div className="flex-1 flex flex-col gap-4">
              {state?.pending.slice(0, 4).map((apt) => (
                <div key={apt.id} className="bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{apt.patientName}</p>
                    <p className="text-slate-400 font-medium">Con Dr. {apt.doctor.name}</p>
                  </div>
                </div>
              ))}
              {(!state?.pending || state.pending.length === 0) && (
                <div className="flex-1 flex items-center justify-center text-slate-500 italic">
                  No hay pacientes en fila
                </div>
              )}
            </div>
          </div>

          {/* Recently Attended */}
          <div className="h-1/3 p-8 flex flex-col bg-black/20">
            <h3 className="text-xl font-display font-bold text-slate-400 mb-6 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ATENDIDOS
            </h3>
            <div className="flex-1 flex flex-col gap-3">
              {state?.attended.slice(0, 3).map((apt) => (
                <div key={apt.id} className="px-4 py-3 rounded-xl flex justify-between items-center bg-emerald-950/20 border border-emerald-900/30">
                  <p className="text-lg font-medium text-slate-300 line-through decoration-slate-600">{apt.patientName}</p>
                  <p className="text-sm text-emerald-500">Cons. {apt.doctor.room}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
