import React, { useState, useMemo } from "react";
import { jsPDF } from "jspdf";
import { 
  Terminal, 
  ShieldCheck, 
  LayoutDashboard, 
  Package, 
  Send, 
  Trash2, 
  Plus, 
  Search,
  Lock,
  ChevronRight,
  Monitor,
  Database,
  ExternalLink,
  Play,
  Mail,
  Layers,
  Zap,
  Download,
  MessageSquare,
  Check,
  FileText,
  Phone,
  X,
  Tag,
  Users,
  Instagram,
  Briefcase
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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
  customizations: {
    name: string;
    price: number;
    quantity: number;
  }[];
  totalPrice: number;
  finalPrice?: number;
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
  scalePricing?: {
    Startup: string;
    MidMarket: string;
    Enterprise: string;
  };
  websiteBasePrice?: number;
}

// --- Memoized Input Component ---
const MemoInput = React.memo(({ label, ...props }: any) => (
  <div className="space-y-2">
    {label && <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">{label}</label>}
    <input 
      {...props}
      className="w-full bg-black/40 border border-white/10 p-4 focus:border-[#ff0000] outline-none transition-all glass-panel font-mono text-sm"
    />
  </div>
));

const MemoTextArea = React.memo(({ label, ...props }: any) => (
  <div className="space-y-2">
    {label && <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">{label}</label>}
    <textarea 
      {...props}
      className="w-full bg-black/40 border border-white/10 p-4 focus:border-[#ff0000] outline-none transition-all glass-panel font-mono text-sm resize-none"
    />
  </div>
));

// --- Announcement Card ---
export const AnnouncementCard = React.memo(({ announcement, onDelete, isAdmin }: any) => {
  const priorityColors = {
    Low: "border-white/10",
    Medium: "border-yellow-500/50",
    High: "border-[#ff0000]"
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-6 glass-panel border-l-4 ${priorityColors[announcement.priority as keyof typeof priorityColors]} relative group`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="text-[10px] uppercase font-bold tracking-widest text-[#ff0000] font-display">
          Broadcast // {new Date(announcement.timestamp).toLocaleString()}
        </div>
        {isAdmin && (
          <button onClick={() => onDelete(announcement.id)} className="text-white/20 hover:text-[#ff0000] transition-colors">
            <Trash2 size={14} />
          </button>
        )}
      </div>
      <p className="text-sm font-mono text-white/80 leading-relaxed">{announcement.message}</p>
    </motion.div>
  );
});

// --- AI Strategy Agent ---
import { GoogleGenAI } from "@google/genai";

export const AIStrategyAgent = React.memo(({ data, onSuggest }: any) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "model"; text: string }[]>([
    { role: "model", text: "Directorate Strategy Agent active. State your mission parameters." }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMsg }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: (process.env.GEMINI_API_KEY || "") });
      const model = "gemini-3-flash-preview";
      
      const systemInstruction = `You are a 'Strategic Advisor' to the Director of Sync Matrix Media (SMM). 
      Your tone is precise, professional, and zero fluff.
      You understand SMM SOPs:
      SOP // 01: Identity Mapping
      SOP // 02: Kinetic Sync
      SOP // 03: Partnership Pipeline
      
      Available Services: ${JSON.stringify(data.services)}
      Available Catalog: ${JSON.stringify(data.catalog)}
      
      Logic:
      - If the client needs 'High Energy' or 'Viral' -> Suggest 'Kinetic Asset' (₹499) from catalog.
      - If the client is 'Enterprise' or 'Large Scale' -> Suggest 'Tier 03 // Prestige Protocol' (₹7,499).
      
      If you suggest a package or item, you MUST include a JSON block at the end of your response in this format:
      [SUGGESTION: {"protocolId": "s3", "catalogItems": [{"name": "Kinetic Asset", "quantity": 1}]}]
      
      Keep responses short and strategic.`;

      const response = await ai.models.generateContent({
        model,
        contents: messages.concat({ role: "user", text: userMsg }).map(m => ({ parts: [{ text: m.text }] })),
        config: { systemInstruction }
      });

      const aiText = response.text || "Communication error.";
      setMessages(prev => [...prev, { role: "model", text: aiText }]);

      // Parse suggestion
      const suggestionMatch = aiText.match(/\[SUGGESTION: (.*?)\]/);
      if (suggestionMatch) {
        try {
          const suggestion = JSON.parse(suggestionMatch[1]);
          onSuggest(suggestion);
        } catch (e) {
          console.error("Failed to parse AI suggestion", e);
        }
      }
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: "model", text: "Strategic link severed. Check API configuration." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-24 right-8 z-[130]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-20 right-0 w-80 md:w-96 glass-panel glow-red overflow-hidden flex flex-col h-[500px]"
          >
            <div className="p-4 border-b border-white/10 bg-[#ff0000]/10 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#ff0000]" />
                <span className="text-[10px] font-bold uppercase tracking-widest font-display">Strategy Agent</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white">
                <X size={16} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${m.role === "user" ? "bg-[#ff0000]/20 border border-[#ff0000]/30" : "bg-white/5 border border-white/10"}`}>
                    {m.text.replace(/\[SUGGESTION:.*?\]/g, "")}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 p-3 rounded-lg animate-pulse">Analyzing...</div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-black/40">
              <div className="flex gap-2">
                <input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="MISSION PARAMETERS..."
                  className="flex-1 bg-black/60 border border-white/10 p-2 text-[10px] outline-none focus:border-[#ff0000]"
                />
                <button onClick={handleSend} className="p-2 bg-[#ff0000] text-white">
                  <Send size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-black border-2 border-[#ff0000] rounded-full flex items-center justify-center glow-red shadow-2xl relative"
      >
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse border-2 border-black"></div>
        <Terminal size={24} className="text-[#ff0000]" />
      </motion.button>
    </div>
  );
});

// --- Landing Page Sections ---
export const HeroSection = React.memo(({ onInitiate }: any) => (
  <section className="relative py-20">
    <motion.div 
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="inline-block px-3 py-1 border border-[#ff0000] text-[#ff0000] text-[10px] font-bold uppercase tracking-widest mb-4 font-display">
        SYSTEM_ACTIVE // V.2026
      </div>
      <h1 className="text-5xl md:text-8xl font-black tracking-tighter leading-none uppercase font-display">
        SYNC MATRIX MEDIA <br />
        <span className="text-[#ff0000] glow-red">SYSTEM_ACTIVE</span>
      </h1>
      <p className="text-lg md:text-xl text-white/60 max-w-2xl font-mono leading-relaxed">
        The Official IT Partner for UN-Verified MUNs. We build the digital backbone for global diplomacy through high-end stealth protocols.
      </p>
      <div className="pt-8">
        <button onClick={onInitiate} className="cyber-button px-12 py-5 text-lg font-bold uppercase glow-red hover:scale-105 transition-transform">
          Initiate Signal
        </button>
      </div>
    </motion.div>
    
    <div className="absolute top-0 right-0 opacity-5 pointer-events-none hidden lg:block">
      <Monitor size={500} className="text-[#ff0000]" />
    </div>
  </section>
));

export const PhilosophySection = React.memo(() => (
  <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
    <div className="p-8 glass-panel border-[#ff0000]/20 space-y-4">
      <div className="text-[#ff0000] font-display text-xs font-bold tracking-widest uppercase">SOP // 01</div>
      <h3 className="text-xl font-bold uppercase font-display">Identity Mapping</h3>
      <p className="text-white/40 text-sm font-mono">We engineer institutional gravity by mapping your brand's core identity into every digital asset.</p>
    </div>
    <div className="p-8 glass-panel border-[#ff0000]/20 space-y-4">
      <div className="text-[#ff0000] font-display text-xs font-bold tracking-widest uppercase">SOP // 02</div>
      <h3 className="text-xl font-bold uppercase font-display">Kinetic Sync</h3>
      <p className="text-white/40 text-sm font-mono">We don't just edit—we engineer retention through synchronized motion and elite visual prestige.</p>
    </div>
    <div className="p-8 glass-panel border-[#ff0000]/20 space-y-4">
      <div className="text-[#ff0000] font-display text-xs font-bold tracking-widest uppercase">Core Philosophy</div>
      <h3 className="text-xl font-bold uppercase font-display">Retention Engineering</h3>
      <p className="text-white/40 text-sm font-mono">Our systems are built to prove that visual prestige is the ultimate currency in global diplomacy.</p>
    </div>
  </section>
));

export const BrandNarrative = React.memo(() => (
  <section className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
    <motion.div 
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      className="space-y-8"
    >
      <div className="text-[#ff0000] font-display text-sm font-bold tracking-widest uppercase">Institutional Identity // 01</div>
      <h2 className="text-4xl md:text-6xl font-black uppercase font-display leading-none">The Collective</h2>
      <p className="text-white/60 leading-relaxed font-mono text-lg">
        Sync Matrix Media (SMM) is a high-velocity media house specialized in institutional identity and digital infrastructure for high-stakes environments. From MUN circuits to corporate boardrooms, we engineer the visual prestige required for global influence.
      </p>
    </motion.div>
    <div className="p-12 glass-panel border-[#ff0000]/20 relative group overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#ff0000]/5 to-transparent"></div>
      <div className="relative z-10 space-y-6">
        <div className="text-5xl font-black font-mono text-white/10 group-hover:text-[#ff0000]/20 transition-colors">99.9%</div>
        <div className="text-xs uppercase tracking-widest font-bold text-white/40">System Uptime Guaranteed</div>
      </div>
    </div>
  </section>
));

export const ServicesSection = React.memo(({ data, onSelectProtocol }: any) => (
  <div className="space-y-32">
    {["Event Protocols", "Specialized Protocols", "Business Growth Division"].map((category) => (
      <section key={category} className="space-y-12">
        <div className="flex items-center gap-4">
          <h2 className="text-3xl font-bold uppercase tracking-tighter">{category}</h2>
          <div className="h-px flex-1 bg-white/10"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {data.services.filter((s: any) => s.category === category).map((pkg: any, idx: number) => (
            <motion.div 
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              transition={{ delay: idx * 0.1 }}
              className="p-8 glass-panel group relative overflow-hidden"
            >
              {pkg.type === "Monthly" && (
                <div className="absolute top-0 right-0 bg-[#ff0000] text-white text-[9px] px-3 py-1 uppercase font-bold font-display">
                  Monthly Retainer
                </div>
              )}
              <div className="text-[#ff0000] mb-4 glow-red inline-block">
                {category === "Business Growth Division" ? <Briefcase size={32} /> : <Package size={32} />}
              </div>
              <h3 className="text-2xl font-bold uppercase mb-2 font-display">{pkg.name}</h3>
              <div className="text-4xl font-black text-[#ff0000] mb-6 font-mono">
                {pkg.price}
                {pkg.type === "Monthly" && <span className="text-sm text-white/40 ml-2">/mo</span>}
              </div>
              <ul className="space-y-3 mb-8 text-white/60 text-sm">
                {pkg.features.map((f: string, i: number) => (
                  <li key={i} className="flex items-center gap-2">
                    <ChevronRight size={14} className="text-[#ff0000]" />
                    {f}
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => onSelectProtocol(pkg)}
                className="w-full py-3 border border-white/20 hover:bg-[#ff0000] hover:border-[#ff0000] transition-all uppercase text-xs font-bold relative z-10 font-display tracking-widest"
              >
                Choose Protocol
              </button>
            </motion.div>
          ))}
        </div>
      </section>
    ))}
  </div>
));

export const SOPsSection = React.memo(() => (
  <div className="space-y-12 max-w-4xl mx-auto">
    <div className="flex items-center gap-4">
      <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3 font-display">
        <ShieldCheck className="text-[#ff0000]" />
        Institutional SOPs
      </h2>
      <div className="h-px flex-1 bg-white/10"></div>
    </div>
    
    <div className="space-y-16">
      {[
        { id: "01", title: "Identity Mapping", desc: "Our first phase involves a deep-dive into the brand's core identity. We map out the visual and strategic landscape to ensure every asset forged aligns with the overarching mission." },
        { id: "02", title: "Kinetic Sync", desc: "The production phase where static concepts become kinetic reality. We utilize high-end filming protocols and motion design to create assets that move with purpose." },
        { id: "03", title: "Partnership Pipeline", desc: "We don't just deliver assets; we build pipelines. Our long-term partnership model ensures continuous growth through weekly strategy syncs and performance monitoring." }
      ].map(sop => (
        <div key={sop.id} className="space-y-6">
          <div className="text-[#ff0000] font-display text-sm font-bold tracking-widest">SOP // {sop.id}</div>
          <h3 className="text-2xl font-bold uppercase font-display">{sop.title}</h3>
          <p className="text-white/60 leading-relaxed font-mono text-sm">{sop.desc}</p>
        </div>
      ))}
    </div>
  </div>
));

export const MissionLogsSection = React.memo(({ data }: any) => (
  <div className="space-y-12">
    <div className="flex items-center gap-4">
      <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3 font-display">
        <Monitor className="text-[#ff0000]" />
        Mission Intelligence & Archive
      </h2>
      <div className="h-px flex-1 bg-white/10"></div>
    </div>
    
    {Array.from(new Set(data.portfolio.map((p: any) => p.category || "General"))).map((category: any) => (
      <div key={category} className="space-y-8 p-8 glass-panel border-[#ff0000]/10">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold uppercase text-[#ff0000] tracking-widest font-display flex items-center gap-3">
            <Database size={18} /> Operation Folder: {category}
          </h3>
          <span className="text-[10px] text-white/20 font-mono uppercase">
            {data.portfolio.filter((p: any) => (p.category || "General") === category).length} Assets Synced
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {data.portfolio.filter((p: any) => (p.category || "General") === category).map((item: any) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -5 }}
              className="group relative glass-panel overflow-hidden glow-red border-white/5"
            >
              <img 
                src={item.image || undefined} 
                alt={item.title} 
                className="w-full aspect-video object-cover opacity-40 group-hover:opacity-100 transition-all duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-90"></div>
              <div className="absolute bottom-0 left-0 p-6 w-full">
                <div className="text-[9px] text-[#ff0000] uppercase font-bold mb-1 tracking-widest font-display">{item.type}</div>
                <h3 className="text-xl font-bold uppercase mb-4 font-display">{item.title}</h3>
                <a 
                  href={item.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[10px] uppercase font-bold text-white/60 hover:text-[#ff0000] transition-colors font-display tracking-widest"
                >
                  {item.type === "Video" ? <Play size={12} /> : item.type === "PDF" ? <Download size={12} /> : <ExternalLink size={12} />}
                  {item.type === "Video" ? "Watch Log" : item.type === "PDF" ? "Download Brief" : "Visit Site"}
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    ))}
  </div>
));

export const InstitutionalFooter = React.memo(() => (
  <footer className="fixed bottom-0 w-full bg-black/40 backdrop-blur-xl border-t border-[#ff0000]/20 py-4 px-6 z-[90]">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
      <div className="flex items-center gap-8">
        <a href="https://instagram.com/syncmatrix.media" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[9px] uppercase font-bold tracking-widest text-white/60 hover:text-[#ff0000] transition-colors">
          <Instagram size={12} /> @syncmatrix.media
        </a>
        <a href="mailto:syncmatrixmedia.official@gmail.com" className="flex items-center gap-2 text-[9px] uppercase font-bold tracking-widest text-white/60 hover:text-[#ff0000] transition-colors">
          <Mail size={12} /> syncmatrixmedia.official@gmail.com
        </a>
      </div>
      <div className="flex items-center gap-3">
        <p className="text-[9px] text-white/30 uppercase tracking-[0.2em]">
          © 2026 SYNC MATRIX MEDIA // ALL SYSTEMS OPERATIONAL
        </p>
        <span className="pulse-dot w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
      </div>
    </div>
  </footer>
));

// --- Customization Terminal ---
export const CustomizationTerminal = React.memo(({ 
  data, 
  selectedProtocol, 
  customCart, 
  setCustomCart, 
  missionRequirements, 
  setMissionRequirements,
  websiteInstructions,
  setWebsiteInstructions,
  websiteComplexity,
  setWebsiteComplexity,
  submitOrder,
  generateInvoice,
  cancelMission,
  calculateTotal,
  promoCode,
  setPromoCode,
  appliedPromo,
  applyPromo
}: any) => {
  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: Protocol Summary */}
        <div className="lg:col-span-1 space-y-8">
          <div className="p-8 glass-panel relative overflow-hidden glow-red">
            <div className="absolute top-0 right-0 p-2 bg-[#ff0000] text-white text-[10px] font-bold uppercase font-display">
              Selected Base
            </div>
            <h2 className="text-2xl font-bold uppercase mb-2 font-display">{selectedProtocol.name}</h2>
            <div className="text-[#ff0000] font-mono text-xl mb-6">{selectedProtocol.price}</div>
            <div className="space-y-3">
              {selectedProtocol.features.map((f: string, i: number) => (
                <div key={i} className="flex items-start gap-3 text-sm text-white/60 italic">
                  <ChevronRight size={14} className="text-[#ff0000] mt-1 shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 glass-panel">
            <h3 className="text-sm font-bold uppercase mb-4 flex items-center gap-2 font-display">
              <MessageSquare size={16} className="text-[#ff0000]" /> Mission Requirements
            </h3>
            <MemoTextArea 
              value={missionRequirements}
              onChange={(e: any) => setMissionRequirements(e.target.value)}
              placeholder="Describe your specific strategic needs or suggestions..."
              rows={4}
            />
          </div>

          {selectedProtocol.category === "Custom Website Development" && (
            <div className="p-6 glass-panel space-y-6">
              <h3 className="text-sm font-bold uppercase flex items-center gap-2 font-display">
                <Monitor size={16} className="text-[#ff0000]" /> The Web Forge: Custom Web Deployment
              </h3>
              
              <MemoTextArea 
                label="Mission Specs"
                value={websiteInstructions}
                onChange={(e: any) => setWebsiteInstructions(e.target.value)}
                placeholder="E.g., Single page portfolio, E-commerce with 10 products, etc."
                rows={4}
              />

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">Complexity</label>
                  <span className="text-[#ff0000] font-mono text-xs">
                    {websiteComplexity === 1 ? "Low" : websiteComplexity === 2 ? "Medium" : "High"}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="3" 
                  step="1"
                  value={websiteComplexity}
                  onChange={(e) => setWebsiteComplexity(parseInt(e.target.value))}
                  className="w-full accent-[#ff0000]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Center: Customization Matrix */}
        <div className="lg:col-span-1 space-y-6">
          <h3 className="text-sm font-bold uppercase flex items-center gap-2 font-display">
            <Package size={16} className="text-[#ff0000]" /> Customization Matrix
          </h3>
          <div className="space-y-4">
            {data.catalog.map((item: any) => {
              const cartItem = customCart.find((c: any) => c.name === item.name);
              const quantity = cartItem?.quantity || 0;
              const priceNum = parseInt(item.price.replace(/[^0-9]/g, "")) || 0;

              return (
                <div key={item.id} className="p-4 glass-panel flex justify-between items-center group transition-colors">
                  <div>
                    <div className="text-sm font-bold uppercase font-display">{item.name}</div>
                    <div className="text-[10px] text-white/40">{item.price} per unit</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => {
                        if (quantity > 0) {
                          const newCart = [...customCart];
                          const idx = newCart.findIndex((c: any) => c.name === item.name);
                          if (newCart[idx].quantity === 1) {
                            newCart.splice(idx, 1);
                          } else {
                            newCart[idx].quantity -= 1;
                          }
                          setCustomCart(newCart);
                        }
                      }}
                      className="w-8 h-8 flex items-center justify-center border border-white/10 hover:border-[#ff0000] hover:text-[#ff0000] transition-all rounded-full"
                    >
                      -
                    </button>
                    <span className="w-4 text-center font-mono text-sm">{quantity}</span>
                    <button 
                      onClick={() => {
                        const newCart = [...customCart];
                        const idx = newCart.findIndex((c: any) => c.name === item.name);
                        if (idx === -1) {
                          newCart.push({ name: item.name, price: priceNum, quantity: 1 });
                        } else {
                          newCart[idx].quantity += 1;
                        }
                        setCustomCart(newCart);
                      }}
                      className="w-8 h-8 flex items-center justify-center border border-white/10 hover:border-[#ff0000] hover:text-[#ff0000] transition-all rounded-full"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Promo Code Input */}
          <div className="p-6 glass-panel space-y-4">
            <h3 className="text-sm font-bold uppercase flex items-center gap-2 font-display">
              <Tag size={16} className="text-[#ff0000]" /> Alliance Promo Code
            </h3>
            <div className="flex gap-2">
              <input 
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="ENTER CODE"
                className="flex-1 bg-black/40 border border-white/10 p-3 text-xs outline-none focus:border-[#ff0000] glass-panel font-mono"
              />
              <button 
                onClick={applyPromo}
                className="px-6 bg-white/5 border border-white/10 hover:border-[#ff0000] hover:text-[#ff0000] transition-all text-[10px] font-bold uppercase tracking-widest font-display"
              >
                Apply
              </button>
            </div>
            {appliedPromo && (
              <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest flex items-center gap-2">
                <Check size={12} /> Partner Synergy Applied: {appliedPromo.code}
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="lg:col-span-1">
          <div className="sticky top-32 space-y-6">
            <div className="p-8 glass-panel glow-red">
              <h3 className="text-sm font-bold uppercase mb-8 border-b border-white/10 pb-4 font-display">Deployment Actions</h3>
              
              <div className="space-y-3">
                <button 
                  onClick={submitOrder}
                  className="w-full bg-[#ff0000] text-white py-4 font-bold uppercase tracking-widest hover:bg-[#cc0000] transition-all flex items-center justify-center gap-2 glow-red font-display"
                >
                  <Zap size={18} /> Initiate Deployment
                </button>
                <button 
                  onClick={generateInvoice}
                  className="w-full border border-white/20 text-white py-4 font-bold uppercase tracking-widest hover:bg-white/5 transition-all flex items-center justify-center gap-2 font-display"
                >
                  <Download size={18} /> Generate Invoice
                </button>
                <button 
                  onClick={cancelMission}
                  className="w-full text-white/40 py-2 text-xs uppercase hover:text-white transition-colors font-display"
                >
                  Cancel Mission
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

// --- Lead Capture Form ---
export const LeadCaptureForm = React.memo(({ leadForm, setLeadForm, handleLeadSubmit }: any) => {
  return (
    <form onSubmit={handleLeadSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MemoInput 
          required
          label="Identity"
          placeholder="NAME"
          value={leadForm.name}
          onChange={(e: any) => setLeadForm({ ...leadForm, name: e.target.value })}
        />
        <MemoInput 
          required
          label="Email Address"
          type="email" 
          placeholder="EMAIL"
          value={leadForm.email}
          onChange={(e: any) => setLeadForm({ ...leadForm, email: e.target.value })}
        />
        <MemoInput 
          required
          label="Phone (with Country Code)"
          type="tel" 
          placeholder="+91 00000 00000"
          value={leadForm.phone}
          onChange={(e: any) => setLeadForm({ ...leadForm, phone: e.target.value })}
        />
        <div className="space-y-2">
          <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">Preferred Contact</label>
          <div className="flex gap-4">
            <button 
              type="button"
              onClick={() => setLeadForm({ ...leadForm, preferredContact: "WhatsApp" })}
              className={`flex-1 py-4 border font-bold uppercase text-xs transition-all ${leadForm.preferredContact === "WhatsApp" ? "bg-[#ff0000] border-[#ff0000] text-white" : "bg-black/40 border-white/10 text-white/40"}`}
            >
              WhatsApp
            </button>
            <button 
              type="button"
              onClick={() => setLeadForm({ ...leadForm, preferredContact: "Email" })}
              className={`flex-1 py-4 border font-bold uppercase text-xs transition-all ${leadForm.preferredContact === "Email" ? "bg-[#ff0000] border-[#ff0000] text-white" : "bg-black/40 border-white/10 text-white/40"}`}
            >
              Email
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 glass-panel border border-[#ff0000]/20 space-y-6">
        <div className="text-[#ff0000] text-[10px] font-bold uppercase tracking-widest font-display">Business Scale Audit (Optional)</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">Business Scale</label>
            <select 
              value={leadForm.businessScale}
              onChange={(e) => setLeadForm({ ...leadForm, businessScale: e.target.value as any })}
              className="w-full bg-black/40 border border-white/10 p-4 focus:border-[#ff0000] outline-none transition-all glass-panel font-mono text-sm"
            >
              <option value="Startup">Startup</option>
              <option value="Mid-Market">Mid-Market</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
          <MemoInput 
            label="Revenue Stage"
            placeholder="E.G. PRE-SEED, SERIES A, $1M+ ARR"
            value={leadForm.revenueStage}
            onChange={(e: any) => setLeadForm({ ...leadForm, revenueStage: e.target.value })}
          />
        </div>
      </div>

      <MemoTextArea 
        required
        label="Transmission"
        rows={4}
        placeholder="MISSION BRIEF / MESSAGE"
        value={leadForm.message}
        onChange={(e: any) => setLeadForm({ ...leadForm, message: e.target.value })}
      />
      <button type="submit" className="cyber-button w-full py-5 flex items-center justify-center gap-2 font-bold uppercase glow-red">
        <Send size={18} />
        Initiate Transmission
      </button>
    </form>
  );
});

// --- Directorate Console ---
export const DirectorateConsole = React.memo(({ 
  data, 
  handleAdminUpdate, 
  password, 
  setPassword,
  searchQuery,
  setSearchQuery
}: any) => {
  const [consoleTab, setConsoleTab] = useState<"Leads" | "Protocols" | "Forge" | "Broadcast" | "Alliance">("Leads");
  const [forgeForm, setForgeForm] = useState({
    clientName: "",
    dealValue: "",
    serviceTier: "Silver Tier",
    date: new Date().toISOString().split('T')[0],
    type: "MOA" as "MOA" | "Proposal" | "Invoice"
  });

  const [newAnnouncement, setNewAnnouncement] = useState({ message: "", priority: "Low" as "Low" | "Medium" | "High" });
  const [newPromo, setNewPromo] = useState({ code: "", value: 0, type: "percent" as "percent" | "fixed" });

  const handleCreateAnnouncement = () => {
    if (!newAnnouncement.message) return;
    const announcements = data.announcements || [];
    const updated = [...announcements, { id: Date.now().toString(), ...newAnnouncement, timestamp: new Date().toISOString() }];
    handleAdminUpdate({ ...data, announcements: updated });
    setNewAnnouncement({ message: "", priority: "Low" });
  };

  const handleDeleteAnnouncement = (id: string) => {
    const updated = data.announcements.filter((a: any) => a.id !== id);
    handleAdminUpdate({ ...data, announcements: updated });
  };

  const handleCreatePromo = () => {
    if (!newPromo.code) return;
    const promos = data.promoCodes || [];
    const updated = [...promos, { id: Date.now().toString(), ...newPromo, uses: 0, active: true }];
    handleAdminUpdate({ ...data, promoCodes: updated });
    setNewPromo({ code: "", value: 0, type: "percent" });
  };

  const togglePromo = (id: string) => {
    const updated = data.promoCodes.map((p: any) => p.id === id ? { ...p, active: !p.active } : p);
    handleAdminUpdate({ ...data, promoCodes: updated });
  };

  const handleForge = () => {
    const doc = new jsPDF();
    doc.setFont("courier");
    doc.setFontSize(22);
    doc.text(`SYNC MATRIX MEDIA // ${forgeForm.type}`, 20, 20);
    doc.setFontSize(12);
    doc.text(`Date: ${forgeForm.date}`, 20, 35);
    doc.text(`Client: ${forgeForm.clientName}`, 20, 45);
    doc.text(`Value: ${forgeForm.dealValue}`, 20, 55);
    doc.text(`Tier: ${forgeForm.serviceTier}`, 20, 65);
    
    doc.line(20, 75, 190, 75);
    
    doc.setFontSize(14);
    doc.text("OPERATIONAL TERMS", 20, 85);
    doc.setFontSize(10);
    const terms = forgeForm.type === "MOA" 
      ? "This Memorandum of Association establishes the strategic partnership between Sync Matrix Media and the Client. All assets forged under this agreement are subject to SOP // 01 and SOP // 02 protocols. The Client agrees to provide necessary brand assets for Identity Mapping within 48 hours of deployment initiation."
      : forgeForm.type === "Proposal"
      ? "We propose a high-velocity digital infrastructure deployment focused on institutional prestige. Our Kinetic Sync protocol will ensure maximum audience retention and brand gravity. This proposal includes full-stack media production and strategic deployment as per the selected tier."
      : "Institutional Invoice for services rendered. Payment is due within 7 days of deployment completion. All transactions are processed through secure stealth protocols.";
    
    const splitTerms = doc.splitTextToSize(terms, 160);
    doc.text(splitTerms, 20, 95);
    
    doc.text("\n\nAuthorized by Directorate,", 20, 130);
    doc.text("Sync Matrix Media // System Active", 20, 140);
    
    doc.save(`SMM_${forgeForm.type}_${forgeForm.clientName.replace(/\s+/g, '_')}.pdf`);
  };

  const handleReachOut = (target: any) => {
    const body = encodeURIComponent(`Greetings,\n\nWe have received your signal for ${target.baseProtocol || 'your project'}. Initiating System Alignment Call as per SOP // 03.\n\nBest regards,\nDirectorate, Sync Matrix Media`);
    if (target.preferredContact === "WhatsApp" && target.phone) {
      const cleanPhone = target.phone.replace(/\D/g, '');
      window.open(`https://wa.me/${cleanPhone}?text=${body}`, '_blank');
    } else {
      const subject = encodeURIComponent(`SMM // Mission Deployment: ${target.baseProtocol || 'System Alignment'}`);
      window.location.href = `mailto:${target.userEmail || target.email}?subject=${subject}&body=${body}`;
    }
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3 font-display">
          <LayoutDashboard className="text-[#ff0000]" />
          Director Console
        </h2>
        <div className="flex items-center gap-6">
          <div className="flex bg-white/5 p-1 rounded-lg border border-white/10 overflow-x-auto max-w-[600px]">
            {[
              { id: "Leads", label: "Leads & Orders" },
              { id: "Protocols", label: "Protocols" },
              { id: "Forge", label: "Forge" },
              { id: "Broadcast", label: "Broadcast" },
              { id: "Alliance", label: "Alliance" }
            ].map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setConsoleTab(tab.id as any)}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${consoleTab === tab.id ? "bg-[#ff0000] text-white shadow-[0_0_15px_rgba(255,0,0,0.3)]" : "text-white/40 hover:text-white"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {consoleTab === "Protocols" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Announcement Editor */}
          <div className="p-6 glass-panel space-y-4">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Database size={16} /> Global Ticker
            </h3>
            <MemoTextArea 
              value={data.announcement}
              onChange={(e: any) => handleAdminUpdate({ ...data, announcement: e.target.value })}
              rows={3}
            />
          </div>

          {/* Universal Package Editor */}
          <div className="p-6 glass-panel space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
                <Layers size={16} /> Protocol Manager
              </h3>
              <button 
                onClick={() => {
                  const newServices = [...data.services, { id: Date.now().toString(), category: "Event Protocols", name: "NEW PROTOCOL", price: "₹0", type: "One-time", features: [] }];
                  handleAdminUpdate({ ...data, services: newServices });
                }}
                className="text-[#ff0000] border border-[#ff0000] p-1 hover:bg-[#ff0000] hover:text-white transition-all"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {data.services.map((pkg: any, idx: number) => (
                <div key={pkg.id} className="p-4 glass-panel space-y-3 relative">
                  <button 
                    onClick={() => {
                      const newServices = data.services.filter((_: any, i: number) => i !== idx);
                      handleAdminUpdate({ ...data, services: newServices });
                    }}
                    className="absolute top-2 right-2 text-white/20 hover:text-[#ff0000]"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <MemoInput 
                      value={pkg.name}
                      onChange={(e: any) => {
                        const newServices = [...data.services];
                        newServices[idx].name = e.target.value;
                        handleAdminUpdate({ ...data, services: newServices });
                      }}
                      placeholder="Name"
                    />
                    <MemoInput 
                      value={pkg.price}
                      onChange={(e: any) => {
                        const newServices = [...data.services];
                        newServices[idx].price = e.target.value;
                        handleAdminUpdate({ ...data, services: newServices });
                      }}
                      placeholder="Price"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select 
                      value={pkg.category}
                      onChange={(e) => {
                        const newServices = [...data.services];
                        newServices[idx].category = e.target.value;
                        handleAdminUpdate({ ...data, services: newServices });
                      }}
                      className="bg-black border border-white/10 p-2 text-[10px] outline-none"
                    >
                      <option>Event Protocols</option>
                      <option>Specialized Protocols</option>
                      <option>Business Growth Division</option>
                    </select>
                    <select 
                      value={pkg.type}
                      onChange={(e) => {
                        const newServices = [...data.services];
                        newServices[idx].type = e.target.value as any;
                        handleAdminUpdate({ ...data, services: newServices });
                      }}
                      className="bg-black border border-white/10 p-2 text-[10px] outline-none"
                    >
                      <option value="One-time">One-time</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-white/40 uppercase">Features</span>
                      <button 
                        onClick={() => {
                          const newServices = [...data.services];
                          newServices[idx].features.push("New Feature");
                          handleAdminUpdate({ ...data, services: newServices });
                        }}
                        className="text-[#ff0000] text-[10px] border border-[#ff0000] px-1"
                      >
                        +
                      </button>
                    </div>
                    {pkg.features.map((feature: string, fIdx: number) => (
                      <div key={fIdx} className="flex gap-2">
                        <input 
                          value={feature}
                          onChange={(e) => {
                            const newServices = [...data.services];
                            newServices[idx].features[fIdx] = e.target.value;
                            handleAdminUpdate({ ...data, services: newServices });
                          }}
                          className="flex-1 bg-black border border-white/10 p-1 text-[10px] outline-none"
                        />
                        <button 
                          onClick={() => {
                            const newServices = [...data.services];
                            newServices[idx].features = newServices[idx].features.filter((_: any, i: number) => i !== fIdx);
                            handleAdminUpdate({ ...data, services: newServices });
                          }}
                          className="text-white/20 hover:text-[#ff0000]"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Global Offer Engine */}
          <div className="p-6 glass-panel space-y-4">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Zap size={16} /> Global Offer Engine
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <MemoInput 
                label="Offer Text"
                value={data.globalOffer || ""}
                onChange={(e: any) => handleAdminUpdate({ ...data, globalOffer: e.target.value })}
                placeholder="E.G. 15% OFF SVA LAUNCH"
              />
              <MemoInput 
                label="Discount %"
                type="number"
                value={data.globalDiscount || 0}
                onChange={(e: any) => handleAdminUpdate({ ...data, globalDiscount: parseInt(e.target.value) })}
                placeholder="0-100"
              />
            </div>
          </div>

          {/* Website & Scale Pricing */}
          <div className="p-6 glass-panel space-y-4">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Monitor size={16} /> Pricing Parameters
            </h3>
            <div className="space-y-4">
              <MemoInput 
                label="Website Base Price"
                type="number"
                value={data.websiteBasePrice || 9999}
                onChange={(e: any) => handleAdminUpdate({ ...data, websiteBasePrice: parseInt(e.target.value) })}
              />
              <div className="grid grid-cols-3 gap-2">
                <MemoInput 
                  label="Startup"
                  value={data.scalePricing?.Startup || "₹5,000"}
                  onChange={(e: any) => handleAdminUpdate({ ...data, scalePricing: { ...data.scalePricing!, Startup: e.target.value } })}
                />
                <MemoInput 
                  label="Mid-Market"
                  value={data.scalePricing?.MidMarket || "₹15,000"}
                  onChange={(e: any) => handleAdminUpdate({ ...data, scalePricing: { ...data.scalePricing!, MidMarket: e.target.value } })}
                />
                <MemoInput 
                  label="Enterprise"
                  value={data.scalePricing?.Enterprise || "₹25,000+"}
                  onChange={(e: any) => handleAdminUpdate({ ...data, scalePricing: { ...data.scalePricing!, Enterprise: e.target.value } })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {consoleTab === "Leads" && (
        <div className="space-y-12">
          {/* Order Management Matrix */}
          <div className="p-6 glass-panel glow-red space-y-4">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Zap size={16} /> Order Management Matrix
              {data.inbound_signals.filter((s: any) => !s.read).length > 0 && (
                <span className="bg-[#ff0000] text-white text-[8px] px-1.5 py-0.5 rounded-full animate-pulse font-display">
                  {data.inbound_signals.filter((s: any) => !s.read).length} NEW
                </span>
              )}
            </h3>
            <div className="overflow-x-auto glass-panel p-4">
              <table className="w-full text-left text-[10px] border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-white/10 text-white/40 uppercase">
                    <th className="py-2 px-2">ID</th>
                    <th className="py-2 px-2">Client</th>
                    <th className="py-2 px-2">Protocol</th>
                    <th className="py-2 px-2">Total</th>
                    <th className="py-2 px-2">Final Adjustment</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.orders.slice().reverse().map((order: Order) => (
                    <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                      <td className="py-3 px-2 font-mono">{order.id.slice(-6)}</td>
                      <td className="py-3 px-2">
                        <div className="font-bold flex items-center gap-2">
                          {order.userEmail}
                          {order.preferredContact === "WhatsApp" ? <Zap size={8} className="text-emerald-500" /> : <Mail size={8} className="text-blue-500" />}
                        </div>
                        <div className="text-[8px] text-white/40 italic">{new Date(order.timestamp).toLocaleString()}</div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="font-bold uppercase">{order.baseProtocol}</div>
                        <div className="text-[8px] text-white/40">+{order.customizations.length} Mods</div>
                      </td>
                      <td className="py-3 px-2 font-bold text-[#ff0000]">₹{order.totalPrice}</td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <input 
                            type="range" 
                            min={Math.round(order.totalPrice * 0.5)} 
                            max={Math.round(order.totalPrice * 1.5)} 
                            step="100"
                            value={order.finalPrice || order.totalPrice}
                            onChange={(e) => {
                              const newOrders = data.orders.map((o: any) => o.id === order.id ? { ...o, finalPrice: parseInt(e.target.value) } : o);
                              handleAdminUpdate({ ...data, orders: newOrders });
                            }}
                            className="w-24 accent-[#ff0000]"
                          />
                          <span className="font-mono text-[#ff0000]">₹{order.finalPrice || order.totalPrice}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <select 
                          value={order.status}
                          onChange={(e) => {
                            const newOrders = data.orders.map((o: any) => o.id === order.id ? { ...o, status: e.target.value as any } : o);
                            handleAdminUpdate({ ...data, orders: newOrders });
                          }}
                          className="bg-black border border-white/10 p-1 text-[8px] outline-none"
                        >
                          <option>Pending</option>
                          <option>Contacted</option>
                          <option>Paid</option>
                        </select>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleReachOut(order)}
                            className="p-1 border border-[#ff0000] bg-[#ff0000]/10 text-[#ff0000] hover:bg-[#ff0000] hover:text-white transition-all"
                            title="Rapid Reach"
                          >
                            <Zap size={12} />
                          </button>
                          <button 
                            onClick={() => {
                              const newSignals = data.inbound_signals.map((s: any) => s.orderId === order.id ? { ...s, read: true } : s);
                              handleAdminUpdate({ ...data, inbound_signals: newSignals });
                            }}
                            className="p-1 border border-white/10 hover:border-emerald-500 text-white/40 hover:text-emerald-500"
                            title="Mark Read"
                          >
                            <Check size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lead Inbox */}
          <div className="p-6 border border-white/10 bg-white/5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
                <Mail size={16} /> Lead Inbox
              </h3>
              <div className="relative">
                <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/40" />
                <input 
                  placeholder="SEARCH LEADS"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-black border border-white/10 pl-8 pr-2 py-1 text-[10px] outline-none focus:border-[#ff0000] glass-panel"
                />
              </div>
            </div>
            <div className="overflow-x-auto glass-panel p-4">
              <table className="w-full text-[10px] text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-white/10 text-white/40 uppercase">
                    <th className="p-2">Identity</th>
                    <th className="p-2">Scale Audit</th>
                    <th className="p-2">Channel</th>
                    <th className="p-2">Transmission</th>
                    <th className="p-2">Timestamp</th>
                    <th className="p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.leads
                    .filter((l: any) => l.name.toLowerCase().includes(searchQuery.toLowerCase()) || l.email.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((lead: any, i: number) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors group">
                      <td className="p-2 font-bold uppercase font-display">{lead.name}</td>
                      <td className="p-2">
                        {lead.businessScale ? (
                          <div className="flex flex-col gap-1">
                            <span className="text-[8px] px-1 border border-[#ff0000] text-[#ff0000] w-fit">{lead.businessScale}</span>
                            <span className="text-[8px] text-white/40">{lead.revenueStage}</span>
                          </div>
                        ) : (
                          <span className="text-white/20">N/A</span>
                        )}
                      </td>
                      <td className="p-2">
                        <div className="flex flex-col">
                          <div className="text-[#ff0000] font-mono flex items-center gap-1">
                            {lead.email}
                            {lead.preferredContact === "WhatsApp" ? <Zap size={8} className="text-emerald-500" /> : <Mail size={8} className="text-blue-500" />}
                          </div>
                          {lead.phone && <div className="text-white/40 font-mono text-[8px]">{lead.phone}</div>}
                        </div>
                      </td>
                      <td className="p-2 max-w-[200px] truncate italic text-white/60">"{lead.message}"</td>
                      <td className="p-2 text-white/40 font-mono">{new Date(lead.timestamp).toLocaleDateString()}</td>
                      <td className="p-2">
                        <button 
                          onClick={() => handleReachOut(lead)}
                          className="p-1 border border-[#ff0000] bg-[#ff0000]/10 text-[#ff0000] hover:bg-[#ff0000] hover:text-white transition-all"
                          title="Rapid Reach"
                        >
                          <Zap size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {consoleTab === "Broadcast" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="p-8 glass-panel space-y-6">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Send size={16} /> Create Broadcast
            </h3>
            <MemoTextArea 
              label="Message"
              value={newAnnouncement.message}
              onChange={(e: any) => setNewAnnouncement({ ...newAnnouncement, message: e.target.value })}
              placeholder="SYSTEM BROADCAST MESSAGE..."
              rows={4}
            />
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">Priority</label>
              <div className="flex gap-4">
                {["Low", "Medium", "High"].map(p => (
                  <button 
                    key={p}
                    onClick={() => setNewAnnouncement({ ...newAnnouncement, priority: p as any })}
                    className={`flex-1 py-3 border text-[10px] font-bold uppercase transition-all ${newAnnouncement.priority === p ? "bg-[#ff0000] border-[#ff0000] text-white" : "bg-black/40 border-white/10 text-white/40"}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <button 
              onClick={handleCreateAnnouncement}
              className="w-full bg-[#ff0000] text-white py-4 font-bold uppercase tracking-widest glow-red font-display"
            >
              Broadcast Signal
            </button>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Database size={16} /> Active Broadcasts
            </h3>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {(data.announcements || []).slice().reverse().map((a: any) => (
                <AnnouncementCard 
                  key={a.id} 
                  announcement={a} 
                  isAdmin={true} 
                  onDelete={handleDeleteAnnouncement} 
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {consoleTab === "Alliance" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="p-8 glass-panel space-y-6">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Plus size={16} /> Create Promo Code
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <MemoInput 
                label="Code"
                value={newPromo.code}
                onChange={(e: any) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                placeholder="SMM_PARTNER"
              />
              <MemoInput 
                label="Value"
                type="number"
                value={newPromo.value}
                onChange={(e: any) => setNewPromo({ ...newPromo, value: parseInt(e.target.value) })}
                placeholder="10"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">Type</label>
              <div className="flex gap-4">
                {["percent", "fixed"].map(t => (
                  <button 
                    key={t}
                    onClick={() => setNewPromo({ ...newPromo, type: t as any })}
                    className={`flex-1 py-3 border text-[10px] font-bold uppercase transition-all ${newPromo.type === t ? "bg-[#ff0000] border-[#ff0000] text-white" : "bg-black/40 border-white/10 text-white/40"}`}
                  >
                    {t === "percent" ? "Percentage (%)" : "Fixed (₹)"}
                  </button>
                ))}
              </div>
            </div>
            <button 
              onClick={handleCreatePromo}
              className="w-full bg-[#ff0000] text-white py-4 font-bold uppercase tracking-widest glow-red font-display"
            >
              Forge Promo Code
            </button>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase text-[#ff0000] flex items-center gap-2 font-display">
              <Users size={16} /> Alliance Tracker
            </h3>
            <div className="overflow-x-auto glass-panel p-4">
              <table className="w-full text-left text-[10px] border-collapse min-w-[400px]">
                <thead>
                  <tr className="border-b border-white/10 text-white/40 uppercase">
                    <th className="py-2 px-2">Code</th>
                    <th className="py-2 px-2">Value</th>
                    <th className="py-2 px-2">Uses</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 px-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.promoCodes || []).map((p: any) => (
                    <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-2 font-bold font-mono">{p.code}</td>
                      <td className="py-3 px-2 font-mono">{p.type === "percent" ? `${p.value}%` : `₹${p.value}`}</td>
                      <td className="py-3 px-2 font-mono">{p.uses}</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase ${p.active ? "bg-emerald-500/20 text-emerald-500" : "bg-white/10 text-white/40"}`}>
                          {p.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <button 
                          onClick={() => togglePromo(p.id)}
                          className={`p-1 border ${p.active ? "border-[#ff0000] text-[#ff0000]" : "border-emerald-500 text-emerald-500"}`}
                        >
                          {p.active ? <Lock size={12} /> : <ShieldCheck size={12} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {consoleTab === "Forge" && (
        <div className="max-w-2xl mx-auto space-y-12">
          <div className="p-8 glass-panel glow-red space-y-8">
            <div className="flex items-center gap-4 text-[#ff0000]">
              <FileText size={28} className="glow-red" />
              <h2 className="text-2xl font-bold uppercase font-display">Document Forge</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">Document Type</label>
                <select 
                  value={forgeForm.type}
                  onChange={(e) => setForgeForm({ ...forgeForm, type: e.target.value as any })}
                  className="w-full bg-black/40 border border-white/10 p-4 focus:border-[#ff0000] outline-none glass-panel font-mono text-sm"
                >
                  <option value="MOA">Memorandum of Association</option>
                  <option value="Proposal">Partnership Proposal</option>
                  <option value="Invoice">Institutional Invoice</option>
                </select>
              </div>
              <MemoInput 
                label="Client Name"
                value={forgeForm.clientName}
                onChange={(e: any) => setForgeForm({ ...forgeForm, clientName: e.target.value })}
                placeholder="CLIENT IDENTITY"
              />
              <MemoInput 
                label="Deal Value"
                value={forgeForm.dealValue}
                onChange={(e: any) => setForgeForm({ ...forgeForm, dealValue: e.target.value })}
                placeholder="₹ VALUE"
              />
              <div className="space-y-2">
                <label className="text-[10px] uppercase text-white/40 font-bold tracking-widest font-display">Service Tier</label>
                <select 
                  value={forgeForm.serviceTier}
                  onChange={(e) => setForgeForm({ ...forgeForm, serviceTier: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 p-4 focus:border-[#ff0000] outline-none glass-panel font-mono text-sm"
                >
                  <option>Silver Tier</option>
                  <option>Gold Tier</option>
                  <option>Platinum Protocol</option>
                  <option>Custom Deployment</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleForge}
              className="w-full bg-[#ff0000] text-white py-5 font-bold uppercase tracking-[0.2em] glow-red flex items-center justify-center gap-3"
            >
              <Download size={20} /> Forge Document
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
