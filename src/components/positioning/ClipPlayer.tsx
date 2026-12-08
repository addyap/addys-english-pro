import React from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { MAX_PLAYS } from '@/data/positioningListening';

/**
 * Plays a listening clip at most MAX_PLAYS times. A play counts when it
 * starts from the beginning; pausing and resuming doesn't use one up. No
 * seeking, as in an exam.
 */
const ClipPlayer: React.FC<{ src: string; plays: number; onPlayStart: () => void }> = ({ src, plays, onPlayStart }) => {
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [midway, setMidway] = React.useState(false);
  const [error, setError] = React.useState(false);
  const left = MAX_PLAYS - plays;
  const canStart = left > 0 || midway;

  React.useEffect(() => {
    const a = audioRef.current;
    return () => { a?.pause(); };
  }, [src]);

  const toggle = async () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      return;
    }
    if (!midway) {
      if (left <= 0) return;
      a.currentTime = 0;
    }
    try {
      setError(false);
      await a.play();
    } catch {
      setError(true);
    }
  };

  const label = playing ? 'Pause' : midway ? 'Reprendre' : plays === 0 ? 'Écouter' : 'Réécouter';

  return (
    <div className="rounded-xl border border-border bg-muted/50 p-4">
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlay={() => {
          setPlaying(true);
          // Count the play once it really starts, so a failed start costs nothing.
          if (!midway) { onPlayStart(); setMidway(true); }
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setMidway(false); setProgress(0); }}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          setProgress(a.duration ? a.currentTime / a.duration : 0);
        }}
        onError={() => setError(true)}
      />
      <div className="flex items-center gap-4">
        <button type="button" onClick={toggle} disabled={!canStart}
          className="btn-quiz-primary shrink-0 disabled:opacity-50 disabled:cursor-not-allowed">
          {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
          {label}
        </button>
        <div className="flex-1 min-w-0">
          <div className="h-2 rounded-full bg-white overflow-hidden" aria-hidden="true">
            <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground font-body" aria-live="polite">
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            {left > 0
              ? `${left} écoute${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''}`
              : midway ? 'Dernière écoute' : 'Vous avez utilisé vos deux écoutes'}
          </p>
        </div>
      </div>
      {error && (
        <p className="mt-3 text-sm text-red-700 font-body" role="alert">
          L'audio ne se lance pas. Vérifiez le son de votre appareil et réessayez.
        </p>
      )}
    </div>
  );
};

export default ClipPlayer;
