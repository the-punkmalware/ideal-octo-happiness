import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Terminal, Menu, X, Zap, Send } from "lucide-react";

// Modularized Components
import { 
  CustomizationTerminal, 
  LeadCaptureForm, 
  DirectorateConsole, 
  AIStrategyAgent, 
  AnnouncementCard,
  HeroSection,
  PhilosophySection,
  BrandNarrative,
  ServicesSection,
  SOPsSection,
  MissionLogsSection,
  InstitutionalFooter
} from "./components";

// Types
interface Lead {
  name: string;
  email: string;
  phone: string;
  preferredContact: "WhatsApp" | "Email";
  message: string;
  businessScale?: "Startup" | "Mid-Market" | "Enterprise";
  revenueStage?: string;
  timestamp: string;
}

interface Order {
  id: string;
  baseProtocol: string;
  basePrice: string;
  customizations: { name: string; price: number; quantity: number }[];
  totalPrice: number;
  requirements: string;
  websiteInstructions?: string;
  websiteComplexity?: number;
  phone?: string;
  preferredContact: "WhatsApp" | "Email";
  userEmail: string;
  status: "Pending" | "Contacted" | "Paid";
  timestamp: string;
}

interface AppData {
  announcement: string;
  globalOffer?: string;
  globalDiscount?: number;
  projects: any[];
  services: any[];
  catalog: any[];
  portfolio: any[];
  leads: Lead[];
  users: any[];
  orders: Order[];
  inbound_signals: any[];
  announcements: { id: string; message: string; priority: "Low" | "Medium" | "High"; timestamp: string }[];
  promoCodes: { id: string; code: string; value: number; type: "fixed" | "percent"; uses: number; active: boolean }[];
  websiteBasePrice?: number;
}

type View = "Terminal" | "MissionLogs" | "DirectorConsole" | "CustomizationTerminal" | "SOPs" | "Announcements";

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [view, setView] = useState<View>("Terminal");
  const [selectedProtocol, setSelectedProtocol] = useState<any | null>(null);
  const [customCart, setCustomCart] = useState<{ name: string; price: number; quantity: number }[]>([]);
  const [missionRequirements, setMissionRequirements] = useState("");
  const [websiteInstructions, setWebsiteInstructions] = useState("");
  const [websiteComplexity, setWebsiteComplexity] = useState(1);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showBalloons, setShowBalloons] = useState(false);
  const [leadForm, setLeadForm] = useState({ 
    name: "", email: "", phone: "", preferredContact: "WhatsApp" as any, message: "", businessScale: "Startup" as any, revenueStage: "" 
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<any>(null);
  const [accessGranted, setAccessGranted] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [passkey, setPasskey] = useState("");

  const contactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const granted = sessionStorage.getItem("smm_access") === "true";
    if (granted) setAccessGranted(true);
    fetchData();
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsVisible(currentScrollY <= lastScrollY || currentScrollY <= 100);
      setLastScrollY(currentScrollY);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/data");
      setData(await res.json());
    } catch (e) { console.error(e); }
  };

  const calculateTotal = useCallback(() => {
    if (!selectedProtocol) return 0;
    let total = (parseInt(selectedProtocol.price.replace(/[^0-9]/g, "")) || 0) + 
                customCart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    if (selectedProtocol.category === "Custom Website Development") total += ((data?.websiteBasePrice || 9999) * websiteComplexity);
    if (customCart.find(c => c.name === "Kinetic Asset")?.quantity! > 5) total -= 500;
    if (data?.globalDiscount) total *= (1 - (data.globalDiscount / 100));
    if (appliedPromo) total = appliedPromo.type === "fixed" ? total - appliedPromo.value : total * (1 - (appliedPromo.value / 100));
    return Math.max(0, Math.round(total));
  }, [selectedProtocol, customCart, websiteComplexity, data, appliedPromo]);

  const applyPromo = () => {
    const code = data?.promoCodes?.find(p => p.code === promoCode && p.active);
    if (code) setAppliedPromo(code); else { alert("INVALID CODE"); setAppliedPromo(null); }
  };

  const handlePasskeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkey === "SMM2026") {
      setAccessGranted(true);
      sessionStorage.setItem("smm_access", "true");
      setShowAuthModal(false);
      transitionView("DirectorConsole");
    } else {
      setShowAuthModal(false);
    }
    setPasskey("");
  };

  const handleNavClick = (v: View) => {
    if (v === "DirectorConsole" && !accessGranted) {
      setShowAuthModal(true);
    } else {
      transitionView(v);
    }
  };

  const handleAISuggestion = (suggestion: any) => {
    if (suggestion.protocolId) setSelectedProtocol(data?.services.find(s => s.id === suggestion.protocolId));
    if (suggestion.catalogItems) setCustomCart(suggestion.catalogItems.map((item: any) => ({
      name: item.name, price: parseInt(data?.catalog.find(c => c.name === item.name)?.price.replace(/[^0-9]/g, "") || "0"), quantity: item.quantity
    })));
    transitionView("CustomizationTerminal");
  };

  const transitionView = (newView: View) => {
    setIsLoading(true);
    setTimeout(() => { setView(newView); setIsLoading(false); window.scrollTo(0, 0); }, 800);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(leadForm) });
    if (res.ok) {
      setShowBalloons(true);
      setLeadForm({ name: "", email: "", phone: "", preferredContact: "WhatsApp", message: "", businessScale: "Startup", revenueStage: "" });
      fetchData();
      setTimeout(() => setShowBalloons(false), 3000);
    }
  };

  const submitOrder = async () => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        order: { baseProtocol: selectedProtocol?.name, basePrice: selectedProtocol?.price, customizations: customCart, totalPrice: calculateTotal(), requirements: missionRequirements, websiteInstructions: selectedProtocol?.category === "Custom Website Development" ? websiteInstructions : undefined, websiteComplexity: selectedProtocol?.category === "Custom Website Development" ? websiteComplexity : undefined },
        userEmail: "GUEST", phone: leadForm.phone, preferredContact: leadForm.preferredContact, appliedPromoId: appliedPromo?.id
      }),
    });
    if (res.ok) {
      setShowBalloons(true);
      setTimeout(() => setShowBalloons(false), 3000);
      setView("Terminal");
      setSelectedProtocol(null); setCustomCart([]); setMissionRequirements(""); setWebsiteInstructions(""); setWebsiteComplexity(1);
      fetchData();
    }
  };

  if (!data) return <div className="flex items-center justify-center h-screen bg-[#0e1117] text-[#ff0000] font-mono">INITIALIZING...</div>;

  return (
    <div className="min-h-screen bg-[#0e1117] text-white font-mono selection:bg-[#ff0000] selection:text-white pb-24">
      <div className="fixed top-0 w-full bg-black border-b border-[#ff0000] z-[120] h-8 flex items-center overflow-hidden">
        <div className="animate-marquee text-[#ff0000] text-xs uppercase tracking-widest whitespace-nowrap">{data.announcement} • {data.announcement}</div>
      </div>

      <motion.nav animate={{ y: isVisible ? 0 : -100 }} className="fixed top-8 w-full bg-[#0e1117]/60 backdrop-blur-xl border-b border-white/10 z-[110] px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setView("Terminal")}>
          <div className="w-8 h-8 bg-[#ff0000] flex items-center justify-center glow-red"><Terminal size={20} className="text-white" /></div>
          <span className="text-lg font-bold tracking-tighter font-display uppercase">SYNC MATRIX <span className="text-[#ff0000]">MEDIA</span></span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-[10px] font-bold uppercase tracking-[0.2em]">
          {["Terminal", "Announcements", "MissionLogs", "SOPs", "DirectorConsole"].map((v) => (
            <button key={v} onClick={() => handleNavClick(v as View)} className={`hover:text-[#ff0000] transition-colors ${view === v ? 'text-[#ff0000]' : 'text-white/60'}`}>{v.replace("MissionLogs", "Intelligence").replace("DirectorConsole", "Directorate")}</button>
          ))}
        </div>
        <button className="md:hidden text-[#ff0000]" onClick={() => setIsMenuOpen(!isMenuOpen)}>{isMenuOpen ? <X /> : <Menu />}</button>
      </motion.nav>

      <AnimatePresence>{isMenuOpen && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed inset-0 bg-[#0e1117] z-[105] pt-32 px-6 md:hidden">
          <div className="flex flex-col gap-8 text-2xl uppercase tracking-widest">
            {["Terminal", "Announcements", "MissionLogs", "DirectorConsole"].map(v => (
              <button key={v} onClick={() => { handleNavClick(v as View); setIsMenuOpen(false); }} className="text-left hover:text-[#ff0000]">{v.replace("DirectorConsole", "Directorate")}</button>
            ))}
          </div>
        </motion.div>
      )}</AnimatePresence>

      <main className="pt-40 pb-20 px-6 max-w-7xl mx-auto flex flex-col gap-12">
        {view === "Terminal" && <><HeroSection onInitiate={() => contactRef.current?.scrollIntoView({ behavior: "smooth" })} /><PhilosophySection /><BrandNarrative /><ServicesSection data={data} onSelectProtocol={(p: any) => { setSelectedProtocol(p); transitionView("CustomizationTerminal"); }} /><div ref={contactRef}><LeadCaptureForm leadForm={leadForm} setLeadForm={setLeadForm} handleLeadSubmit={handleLeadSubmit} /></div></>}
        {view === "Announcements" && <div className="space-y-12 max-w-4xl mx-auto w-full"><div className="flex items-center gap-4"><h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3 font-display"><Send className="text-[#ff0000]" />System Broadcasts</h2><div className="h-px flex-1 bg-white/10"></div></div><div className="space-y-6">{(data.announcements || []).length === 0 ? <div className="p-12 glass-panel text-center text-white/20 font-mono uppercase tracking-widest">No active broadcasts.</div> : data.announcements.slice().reverse().map((a: any) => <AnnouncementCard key={a.id} announcement={a} />)}</div></div>}
        {view === "MissionLogs" && <MissionLogsSection data={data} />}
        {view === "SOPs" && <SOPsSection />}
        {view === "DirectorConsole" && accessGranted && <DirectorateConsole data={data} handleAdminUpdate={(newData: any) => fetch("/api/admin/update", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ newData }) }).then(r => r.ok && setData(newData))} password="BYPASS" setPassword={() => {}} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />}
        {view === "CustomizationTerminal" && selectedProtocol && <CustomizationTerminal data={data} selectedProtocol={selectedProtocol} customCart={customCart} setCustomCart={setCustomCart} missionRequirements={missionRequirements} setMissionRequirements={setMissionRequirements} websiteInstructions={websiteInstructions} setWebsiteInstructions={setWebsiteInstructions} websiteComplexity={websiteComplexity} setWebsiteComplexity={setWebsiteComplexity} submitOrder={submitOrder} generateInvoice={() => {}} cancelMission={() => { transitionView("Terminal"); setSelectedProtocol(null); }} calculateTotal={calculateTotal} promoCode={promoCode} setPromoCode={setPromoCode} appliedPromo={appliedPromo} applyPromo={applyPromo} />}
      </main>

      <AnimatePresence>{isLoading && <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center space-y-6"><div className="w-64 h-1 bg-white/10 relative overflow-hidden"><motion.div initial={{ x: "-100%" }} animate={{ x: "100%" }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} className="absolute inset-0 bg-[#ff0000] glow-red" /></div><div className="text-[10px] text-[#ff0000] font-bold uppercase tracking-[0.3em] animate-pulse font-display">System Initializing...</div></div>}</AnimatePresence>
      <div className="fixed bottom-8 left-8 z-50 flex items-center gap-3 glass-panel px-4 py-2"><div className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></div><span className="text-[9px] font-bold uppercase tracking-widest text-white/60 font-display">System Status: Operational</span></div>
      <AIStrategyAgent data={data} onSuggest={handleAISuggestion} />
      <AnimatePresence>{showBalloons && <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center overflow-hidden">{[...Array(20)].map((_, i) => <motion.div key={i} initial={{ y: "100vh", x: Math.random() * 100 - 50 + "vw" }} animate={{ y: "-100vh" }} exit={{ opacity: 0 }} transition={{ duration: 2 + Math.random() * 2, ease: "easeOut" }} className="absolute text-4xl">🎈</motion.div>)}<motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="bg-[#ff0000] text-white px-8 py-4 font-black uppercase tracking-tighter border-4 border-white shadow-[0_0_50px_rgba(255,0,0,0.5)]">TRANSMISSION SUCCESSFUL</motion.div></div>}</AnimatePresence>
      <InstitutionalFooter />
      
      <AnimatePresence>
        {showAuthModal && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-md p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md glass-panel p-8 space-y-8 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#ff0000] to-transparent"></div>
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-black uppercase tracking-tighter font-display">Directorate Access</h2>
                <p className="text-[10px] text-white/40 uppercase tracking-widest">Security Clearance Required</p>
              </div>
              
              <form onSubmit={handlePasskeySubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase text-white/60 font-bold tracking-widest">Security Key</label>
                  <input 
                    type="password"
                    autoFocus
                    value={passkey}
                    onChange={(e) => setPasskey(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 p-4 outline-none focus:border-[#ff0000] transition-all font-mono text-center tracking-[0.5em]"
                    placeholder="••••••••"
                  />
                </div>
                <div className="flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowAuthModal(false)}
                    className="flex-1 py-3 text-[10px] font-bold uppercase tracking-widest border border-white/10 hover:bg-white/5 transition-all"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 text-[10px] font-bold uppercase tracking-widest bg-[#ff0000] text-white glow-red hover:bg-[#cc0000] transition-all"
                  >
                    Authorize
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
