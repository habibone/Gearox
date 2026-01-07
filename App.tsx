
import React, { useState, useEffect } from 'react';
import { ViewState, Product, CartItem, OrderDetails } from './types';
import { PRODUCTS as INITIAL_PRODUCTS, CATEGORIES, WHATSAPP_NUMBER, GOOGLE_SHEET_URL } from './constants';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import VoiceAgent from './components/VoiceAgent';
import AdminPanel from './components/AdminPanel';
import { logOrderToSheet } from './services/sheetService';
// Added ArrowRight to imports to resolve the error on line 285
import { PhoneCall, MessageCircle, Truck, ShieldCheck, RefreshCw, Star, Trash2, Plus, Minus, ArrowLeft, ArrowRight, ShoppingCart, Loader2, CheckCircle2, User, MapPin, Phone, Settings, Video } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('gearox_inventory');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  useEffect(() => {
    localStorage.setItem('gearox_inventory', JSON.stringify(products));
  }, [products]);

  const [formData, setFormData] = useState<OrderDetails>({
    customerName: '',
    phone: '',
    city: '',
    address: '',
    paymentMethod: 'COD'
  });

  const addToCart = (product: Product, color?: string, goToCheckout: boolean = false) => {
    const existing = cart.find(item => item.id === product.id && item.selectedColor === (color || product.colors[0]));
    if (existing) {
      setCart(cart.map(item => 
        (item.id === product.id && item.selectedColor === (color || product.colors[0])) 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
      ));
    } else {
      setCart([...cart, { ...product, selectedColor: color || product.colors[0], quantity: 1 }]);
    }
    
    if (goToCheckout) setCurrentView(ViewState.CHECKOUT);
    else setCurrentView(ViewState.CART);
    setCheckoutComplete(false);
  };

  const removeFromCart = (id: string, color: string) => {
    setCart(cart.filter(item => !(item.id === id && item.selectedColor === color)));
  };

  const updateCartQty = (id: string, color: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id && item.selectedColor === color) {
        return { ...item, quantity: Math.max(1, item.quantity + delta) };
      }
      return item;
    }));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleManualCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.phone || !formData.city || !formData.address) {
      alert("Please fill in all details.");
      return;
    }
    setIsCheckingOut(true);
    const itemsSummary = cart.map(i => `${i.name} (${i.selectedColor}) x ${i.quantity}`).join(', ');
    await logOrderToSheet({ ...formData, items: itemsSummary, totalPrice: total, source: 'Website Checkout Form' });
    setIsCheckingOut(false);
    setCheckoutComplete(true);
    const whatsappMsg = `Hello GEAROX Sports 👋\nNEW ORDER RECEIVED:\nName: ${formData.customerName}\nPhone: ${formData.phone}\nItems: ${cart.map(i => `\n- ${i.name} (${i.selectedColor}) x ${i.quantity}`).join('')}\nTotal: Rs. ${total.toLocaleString()}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER.replace(/\+/g, '')}?text=${encodeURIComponent(whatsappMsg)}`, '_blank');
  };

  const handleViewProduct = (product: Product) => {
    const updated = products.map(p => p.id === product.id ? { ...p, views: (p.views || 0) + 1 } : p);
    setProducts(updated);
    setSelectedProduct(product);
    setCurrentView(ViewState.PRODUCT_DETAIL);
  };

  const requestLiveVideo = (product: Product) => {
    const msg = encodeURIComponent(`Hi GEAROX! I want to see a live video of the ${product.name} (${product.brand}) for satisfaction before I order.`);
    window.open(`https://wa.me/${WHATSAPP_NUMBER.replace(/\+/g, '')}?text=${msg}`, '_blank');
  };

  const filteredProducts = filter === 'All' ? products : products.filter(p => p.category === filter);

  if (currentView === ViewState.ADMIN) {
    return <AdminPanel products={products} onUpdateProducts={setProducts} onExit={() => setCurrentView(ViewState.HOME)} />;
  }

  return (
    <div className="min-h-screen bg-slate-600 text-slate-50 selection:bg-amber-500 selection:text-slate-900">
      <Header currentView={currentView} onNavigate={setCurrentView} cartCount={cart.reduce((s, i) => s + i.quantity, 0)} />

      <main>
        {currentView === ViewState.HOME && (
          <>
            <Hero onNavigate={setCurrentView} onOpenVoice={() => setIsVoiceOpen(true)} />
            
            <section className="py-20 bg-slate-700/50">
              <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                  <div className="space-y-2">
                    <h2 className="text-4xl sporty-heading italic text-slate-100">Shop By Collection</h2>
                    <p className="text-slate-300">Engineered mid-tone style for performance.</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                  {CATEGORIES.filter(c => c !== 'All').map((cat, idx) => (
                    <button 
                      key={cat} 
                      onClick={() => { setFilter(cat); setCurrentView(ViewState.SHOP); }}
                      className="group relative h-48 rounded-[32px] overflow-hidden border border-slate-500 hover:border-amber-400 transition-all bg-slate-800"
                    >
                      <img src={`https://picsum.photos/seed/cat-${idx}/400/400`} alt={cat} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700 opacity-50" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex items-end p-6">
                        <span className="text-sm font-black uppercase italic group-hover:text-amber-400 transition-colors">{cat}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="py-20">
              <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                  <h2 className="text-4xl sporty-heading italic text-white">Popular Picks</h2>
                  <button onClick={() => setCurrentView(ViewState.SHOP)} className="text-amber-400 font-bold uppercase tracking-widest text-sm hover:underline">Explore More</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {products.slice(0, 4).map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onViewDetails={handleViewProduct}
                      onAddToCart={(p) => addToCart(p)}
                      onBuyNow={(p) => addToCart(p, undefined, true)}
                    />
                  ))}
                </div>
              </div>
            </section>

            <section className="py-24 bg-slate-800 text-white">
              <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-12 text-center">
                <div className="space-y-4">
                  <ShieldCheck className="w-12 h-12 mx-auto text-amber-500" />
                  <h3 className="font-black uppercase text-xl">100% Brand Guarantee</h3>
                  <p className="text-sm font-medium opacity-60">Verified authentic branded sports gear.</p>
                </div>
                <div className="space-y-4">
                  <Video className="w-12 h-12 mx-auto text-amber-500" />
                  <h3 className="font-black uppercase text-xl">Live Video Check</h3>
                  <p className="text-sm font-medium opacity-60">Get a live video of your cap before it ships.</p>
                </div>
                <div className="space-y-4">
                  <Truck className="w-12 h-12 mx-auto text-amber-500" />
                  <h3 className="font-black uppercase text-xl">Quick Delivery</h3>
                  <p className="text-sm font-medium opacity-60">Pakistan-wide express shipping.</p>
                </div>
                <div className="space-y-4">
                  <RefreshCw className="w-12 h-12 mx-auto text-amber-500" />
                  <h3 className="font-black uppercase text-xl">Easy Returns</h3>
                  <p className="text-sm font-medium opacity-60">7-day exchange guarantee for peace of mind.</p>
                </div>
              </div>
            </section>

            <section className="py-24 relative overflow-hidden bg-slate-700">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 blur-[120px] rounded-full"></div>
              <div className="max-w-4xl mx-auto px-4 text-center relative z-10 space-y-8">
                <div className="w-20 h-20 bg-slate-800 border border-slate-600 rounded-3xl flex items-center justify-center mx-auto shadow-2xl">
                  <PhoneCall className="w-10 h-10 text-amber-400 animate-pulse" />
                </div>
                <h2 className="text-5xl sporty-heading italic leading-tight text-white">Confused? Call AI.</h2>
                <p className="text-xl text-slate-300">Our AI assistant will guide you to the perfect fit and log your order instantly.</p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <button onClick={() => setIsVoiceOpen(true)} className="bg-amber-500 text-slate-900 sporty-heading px-10 py-5 rounded-2xl hover:bg-amber-400 transition-all flex items-center justify-center gap-2 shadow-2xl shadow-amber-500/20">
                    <PhoneCall className="w-5 h-5" />
                    Talk To AI Agent
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {currentView === ViewState.SHOP && (
          <div className="max-w-7xl mx-auto px-4 py-12 animate-in fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
              <h1 className="text-5xl sporty-heading italic text-white">Full Inventory</h1>
              <div className="flex flex-wrap justify-center gap-2">
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest border transition-all ${filter === cat ? 'bg-amber-500 border-amber-500 text-slate-900' : 'bg-slate-700 border-slate-500 text-slate-300 hover:border-slate-300'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredProducts.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onViewDetails={handleViewProduct}
                  onAddToCart={(p) => addToCart(p)}
                  onBuyNow={(p) => addToCart(p, undefined, true)}
                />
              ))}
            </div>
          </div>
        )}

        {currentView === ViewState.PRODUCT_DETAIL && selectedProduct && (
          <div className="max-w-7xl mx-auto px-4 py-12 animate-in slide-in-from-right">
            <button onClick={() => setCurrentView(ViewState.SHOP)} className="flex items-center gap-2 text-slate-300 hover:text-amber-400 mb-8 font-bold uppercase text-xs transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Back to Store
            </button>
            <div className="grid md:grid-cols-2 gap-16">
              <div className="aspect-square rounded-[40px] overflow-hidden border border-slate-500 bg-slate-700 shadow-2xl">
                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
              </div>
              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="flex items-center gap-4">
                    <p className="text-amber-400 font-black uppercase tracking-[0.2em] text-xs">{selectedProduct.brand}</p>
                    <span className="px-4 py-1.5 bg-slate-800 border border-slate-500 rounded-full text-[10px] font-black uppercase text-white tracking-widest">
                       Condition: {selectedProduct.condition}/10
                    </span>
                  </div>
                  <h1 className="text-5xl sporty-heading italic leading-tight text-white">{selectedProduct.name}</h1>
                  <div className="flex items-center gap-2 text-green-400 text-[11px] font-black uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4" />
                    100% Brand Authenticity Guaranteed
                  </div>
                </div>
                <div className="text-4xl font-black text-amber-400 italic">Rs. {selectedProduct.price.toLocaleString()}</div>
                <p className="text-slate-200 leading-relaxed text-lg">{selectedProduct.description}</p>
                
                <div className="p-8 bg-slate-800/80 rounded-[32px] border border-slate-500 space-y-6">
                  <div className="space-y-2">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest">Condition Assessment</h4>
                    <div className="flex items-center gap-2">
                      {[1,2,3,4,5,6,7,8,9,10].map(i => (
                        <div 
                          key={i} 
                          className={`h-2.5 flex-1 rounded-full ${i <= selectedProduct.condition ? 'bg-amber-500' : 'bg-slate-600'}`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-400 italic font-medium">Rated at {selectedProduct.condition}/10 based on our premium quality inspection.</p>
                  </div>

                  <div className="flex items-center gap-4 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
                    <Video className="w-8 h-8 text-amber-400 flex-shrink-0" />
                    <div className="space-y-1">
                       <p className="text-sm font-black text-white uppercase italic">Satisfaction Guarantee</p>
                       <p className="text-xs text-slate-300">We send a live video of this exact cap on WhatsApp before dispatching your order.</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => requestLiveVideo(selectedProduct)}
                    className="w-full text-xs font-black uppercase tracking-widest text-amber-400 hover:text-white transition-colors flex items-center justify-center gap-2"
                  >
                    Request Live Video Now <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <button onClick={() => addToCart(selectedProduct)} className="flex-1 bg-slate-800 text-white sporty-heading py-5 rounded-2xl border border-slate-500 hover:bg-slate-900 transition-all">Add to Cart</button>
                  <button onClick={() => addToCart(selectedProduct, undefined, true)} className="flex-1 bg-amber-500 text-slate-900 sporty-heading py-5 rounded-2xl hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/10">Buy It Now</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentView === ViewState.CART && (
          <div className="max-w-4xl mx-auto px-4 py-12 animate-in fade-in">
            <h1 className="text-5xl sporty-heading italic mb-12 text-white">Shopping Cart</h1>
            {cart.length === 0 ? (
              <div className="text-center py-20 space-y-6 bg-slate-700/50 rounded-[40px] border border-slate-500">
                <ShoppingCart className="w-20 h-20 text-slate-500 mx-auto" />
                <h3 className="text-2xl font-bold text-slate-400">Your cart is empty</h3>
                <button onClick={() => setCurrentView(ViewState.SHOP)} className="bg-amber-500 text-slate-900 sporty-heading px-8 py-4 rounded-xl hover:bg-amber-400 transition-all">Start Shopping</button>
              </div>
            ) : (
              <div className="grid lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-6">
                  {cart.map(item => (
                    <div key={`${item.id}-${item.selectedColor}`} className="flex gap-6 bg-slate-700 p-6 rounded-[32px] border border-slate-500 shadow-xl">
                      <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-800 flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex justify-between">
                          <div>
                            <h3 className="font-black uppercase italic text-lg text-white leading-none mb-1">{item.name}</h3>
                            <p className="text-xs text-amber-400 font-bold uppercase">{item.selectedColor} • Cond: {item.condition}/10</p>
                          </div>
                          <button onClick={() => removeFromCart(item.id, item.selectedColor)} className="text-slate-400 hover:text-red-400 transition-colors"><Trash2 className="w-5 h-5" /></button>
                        </div>
                        <div className="flex justify-between items-center mt-4">
                          <div className="flex items-center gap-4 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-500">
                            <button onClick={() => updateCartQty(item.id, item.selectedColor, -1)} className="text-slate-400 hover:text-white"><Minus className="w-4 h-4" /></button>
                            <span className="text-sm font-black w-4 text-center text-white">{item.quantity}</span>
                            <button onClick={() => updateCartQty(item.id, item.selectedColor, 1)} className="text-slate-400 hover:text-white"><Plus className="w-4 h-4" /></button>
                          </div>
                          <p className="font-black italic text-xl text-amber-400">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-700 p-8 rounded-[40px] border border-slate-500 h-fit space-y-6 shadow-2xl">
                  <h3 className="sporty-heading italic text-2xl border-b border-slate-500 pb-4">Summary</h3>
                  <div className="flex justify-between font-black text-white">
                    <span className="uppercase text-sm">Payable</span>
                    <span className="text-2xl italic text-amber-400">Rs. {total.toLocaleString()}</span>
                  </div>
                  <button onClick={() => setCurrentView(ViewState.CHECKOUT)} className="w-full bg-amber-500 text-slate-900 sporty-heading py-5 rounded-2xl hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/10">Proceed To Checkout</button>
                </div>
              </div>
            )}
          </div>
        )}

        {currentView === ViewState.CHECKOUT && (
          <div className="max-w-6xl mx-auto px-4 py-12 animate-in fade-in">
            {checkoutComplete ? (
              <div className="max-w-xl mx-auto text-center space-y-8 bg-slate-700 p-12 rounded-[50px] border border-slate-500">
                 <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto shadow-2xl"><CheckCircle2 className="w-12 h-12 text-green-400" /></div>
                 <h1 className="text-5xl sporty-heading italic text-white">Success!</h1>
                 <p className="text-slate-300">Your order has been logged into our records. Redirecting to WhatsApp for confirmation.</p>
                 <button onClick={() => { setCart([]); setCurrentView(ViewState.HOME); setCheckoutComplete(false); }} className="bg-amber-500 text-slate-900 sporty-heading px-8 py-4 rounded-xl hover:bg-amber-400 transition-all">Go Home</button>
              </div>
            ) : (
              <div className="grid lg:grid-cols-2 gap-12">
                <div className="bg-slate-700 p-10 rounded-[50px] border border-slate-500 space-y-10 shadow-2xl">
                  <h1 className="text-4xl sporty-heading italic text-white">Shipment Info</h1>
                  <form onSubmit={handleManualCheckout} className="space-y-6">
                    <input type="text" placeholder="Full Name" required value={formData.customerName} onChange={(e) => setFormData({...formData, customerName: e.target.value})} className="w-full bg-slate-800 border border-slate-500 rounded-2xl py-4 px-6 text-white focus:border-amber-400 outline-none transition-all" />
                    <input type="tel" placeholder="Phone Number" required value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-800 border border-slate-500 rounded-2xl py-4 px-6 text-white focus:border-amber-400 outline-none transition-all" />
                    <input type="text" placeholder="City" required value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} className="w-full bg-slate-800 border border-slate-500 rounded-2xl py-4 px-6 text-white focus:border-amber-400 outline-none transition-all" />
                    <textarea placeholder="Complete Address" required value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-800 border border-slate-500 rounded-2xl py-4 px-6 text-white focus:border-amber-400 outline-none transition-all h-32 resize-none" />
                    <button type="submit" disabled={isCheckingOut} className="w-full bg-amber-500 text-slate-900 sporty-heading py-6 rounded-2xl hover:bg-amber-400 transition-all flex items-center justify-center gap-3 disabled:bg-slate-600 shadow-xl shadow-amber-500/10">
                      {isCheckingOut ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Finalize Order
                    </button>
                  </form>
                </div>
                <div className="bg-slate-700/50 p-8 rounded-[50px] border border-slate-500 h-fit shadow-inner">
                  <h2 className="sporty-heading text-xl italic mb-6 text-slate-100">Order Manifest</h2>
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {cart.map(item => (
                      <div key={`${item.id}-${item.selectedColor}`} className="flex justify-between items-center bg-slate-800 p-4 rounded-2xl border border-slate-500">
                        <span className="font-bold text-sm text-slate-200">{item.name} x {item.quantity}</span>
                        <span className="font-black text-sm text-amber-400">Rs. {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 pt-6 border-t border-slate-500 flex justify-between items-center">
                    <span className="text-lg font-black uppercase italic text-white">Grand Total</span>
                    <span className="text-3xl font-black text-amber-400 italic">Rs. {total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-slate-800 border-t border-slate-600 text-white pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div className="space-y-6">
            <span className="text-3xl font-black italic tracking-tighter">GEAROX<span className="text-amber-400">SPORTS</span></span>
            <p className="text-sm text-slate-400 leading-relaxed">Pakistan's premier engineered cap collection. Modern. Sporty. Unstoppable.</p>
          </div>
          <div className="space-y-6">
            <h4 className="font-black uppercase italic text-lg text-amber-400">Quick Links</h4>
            <div className="flex flex-col gap-4">
              <button onClick={() => setIsVoiceOpen(true)} className="bg-slate-700 border border-slate-600 px-6 py-3 rounded-xl text-xs font-black uppercase text-amber-400 hover:bg-slate-600 transition-all flex items-center gap-2 w-fit shadow-xl shadow-amber-400/5">
                <PhoneCall className="w-4 h-4" /> AI Voice Assistant
              </button>
              <button onClick={() => setCurrentView(ViewState.ADMIN)} className="text-slate-500 hover:text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 w-fit transition-colors">
                <Settings className="w-4 h-4" /> Management Panel
              </button>
            </div>
          </div>
          <div className="md:col-span-2 space-y-4">
             <h4 className="font-black uppercase italic text-lg text-amber-400">Connect</h4>
             <p className="text-sm text-slate-400">WhatsApp: <span className="text-white font-bold">{WHATSAPP_NUMBER}</span></p>
          </div>
        </div>
      </footer>

      <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-[90]">
        <button onClick={() => setIsVoiceOpen(true)} className="bg-amber-500 text-slate-900 p-5 rounded-2xl shadow-[0_10px_40px_rgba(245,158,11,0.3)] hover:scale-110 transition-transform">
          <PhoneCall className="w-6 h-6" />
        </button>
      </div>

      <VoiceAgent isOpen={isVoiceOpen} onClose={() => setIsVoiceOpen(false)} />
    </div>
  );
};

export default App;
