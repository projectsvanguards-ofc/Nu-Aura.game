import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, Music, Music2 } from "lucide-react";
import {
  getMusicEnabled, getSfxEnabled, setMusicEnabled, setSfxEnabled,
} from "../lib/audioManager";
import AdminPanel from "./AdminPanel";

export default function AudioControls() {
  const [music, setMusic] = useState(getMusicEnabled);
  const [sfx, setSfx] = useState(getSfxEnabled);
  const [open, setOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const holdTimer = useRef(null);

  const toggleMusic = () => { const next = !music; setMusic(next); setMusicEnabled(next); };
  const toggleSfx = () => { const next = !sfx; setSfx(next); setSfxEnabled(next); };

  const handlePressStart = () => {
    holdTimer.current = setTimeout(() => {
      setAdminOpen((v) => !v);
      setOpen(false);
    }, 800);
  };

  const handlePressEnd = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
  };

  return (
    <>
      <AnimatePresence>
        {adminOpen && <AdminPanel onClose={() => setAdminOpen(false)} />}
      </AnimatePresence>

      <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 10 }}
              className="flex flex-col gap-2 items-end"
            >
              <button
                onClick={toggleMusic}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all shadow-lg ${
                  music ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border"
                }`}
              >
                {music ? <Music className="w-3.5 h-3.5" /> : <Music2 className="w-3.5 h-3.5" />}
                Música
              </button>
              <button
                onClick={toggleSfx}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border transition-all shadow-lg ${
                  sfx ? "bg-primary text-primary-foreground border-primary" : "bg-card text-muted-foreground border-border"
                }`}
              >
                {sfx ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                Sons
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { if (!adminOpen) setOpen((v) => !v); }}
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onTouchStart={handlePressStart}
          onTouchEnd={handlePressEnd}
          className={`w-10 h-10 rounded-full flex items-center justify-center shadow-xl border transition-all ${
            music || sfx ? "bg-primary border-primary text-primary-foreground" : "bg-card border-border text-muted-foreground"
          }`}
        >
          {music || sfx ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </motion.button>
      </div>
    </>
  );
}