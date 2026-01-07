
import React from 'react';
import { Product } from '../types';
import { Star, MessageCircle, ShoppingCart, Zap, ShieldCheck } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../constants';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails, onAddToCart, onBuyNow }) => {
  const askOnWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const msg = encodeURIComponent(`Hi GEAROX! Inquiry for: ${product.name} (${product.brand}). Condition: ${product.condition}/10. Please send live video.`);
    window.open(`https://wa.me/${WHATSAPP_NUMBER.replace(/\+/g, '')}?text=${msg}`, '_blank');
  };

  const getConditionColor = (cond: number) => {
    if (cond >= 9) return 'text-green-400 bg-green-400/10 border-green-500/20';
    if (cond >= 7) return 'text-amber-400 bg-amber-400/10 border-amber-500/20';
    return 'text-red-400 bg-red-400/10 border-red-500/20';
  };

  return (
    <div 
      onClick={() => onViewDetails(product)}
      className="bg-slate-700 rounded-[48px] overflow-hidden border border-slate-500 hover:border-amber-400/40 transition-all group cursor-pointer shadow-xl hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.3)] hover:-translate-y-2 duration-700"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-800">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-80 group-hover:opacity-100"
        />
        <div className="absolute top-8 left-8 flex flex-col gap-3">
          {product.price > 2000 && (
            <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-5 py-2.5 rounded-full uppercase tracking-widest shadow-2xl">Premium</span>
          )}
          <div className="bg-slate-900/80 text-white text-[10px] font-bold px-5 py-2.5 rounded-full uppercase border border-slate-600 backdrop-blur-xl shadow-lg flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            {product.brand}
          </div>
        </div>

        <div className="absolute top-8 right-8">
           <div className={`px-4 py-2 rounded-2xl border text-[11px] font-black uppercase tracking-widest backdrop-blur-md flex items-center gap-2 ${getConditionColor(product.condition)}`}>
              {product.condition}/10 Cond.
           </div>
        </div>
        
        {/* Action Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-8 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
           <div className="bg-slate-800/95 backdrop-blur-2xl border border-slate-500 p-2.5 rounded-[32px] flex gap-3 shadow-2xl">
              <button 
                onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                className="flex-1 bg-slate-600 text-white py-4 rounded-[24px] font-black text-[11px] uppercase hover:bg-slate-500 transition-all flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-5 h-5" />
                Cart
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onBuyNow(product); }}
                className="flex-1 bg-amber-500 text-slate-900 py-4 rounded-[24px] font-black text-[11px] uppercase hover:bg-amber-400 transition-all flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5" />
                Buy
              </button>
           </div>
        </div>
      </div>
      
      <div className="p-10 space-y-8">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">{product.category}</span>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400 bg-slate-800/50 px-3 py-1.5 rounded-full border border-slate-600">
              <Star className="w-3.5 h-3.5 fill-current" />
              {product.rating}
            </div>
          </div>
          <h3 className="text-2xl sporty-heading italic text-white line-clamp-1 group-hover:text-amber-400 transition-colors">{product.name}</h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Brand Guaranteed • Video on Request</p>
        </div>
        
        <div className="flex items-center justify-between pt-6 border-t border-slate-600/50">
          <p className="text-3xl font-black text-white italic tracking-tighter">Rs. {product.price.toLocaleString()}</p>
          <button 
            onClick={askOnWhatsApp}
            className="w-14 h-14 bg-slate-800 text-green-400 rounded-[20px] hover:bg-green-500 hover:text-white transition-all flex items-center justify-center border border-slate-600 shadow-xl"
          >
            <MessageCircle className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
