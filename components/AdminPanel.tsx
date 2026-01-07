
import React, { useState, useRef } from 'react';
import { Product } from '../types';
import { CATEGORIES } from '../constants';
import { 
  Plus, Edit2, Trash2, Save, X, ArrowLeft, BarChart3, Package, Users, Eye, UploadCloud, FileSpreadsheet, Loader2
} from 'lucide-react';

interface AdminPanelProps {
  products: Product[];
  onUpdateProducts: (products: Product[]) => void;
  onExit: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ products, onUpdateProducts, onExit }) => {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const totalViews = products.reduce((acc, p) => acc + (p.views || 0), 0);
  const topProduct = [...products].sort((a, b) => (b.views || 0) - (a.views || 0))[0];

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const colorsInput = formData.get('colors') as string;
    const colorsArray = colorsInput 
      ? colorsInput.split(',').map(c => c.trim()).filter(Boolean)
      : (editingProduct?.colors || ['Standard']);

    const productData: Product = {
      id: editingProduct?.id || Date.now().toString(),
      name: formData.get('name') as string,
      brand: formData.get('brand') as string,
      category: formData.get('category') as string,
      price: Number(formData.get('price')),
      condition: Number(formData.get('condition')),
      image: formData.get('image') as string,
      description: formData.get('description') as string,
      rating: editingProduct?.rating || 4.5,
      reviews: editingProduct?.reviews || 0,
      colors: colorsArray,
      views: editingProduct?.views || 0
    };

    if (isAdding) {
      onUpdateProducts([...products, productData]);
    } else {
      onUpdateProducts(products.map(p => p.id === productData.id ? productData : p));
    }
    
    setEditingProduct(null);
    setIsAdding(false);
  };

  const deleteProduct = (id: string) => {
    if (window.confirm("Authorize permanent deletion of this record?")) onUpdateProducts(products.filter(p => p.id !== id));
  };

  const downloadTemplate = () => {
    const headers = "name,brand,category,price,condition,image,description,colors\n";
    const example = "Example Cap,Nike,Snapback,2500,9,https://image-url.com,Elite comfort cap,\"Black, White\"";
    const blob = new Blob([headers + example], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gearox_inventory_template.csv';
    a.click();
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n').filter(row => row.trim() !== '');
      
      // Skip header
      const dataRows = rows.slice(1);
      const newProducts: Product[] = dataRows.map((row, index) => {
        // Regex to handle CSV commas inside quotes correctly
        const values = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
        if (!values || values.length < 7) return null;

        const clean = (val: string) => val.replace(/^"|"$/g, '').trim();

        return {
          id: `bulk-${Date.now()}-${index}`,
          name: clean(values[0]),
          brand: clean(values[1]),
          category: clean(values[2]),
          price: Number(clean(values[3])),
          condition: Math.min(10, Math.max(1, Number(clean(values[4])))),
          image: clean(values[5]),
          description: clean(values[6]),
          colors: values[7] ? clean(values[7]).split(',').map(c => c.trim()) : ['Standard'],
          rating: 4.5,
          reviews: 0,
          views: 0
        };
      }).filter(p => p !== null) as Product[];

      onUpdateProducts([...products, ...newProducts]);
      setIsImporting(false);
      alert(`Success: ${newProducts.length} assets merged into inventory.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-950 p-8 md:p-16 animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto space-y-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
          <div className="space-y-4">
            <button onClick={onExit} className="flex items-center gap-3 text-slate-500 hover:text-teal-400 transition-all mb-4 text-[10px] font-black uppercase tracking-[0.4em] group">
               <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
               Exit Mainframe
            </button>
            <h1 className="text-7xl sporty-heading italic text-white tracking-tighter">HQ Control</h1>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <button 
              onClick={downloadTemplate}
              className="bg-slate-900 border border-white/10 text-slate-400 text-[10px] font-black uppercase tracking-widest px-8 py-6 rounded-[32px] hover:text-white transition-all flex items-center gap-3"
            >
              <FileSpreadsheet className="w-5 h-5" />
              Template
            </button>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleCsvUpload} 
              accept=".csv" 
              className="hidden" 
            />
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 text-[10px] font-black uppercase tracking-widest px-8 py-6 rounded-[32px] hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-3"
            >
              {isImporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
              Bulk Import
            </button>

            <button onClick={() => { setIsAdding(true); setEditingProduct(null); }} className="bg-teal-400 text-slate-950 sporty-heading px-12 py-6 rounded-[32px] flex items-center gap-4 hover:bg-white transition-all shadow-2xl shadow-teal-400/20">
              <Plus className="w-6 h-6" />
              Register Asset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-10 rounded-[48px] shadow-2xl space-y-4 relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:opacity-10 transition-opacity">
               <Eye className="w-40 h-40 text-white" />
            </div>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Total Interactions</span>
            <p className="text-6xl font-black italic text-white tracking-tighter">{totalViews.toLocaleString()}</p>
          </div>
          <div className="glass-panel p-10 rounded-[48px] shadow-2xl space-y-4 relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:opacity-10 transition-opacity">
               <Package className="w-40 h-40 text-white" />
            </div>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Managed SKUs</span>
            <p className="text-6xl font-black italic text-teal-400 tracking-tighter">{products.length}</p>
          </div>
          <div className="glass-panel p-10 rounded-[48px] shadow-2xl space-y-4 relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:opacity-10 transition-opacity">
               <BarChart3 className="w-40 h-40 text-white" />
            </div>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Performance Alpha</span>
            <p className="text-2xl font-black italic truncate text-white uppercase tracking-tight">{topProduct?.name || '---'}</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-white/5 rounded-[60px] overflow-hidden shadow-2xl relative">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 to-indigo-500 opacity-50"></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
                  <th className="p-10">Asset Name</th>
                  <th className="p-10">Brand Identity</th>
                  <th className="p-10">Cond.</th>
                  <th className="p-10">Market Value</th>
                  <th className="p-10 text-right">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map(product => (
                  <tr key={product.id} className="group hover:bg-white/[0.02] transition-all duration-300">
                    <td className="p-10">
                      <div className="flex items-center gap-8">
                        <img src={product.image} className="w-20 h-20 rounded-[28px] object-cover bg-slate-950 border border-white/10" alt="" />
                        <div>
                          <p className="text-xl font-bold text-white group-hover:text-teal-400 transition-colors tracking-tight">{product.name}</p>
                          <p className="text-[10px] text-slate-600 uppercase tracking-widest font-black mt-1">{product.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-10">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] bg-white/5 px-4 py-2 rounded-full border border-white/5">{product.brand}</span>
                    </td>
                    <td className="p-10">
                       <div className="flex items-center gap-2">
                          <span className="font-black text-white italic">{product.condition}/10</span>
                          <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                             <div className="h-full bg-teal-400" style={{ width: `${product.condition * 10}%` }}></div>
                          </div>
                       </div>
                    </td>
                    <td className="p-10 font-black italic text-2xl text-white tracking-tighter">Rs. {product.price.toLocaleString()}</td>
                    <td className="p-10 text-right space-x-4">
                      <button onClick={() => { setEditingProduct(product); setIsAdding(false); }} className="p-4 bg-slate-950 border border-white/10 hover:border-teal-400/50 text-slate-500 hover:text-teal-400 rounded-2xl transition-all"><Edit2 className="w-5 h-5" /></button>
                      <button onClick={() => deleteProduct(product.id)} className="p-4 bg-slate-950 border border-white/10 hover:border-red-500/50 text-slate-500 hover:text-red-400 rounded-2xl transition-all"><Trash2 className="w-5 h-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {(editingProduct || isAdding) && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-3xl flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-white/10 w-full max-w-2xl rounded-[64px] overflow-hidden shadow-[0_50px_150px_rgba(0,0,0,0.8)] animate-in zoom-in duration-500">
            <div className="p-12 border-b border-white/5 flex justify-between items-center bg-white/5">
              <h2 className="sporty-heading text-4xl italic text-white tracking-tighter">{isAdding ? 'Register SKU' : 'Modify Record'}</h2>
              <button onClick={() => { setEditingProduct(null); setIsAdding(false); }} className="p-4 hover:bg-white/5 rounded-full text-slate-500 transition-colors"><X className="w-10 h-10" /></button>
            </div>
            <form onSubmit={handleSave} className="p-12 grid md:grid-cols-2 gap-8">
              <input name="name" defaultValue={editingProduct?.name} placeholder="Product Name" required className="w-full bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none font-bold placeholder:text-slate-700" />
              <input name="brand" defaultValue={editingProduct?.brand} placeholder="Brand Name" required className="w-full bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none font-bold placeholder:text-slate-700" />
              <select name="category" defaultValue={editingProduct?.category} className="w-full bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none font-bold">
                {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-600 ml-6 tracking-widest">Cond. Scale (1-10)</label>
                <input name="condition" type="number" min="1" max="10" defaultValue={editingProduct?.condition || 9} required className="w-full bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none font-bold" />
              </div>
              <input name="price" type="number" defaultValue={editingProduct?.price} placeholder="Price PKR" required className="w-full bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none font-bold placeholder:text-slate-700" />
              <input name="colors" defaultValue={editingProduct?.colors.join(', ')} placeholder="Colors (Comma separated)" required className="w-full bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none font-bold placeholder:text-slate-700" />
              <input name="image" defaultValue={editingProduct?.image} placeholder="Source Image URL" required className="w-full md:col-span-2 bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none placeholder:text-slate-700" />
              <textarea name="description" defaultValue={editingProduct?.description} placeholder="Asset Specifications" required className="w-full md:col-span-2 bg-slate-950/50 border border-white/10 rounded-[28px] px-8 py-5 text-white focus:border-teal-400 outline-none h-40 resize-none placeholder:text-slate-700" />
              <div className="md:col-span-2 flex justify-end gap-8 pt-10 border-t border-white/5">
                <button type="submit" className="bg-teal-400 text-slate-950 sporty-heading px-14 py-6 rounded-[32px] flex items-center gap-4 hover:bg-white transition-all shadow-2xl shadow-teal-400/20"><Save className="w-6 h-6" />Authorize Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
