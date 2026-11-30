import { useState, useEffect } from "react";
import { PageHeader } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Wallet, Calendar as CalendarIcon, History } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { DatePicker } from "@/components/ui/date-picker";

const formatCurrency = (v: number) => `₱${(Number(v) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Collections() {
  const [collections, setCollections] = useState<any[]>([]);
  const [allClients, setAllClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { role } = useAuth();
  
  // Modal state
  const [open, setOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Auto-suggest state
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(-1);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
        const [
            { data: collectionsData },
            { data: clientsData }
        ] = await Promise.all([
            supabase.from('client_payments').select('*').order('date', { ascending: false }),
            supabase.from('clients').select('id, name').order('name', { ascending: true })
        ]);
        
        setCollections(collectionsData || []);
        setAllClients(clientsData || []);
    } catch (err) {
        console.error("Fetch error:", err);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const filteredClients = allClients.filter(c => 
    clientName.length > 0 && c.name.toLowerCase().includes(clientName.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || filteredClients.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSuggestionIndex(prev => (prev < filteredClients.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSuggestionIndex(prev => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter" && suggestionIndex >= 0) {
      e.preventDefault();
      setClientName(filteredClients[suggestionIndex].name);
      setShowSuggestions(false);
      setSuggestionIndex(-1);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !amount) {
        toast.error("Please fill in the client name and amount.");
        return;
    }

    setIsSaving(true);
    const { error } = await supabase
      .from('client_payments')
      .insert([{
          client_name: clientName,
          amount: Number(amount),
          date: date,
          notes: notes,
          is_historical: false // We can just set this to false now since it's for all payments
      }]);

    if (error) {
        toast.error(`Error: ${error.message}`);
        console.error("Supabase Error:", error);
    } else {
        toast.success("Collection saved successfully!");
        setOpen(false);
        setClientName("");
        setAmount("");
        setNotes("");
        fetchInitialData();
    }
    setIsSaving(false);
  };

  const totalCollected = collections.reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <PageHeader title="Concession Collections" />
        {role !== 'viewer' && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-sm font-bold">
                <Plus className="h-4 w-4 mr-2" /> Log Payment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md w-[95vw] p-0 overflow-hidden">
              <DialogHeader className="p-6 border-b bg-muted/20">
                <DialogTitle className="text-xl font-bold flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-primary" /> Log Collection
                </DialogTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  Record concession payments received from malls or clients.
                </p>
              </DialogHeader>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                <div className="relative">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Client / Mall Name</label>
                  <Input 
                    value={clientName} 
                    onChange={e => {
                        setClientName(e.target.value);
                        setShowSuggestions(true);
                        setSuggestionIndex(-1);
                    }} 
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g. SM Megamall" 
                    className="h-10 text-sm" 
                    required 
                  />
                  {showSuggestions && filteredClients.length > 0 && (
                      <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-card border rounded-md shadow-lg max-h-48 overflow-y-auto">
                        {filteredClients.map((c, idx) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                                setClientName(c.name);
                                setShowSuggestions(false);
                                setSuggestionIndex(-1);
                            }}
                            className={`w-full text-left px-3 py-2 text-xs border-b last:border-0 flex justify-between items-center transition-colors ${idx === suggestionIndex ? "bg-accent text-accent-foreground" : "hover:bg-muted"}`}
                          >
                            <span className="font-medium">{c.name}</span>
                          </button>
                        ))}
                      </div>
                  )}
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Amount Received (₱)</label>
                  <Input 
                    type="text"
                    inputMode="decimal"
                    value={amount} 
                    onChange={e => {
                        const val = e.target.value;
                        if (/^\d*\.?\d*$/.test(val)) {
                            setAmount(val);
                        }
                    }} 
                    placeholder="0.00" 
                    className="h-10 text-sm font-bold text-right" 
                    required 
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Date Received</label>
                  <DatePicker date={date} onStringChange={setDate} className="h-10 text-sm" />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-muted-foreground mb-1 block">Notes / Check Number</label>
                  <Input 
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                    placeholder="e.g. Concession for Feb & March" 
                    className="h-10 text-sm" 
                  />
                </div>
                <Button type="submit" className="w-full h-11 font-bold text-sm mt-4" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Collection"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-primary/10 border border-primary/20 p-6 rounded-2xl flex flex-col justify-center items-center text-center">
              <Wallet className="h-8 w-8 text-primary mb-2 opacity-80" />
              <p className="text-xs font-black uppercase tracking-widest text-primary/70 mb-1">Total Collections</p>
              <p className="text-3xl font-black text-primary">{formatCurrency(totalCollected)}</p>
          </div>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b bg-muted/30">
            <h3 className="font-bold text-sm">Collection History</h3>
        </div>
        <div className="divide-y">
            {isLoading ? (
                <div className="p-8 text-center text-muted-foreground text-sm">Loading records...</div>
            ) : collections.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm italic">
                    No historical collections logged yet.
                </div>
            ) : (
                collections.map((item) => (
                    <div key={item.id} className="p-4 hover:bg-muted/10 transition-colors flex justify-between items-center">
                        <div>
                            <p className="font-bold text-sm">{item.client_name}</p>
                            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1"><CalendarIcon className="h-3 w-3" /> {item.date}</span>
                                {item.notes && <span>• {item.notes}</span>}
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="font-black text-primary">{formatCurrency(item.amount)}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider mt-0.5">Concession</p>
                        </div>
                    </div>
                ))
            )}
        </div>
      </div>
    </div>
  );
}
