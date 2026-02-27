import React, { useState } from 'react';
import { InsideMountIcon, OutsideMountIcon, InstallIcon, LogoIcon } from '../components/Graphics';
import { Plus, Trash2, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';
import { cn } from '../lib/utils';

const Tooltip = ({ children, content }: { children: React.ReactNode, content: React.ReactNode }) => {
  const [isVisible, setIsVisible] = useState(false);
  
  return (
    <div 
      className="relative inline-flex items-center ml-1.5"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onClick={() => setIsVisible(!isVisible)}
    >
      {children}
      {isVisible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 max-w-[85vw] p-3 bg-slate-900 text-white text-xs rounded-lg shadow-xl z-50 font-normal normal-case tracking-normal leading-relaxed">
          {content}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
        </div>
      )}
    </div>
  );
};

type WindowData = {
  id: string;
  room: string;
  width: string;
  height: string;
  mount: 'Inside' | 'Outside';
  roll: 'Front' | 'Rear';
  shade_type: 'Zebra' | 'Roller' | 'Roman';
  fabric: string;
  cassette_shape: 'Rounded' | 'Square';
  cassette_type: 'Fabric-covered' | 'Non-covered';
};

export default function ClientPage() {
  const [windows, setWindows] = useState<WindowData[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Form State
  const [room, setRoom] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [mount, setMount] = useState<'Inside' | 'Outside'>('Inside');
  const [roll, setRoll] = useState<'Front' | 'Rear'>('Rear');
  const [shadeType, setShadeType] = useState<'Zebra' | 'Roller' | 'Roman'>('Roller');
  const [fabric, setFabric] = useState('');
  const [cassetteShape, setCassetteShape] = useState<'Rounded' | 'Square'>('Square');
  const [cassetteType, setCassetteType] = useState<'Fabric-covered' | 'Non-covered'>('Non-covered');

  // Client Info State
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  const handleAddWindow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!room || !width || !height) return;

    const newWindow: WindowData = {
      id: crypto.randomUUID(),
      room,
      width,
      height,
      mount,
      roll,
      shade_type: shadeType,
      fabric,
      cassette_shape: cassetteShape,
      cassette_type: cassetteType,
    };

    setWindows([...windows, newWindow]);
    
    // Reset basic fields for next window, keep preferences
    setRoom('');
    setWidth('');
    setHeight('');
  };

  const handleRemoveWindow = (id: string) => {
    setWindows(windows.filter(w => w.id !== id));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (windows.length === 0 || !clientName) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: clientName,
          email: clientEmail,
          phone: clientPhone,
          windows
        })
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        alert('Failed to submit order. Please try again.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-3xl font-semibold text-slate-900 mb-2">Order Submitted</h2>
          <p className="text-slate-600 mb-8">Thank you, {clientName}. We have received your measurements and will be in touch shortly with your fabric samples and next steps.</p>
          
          <div className="text-left bg-slate-50 p-6 rounded-xl border border-slate-100">
            <h3 className="font-medium text-slate-900 mb-4">Your Measurement Summary</h3>
            <div className="space-y-3">
              {windows.map((w, i) => (
                <div key={w.id} className="flex justify-between text-sm py-2 border-b border-slate-200 last:border-0">
                  <span className="font-medium text-slate-700">{i + 1}. {w.room}</span>
                  <span className="text-slate-500 font-mono">{w.width}" W × {w.height}" H • {w.shade_type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <LogoIcon className="w-10 h-10 text-white" />
            <h1 className="text-4xl font-semibold tracking-tight">Simple Shades™</h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl">
            Premium Zebra, Roller, and Roman shades. Simple to measure, simple to install. 
            Follow the guide below to build your order.
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Instructions & Form */}
        <div className="lg:col-span-7 space-y-12">
          
          {/* Instructions */}
          <section>
            <h2 className="text-2xl font-semibold text-slate-900 mb-6">1. How to Measure</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <InsideMountIcon className="w-full h-32 text-slate-400 mb-4" />
                <h3 className="font-medium text-slate-900 mb-2">Inside Mount</h3>
                <p className="text-sm text-slate-600">
                  Measure the exact width and height inside the window frame. We will make the necessary deductions.
                </p>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <OutsideMountIcon className="w-full h-32 text-slate-400 mb-4" />
                <h3 className="font-medium text-slate-900 mb-2">Outside Mount</h3>
                <p className="text-sm text-slate-600">
                  Measure the exact width and height you want the shade to cover. Add 4" to width and height for optimal coverage.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-slate-900 mb-6">2. Easy Installation</h2>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-6">
              <InstallIcon className="w-24 h-24 text-slate-400 shrink-0" />
              <div>
                <h3 className="font-medium text-slate-900 mb-2">One Screw, Clip In</h3>
                <p className="text-sm text-slate-600">
                  Installation is incredibly simple. Just use one screw per bracket to secure it to the wall or frame, then clip the shade cassette directly into the brackets.
                </p>
              </div>
            </div>
          </section>

          {/* Builder Form */}
          <section>
            <h2 className="text-2xl font-semibold text-slate-900 mb-6">3. Add Windows</h2>
            <form onSubmit={handleAddWindow} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Room / Window Name</label>
                  <input required type="text" value={room} onChange={e => setRoom(e.target.value)} placeholder="e.g. Kitchen Sink" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Width (in)</label>
                  <input required type="number" step="0.125" value={width} onChange={e => setWidth(e.target.value)} placeholder="34.5" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Height (in)</label>
                  <input required type="number" step="0.125" value={height} onChange={e => setHeight(e.target.value)} placeholder="60" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all font-mono" />
                </div>
                <div>
                  <label className="flex items-center text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Mount
                    <Tooltip content={
                      <div className="space-y-1">
                        <strong className="block text-slate-100">Inside vs Outside Mount</strong>
                        <p className="text-slate-300">Inside mount fits inside the window frame for a clean look. Outside mount goes above/around the frame, which is better for blocking light or if your window depth is too shallow.</p>
                      </div>
                    }>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 cursor-help transition-colors" />
                    </Tooltip>
                  </label>
                  <select value={mount} onChange={e => setMount(e.target.value as any)} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all">
                    <option value="Inside">Inside</option>
                    <option value="Outside">Outside</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div>
                  <label className="flex items-center text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Shade Type
                    <Tooltip content={
                      <div className="space-y-1">
                        <strong className="block text-slate-100">Shade Types</strong>
                        <p className="text-slate-300"><strong>Zebra:</strong> Alternating sheer and solid bands for adjustable light control.<br/><strong>Roller:</strong> Clean, modern, rolls up completely.<br/><strong>Roman:</strong> Elegant fabric folds.</p>
                      </div>
                    }>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 cursor-help transition-colors" />
                    </Tooltip>
                  </label>
                  <div className="flex gap-3">
                    {['Zebra', 'Roller', 'Roman'].map(t => (
                      <label key={t} className="flex-1 cursor-pointer">
                        <input type="radio" name="shadeType" value={t} checked={shadeType === t} onChange={() => setShadeType(t as any)} className="sr-only" />
                        <div className={cn("text-center py-2 px-3 text-sm rounded-lg border transition-all", shadeType === t ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300")}>
                          {t}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="flex items-center text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Roll Direction
                    <Tooltip content={
                      <div className="space-y-1">
                        <strong className="block text-slate-100">Roll Direction</strong>
                        <p className="text-slate-300"><strong>Rear (Standard):</strong> Shade falls closer to the glass for better light blockage.<br/><strong>Front (Reverse):</strong> Shade falls over the front of the roll, clearing window handles or cranks.</p>
                      </div>
                    }>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 cursor-help transition-colors" />
                    </Tooltip>
                  </label>
                  <div className="flex gap-3">
                    {['Front', 'Rear'].map(r => (
                      <label key={r} className="flex-1 cursor-pointer">
                        <input type="radio" name="roll" value={r} checked={roll === r} onChange={() => setRoll(r as any)} className="sr-only" />
                        <div className={cn("text-center py-2 px-3 text-sm rounded-lg border transition-all", roll === r ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300")}>
                          {r}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Fabric Selection</label>
                  <input type="text" value={fabric} onChange={e => setFabric(e.target.value)} placeholder="e.g. Light Filtering Linen, or leave blank to decide later" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all" />
                </div>
                <div>
                  <label className="flex items-center text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Cassette Shape
                    <Tooltip content={
                      <div className="space-y-1">
                        <strong className="block text-slate-100">Cassette Shape</strong>
                        <p className="text-slate-300">The cassette is the top housing that hides the roller mechanism. Choose Square for a modern look or Rounded for a softer aesthetic.</p>
                      </div>
                    }>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 cursor-help transition-colors" />
                    </Tooltip>
                  </label>
                  <div className="flex gap-3">
                    {['Square', 'Rounded'].map(s => (
                      <label key={s} className="flex-1 cursor-pointer">
                        <input type="radio" name="cassetteShape" value={s} checked={cassetteShape === s} onChange={() => setCassetteShape(s as any)} className="sr-only" />
                        <div className={cn("text-center py-2 px-3 text-sm rounded-lg border transition-all", cassetteShape === s ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300")}>
                          {s}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="flex items-center text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                    Cassette Finish
                    <Tooltip content={
                      <div className="space-y-1">
                        <strong className="block text-slate-100">Cassette Finish</strong>
                        <p className="text-slate-300"><strong>Fabric-covered:</strong> Matches the shade material for a seamless look.<br/><strong>Non-covered:</strong> A sleek, exposed metal finish.</p>
                      </div>
                    }>
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 cursor-help transition-colors" />
                    </Tooltip>
                  </label>
                  <div className="flex gap-3">
                    {['Non-covered', 'Fabric-covered'].map(c => (
                      <label key={c} className="flex-1 cursor-pointer">
                        <input type="radio" name="cassetteType" value={c} checked={cassetteType === c} onChange={() => setCassetteType(c as any)} className="sr-only" />
                        <div className={cn("text-center py-2 px-3 text-sm rounded-lg border transition-all", cassetteType === c ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300")}>
                          {c.split('-')[0]}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 font-medium rounded-xl flex items-center justify-center gap-2 transition-colors">
                <Plus className="w-5 h-5" />
                Add Window
              </button>
            </form>
          </section>

        </div>

        {/* Right Column: The List & Submit */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 space-y-6">
            
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col max-h-[600px]">
              <div className="p-6 border-b border-slate-100 bg-slate-50">
                <h2 className="text-xl font-semibold text-slate-900">Your Windows</h2>
                <p className="text-sm text-slate-500 mt-1">{windows.length} items added</p>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 space-y-4">
                {windows.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <p>No windows added yet.</p>
                    <p className="text-sm mt-1">Use the form to start building your order.</p>
                  </div>
                ) : (
                  windows.map((w, i) => (
                    <div key={w.id} className="group relative bg-slate-50 border border-slate-200 p-4 rounded-xl pr-12">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-slate-900">{i + 1}. {w.room}</h4>
                        <button onClick={() => handleRemoveWindow(w.id)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-y-1 text-sm text-slate-600">
                        <span className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-slate-200 w-fit">{w.width}" × {w.height}"</span>
                        <span className="text-right">{w.mount} Mount</span>
                        <span>{w.shade_type}</span>
                        <span className="text-right">{w.roll} Roll</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form onSubmit={handleSubmitOrder} className={cn("bg-white p-6 rounded-2xl border shadow-sm space-y-4 transition-all", windows.length === 0 ? "opacity-60 border-slate-200 grayscale-[0.5]" : "border-slate-300")}>
              <div>
                <h3 className="font-medium text-slate-900">Finalize Request</h3>
                {windows.length === 0 && (
                  <p className="text-sm text-slate-500 mt-1">Add at least one window above to submit.</p>
                )}
              </div>
              <div>
                <input disabled={windows.length === 0} required type="text" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Your Name" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all disabled:opacity-50" />
              </div>
              <div>
                <input disabled={windows.length === 0} required type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="Email Address" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all disabled:opacity-50" />
              </div>
              <div>
                <input disabled={windows.length === 0} type="tel" value={clientPhone} onChange={e => setClientPhone(e.target.value)} placeholder="Phone Number (Optional)" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all disabled:opacity-50" />
              </div>
              <button disabled={windows.length === 0 || isSubmitting} type="submit" className="w-full py-3 mt-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {isSubmitting ? 'Submitting...' : 'Submit Order Request'}
                {!isSubmitting && <ChevronRight className="w-5 h-5" />}
              </button>
            </form>

          </div>
        </div>

      </main>
    </div>
  );
}
