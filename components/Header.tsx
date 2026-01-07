
import React from 'react';
import { ShoppingCart, Menu, Search, Phone } from 'lucide-react';
import { ViewState } from '../types';

interface HeaderProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  cartCount: number;
}

const Header: React.FC<HeaderProps> = ({ onNavigate, cartCount }) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-700/80 backdrop-blur-xl border-b border-slate-500 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 h-24 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <button onClick={() => onNavigate(ViewState.HOME)} className="flex items-center gap-2">
            <span className="text-3xl font-black text-white italic tracking-tighter">GEAROX<span className="text-amber-400">SPORTS</span></span>
          </button>
          
          <nav className="hidden md:flex items-center gap-8">
            <button onClick={() => onNavigate(ViewState.SHOP)} className="text-xs font-black uppercase tracking-widest text-slate-300 hover:text-amber-400 transition-colors">Store</button>
            <button className="text-xs font-black uppercase tracking-widest text-slate-300 hover:text-amber-400 transition-colors">Latest</button>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <button className="hidden sm:flex items-center gap-2 text-xs font-black uppercase text-amber-400 bg-slate-800/50 px-5 py-2.5 rounded-full border border-slate-500 hover:bg-slate-800 transition-all">
            <Phone className="w-4 h-4" />
            Support
          </button>
          <button className="p-3 hover:bg-slate-600 rounded-2xl text-slate-300 hover:text-white transition-all">
            <Search className="w-5 h-5" />
          </button>
          <button 
            onClick={() => onNavigate(ViewState.CART)}
            className="p-3 bg-slate-800 border border-slate-500 rounded-2xl text-slate-300 hover:text-amber-400 relative transition-all shadow-xl"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-amber-500 text-slate-900 text-[11px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-slate-700 shadow-xl">
                {cartCount}
              </span>
            )}
          </button>
          <button className="md:hidden p-3 hover:bg-slate-600 rounded-2xl text-slate-300 hover:text-white">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
