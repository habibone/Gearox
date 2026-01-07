
import React, { useState, useEffect, useRef } from 'react';
import { ViewState } from '../types';
import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../constants';

interface HeroProps {
  onNavigate: (view: ViewState) => void;
  onOpenVoice: () => void;
}

const HERO_IMAGES = [
  "https://supplipure.com/wp-content/uploads/2025/12/Whisk_a612dbbcd802f5baf534cae12a49e2acdr.jpeg",
  "https://supplipure.com/wp-content/uploads/2025/12/Whisk_c47d82bba127078ab3b4643ca1fc33e7dr.jpeg",
  "https://supplipure.com/wp-content/uploads/2025/12/Whisk_d77f5ab7a62dad28b124699c08881440dr.png"
];

const Hero: React.FC<HeroProps> = ({ onNavigate, onOpenVoice }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const timeoutRef = useRef<number | null>(null);

  const resetTimeout = () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
  };

  useEffect(() => {
    resetTimeout();
    timeoutRef.current = window.setTimeout(
      () => setCurrentIdx((prevIdx) => (prevIdx + 1) % HERO_IMAGES.length),
      5000
    );

    return () => {
      resetTimeout();
    };
  }, [currentIdx]);

  const handleWhatsApp = () => {
    const msg = encodeURIComponent("Hello GEAROX Sports 👋\nI'm browsing your collection.");
    window.open(`https://wa.me/${WHATSAPP_NUMBER.replace(/\+/g, '')}?text=${msg}`, '_blank');
  };

  return (
    <section className="relative min-h-[85vh] flex items-center pt-10 pb-20 overflow-hidden bg-slate-600">
      {/* Dynamic Background Effects */}
      <div className="absolute top-20 right-[-10%] w-[600px] h-[600px] bg-amber-500/10 blur-[150px] rounded-full"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-slate-400/10 blur-[120px] rounded-full"></div>

      <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-16 items-center relative z-10">
        <div className="space-y-12">
          <div className="flex flex-col gap-6">
            <div className="inline-flex items-center gap-4 px-6 py-3 bg-slate-800/60 backdrop-blur-md border border-slate-500 rounded-full shadow-2xl w-fit">
              <span className="flex h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse"></span>
              <span className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-200">Pakistani Engineered Gear</span>
            </div>
            <div className="flex items-center gap-3 text-amber-400 bg-amber-400/5 border border-amber-400/20 px-5 py-2.5 rounded-2xl w-fit">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase tracking-widest">100% Brand Authenticity Guaranteed</span>
            </div>
          </div>
          
          <h1 className="text-6xl lg:text-8xl sporty-heading leading-[0.9] text-white">
            Branded Caps. <br />
            <span className="text-amber-400">Half the Price.</span>
          </h1>
          
          <p className="text-2xl text-slate-200 max-w-md font-medium leading-relaxed opacity-90">
            Premium pre-owned branded gear. We send <span className="text-amber-400 font-bold">live videos</span> of your selected cap for 100% satisfaction.
          </p>
          
          <div className="flex flex-wrap gap-6 pt-4">
            <button 
              onClick={() => onNavigate(ViewState.SHOP)}
              className="bg-amber-500 text-slate-900 sporty-heading px-12 py-6 rounded-3xl flex items-center gap-4 hover:bg-amber-400 transition-all group shadow-[0_20px_60px_-15px_rgba(245,158,11,0.4)]"
            >
              Start Shopping
              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </button>
            <button 
              onClick={handleWhatsApp}
              className="bg-slate-800 text-white border border-slate-500 sporty-heading px-12 py-6 rounded-3xl flex items-center gap-4 hover:bg-slate-900 transition-all shadow-2xl"
            >
              <MessageCircle className="w-6 h-6 text-green-400" />
              WhatsApp
            </button>
          </div>
        </div>

        <div className="relative group">
          {/* Slider Container */}
          <div className="aspect-[4/5] relative rounded-[80px] overflow-hidden shadow-[0_60px_120px_-30px_rgba(0,0,0,0.4)] border-4 border-slate-500/30 bg-slate-800">
            <div 
              className="flex h-full transition-transform duration-700 ease-in-out" 
              style={{ transform: `translateX(-${currentIdx * 100}%)` }}
            >
              {HERO_IMAGES.map((img, index) => (
                <div key={index} className="w-full h-full flex-shrink-0">
                  <img 
                    src={img} 
                    alt={`Premium Showcase ${index + 1}`} 
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent pointer-events-none"></div>
            
            {/* Slideshow Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
              {HERO_IMAGES.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIdx(index)}
                  className={`h-1.5 transition-all rounded-full ${index === currentIdx ? 'w-8 bg-amber-400' : 'w-2 bg-white/30 hover:bg-white/50'}`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
          
          <div className="absolute -bottom-10 -left-10 bg-slate-800 p-8 rounded-[40px] shadow-2xl border border-slate-500 transform -rotate-3 hover:rotate-0 transition-transform duration-500 z-30">
             <p className="text-[11px] font-black uppercase text-amber-400 mb-1 tracking-widest">Quality Assurance</p>
             <h4 className="text-2xl font-black italic uppercase text-white">Live Video Check</h4>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
