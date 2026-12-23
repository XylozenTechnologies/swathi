import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Users, Search, Plus, Filter, MoreVertical, TrendingUp, Calendar,
  FileText, Phone, Mail, Archive, Trash2, Edit3, X, ChevronRight,
  Briefcase, Activity, Star, Clock, Pin, Tag, Target, RefreshCw,
  UserPlus, BarChart3, Heart, Dumbbell, Salad, Sparkles, Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  useListBusinessClients,
  useCreateBusinessClient,
  useUpdateBusinessClient,
  useDeleteBusinessClient,
  useGetBusinessAnalytics,
  useGetBusinessClient,
  useCreateClientNote,
  useDeleteClientNote,
} from "@workspace/api-client-react";
import type {
  BusinessClient,
  CreateBusinessClientBody,
  AppointmentNote,
  CreateNoteBody,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const BUSINESS_TYPES = [
  { value: "gym",           label: "Gym",               icon: Dumbbell,  color: "text-blue-400"   },
  { value: "nutritionist",  label: "Nutritionist",       icon: Salad,     color: "text-green-400"  },
  { value: "coach",         label: "Wellness Coach",     icon: Sparkles,  color: "text-purple-400" },
  { value: "clinic",        label: "Skin Clinic",        icon: Heart,     color: "text-rose-400"   },
  { value: "spa",           label: "Spa",                icon: Star,      color: "text-amber-400"  },
  { value: "other",         label: "Other",              icon: Briefcase, color: "text-slate-400"  },
];

const NOTE_TYPES = [
  { value: "session",  label: "Session"    },
  { value: "checkin",  label: "Check-In"   },
  { value: "report",   label: "Report"     },
  { value: "goal",     label: "Goal Set"   },
  { value: "followup", label: "Follow-Up"  },
  { value: "other",    label: "Other"      },
];

const STATUS_COLORS: Record<string, string> = {
  active:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  inactive: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  archived: "bg-slate-500/15 text-slate-400 border-slate-500/20",
};

function getInitials(name: string) {
  const p = name.trim().split(" ");
  if (p.length >= 2) return (p[0][0] + p[p.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function getTypeInfo(type: string) {
  return BUSINESS_TYPES.find(t => t.value === type) ?? BUSINESS_TYPES[BUSINESS_TYPES.length - 1];
}

function formatDate(d: string | Date) {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: number | string; sub?: string;
  icon: React.ComponentType<{ className?: string }>; color: string;
}) {
  return (
    <Card className="bg-card/50 border-border/50">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-muted-foreground mb-1">{label}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className={`p-2.5 rounded-xl bg-background/60 ${color}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AddClientDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { mutateAsync: createClient, isPending } = useCreateBusinessClient();
  const [form, setForm] = useState<CreateBusinessClientBody>({
    name: "", email: "", phone: "", businessType: "coach", bio: "", wellnessGoals: "",
  });

  const set = (k: keyof CreateBusinessClientBody, v: string) =>
    setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    try {
      await createClient({ data: form });
      queryClient.invalidateQueries({ queryKey: ["listBusinessClients"] });
      queryClient.invalidateQueries({ queryKey: ["getBusinessAnalytics"] });
      toast.success(`${form.name} added as a client`);
      setForm({ name: "", email: "", phone: "", businessType: "coach", bio: "", wellnessGoals: "" });
      onClose();
    } catch {
      toast.error("Failed to add client");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-400" /> Add New Client
          </DialogTitle>
          <DialogDescription>Add a client to your business dashboard</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 space-y-1.5">
              <Label>Full Name *</Label>
              <Input value={form.name} onChange={e => set("name", e.target.value)} placeholder="Jane Smith" />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input value={form.email} onChange={e => set("email", e.target.value)} type="email" placeholder="jane@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="+1 555 0000" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Client Type</Label>
              <Select value={form.businessType} onValueChange={v => set("businessType", v)}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {BUSINESS_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Bio / Notes</Label>
              <Textarea value={form.bio} onChange={e => set("bio", e.target.value)} placeholder="Brief background..." rows={2} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Wellness Goals</Label>
              <Textarea value={form.wellnessGoals} onChange={e => set("wellnessGoals", e.target.value)} placeholder="Client's primary goals..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {isPending ? "Adding..." : "Add Client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddNoteDialog({ clientId, clientName, open, onClose }: {
  clientId: number; clientName: string; open: boolean; onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const { mutateAsync: createNote, isPending } = useCreateClientNote();
  const [form, setForm] = useState<CreateNoteBody>({ title: "", content: "", noteType: "session" });
  const [appointmentDate, setAppointmentDate] = useState(new Date().toISOString().slice(0, 10));
  const [followUpDate, setFollowUpDate] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) { toast.error("Title and content required"); return; }
    try {
      await createNote({
        clientId,
        data: { ...form, appointmentDate: new Date(appointmentDate).toISOString(), followUpDate: followUpDate ? new Date(followUpDate).toISOString() : undefined },
      });
      queryClient.invalidateQueries({ queryKey: ["getBusinessClient", clientId] });
      toast.success("Note added");
      setForm({ title: "", content: "", noteType: "session" });
      onClose();
    } catch {
      toast.error("Failed to add note");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" /> New Note for {clientName}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Title *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Session summary..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={form.noteType} onValueChange={v => setForm(f => ({ ...f, noteType: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {NOTE_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Date</Label>
                <Input type="date" value={appointmentDate} onChange={e => setAppointmentDate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Content *</Label>
              <Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Session notes, observations, progress..." rows={4} />
            </div>
            <div className="space-y-1.5">
              <Label>Follow-up Date (optional)</Label>
              <Input type="date" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700 text-white">
              {isPending ? "Saving..." : "Save Note"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NoteCard({ note, onDelete }: { note: AppointmentNote; onDelete: () => void }) {
  const typeInfo = NOTE_TYPES.find(t => t.value === note.noteType);
  return (
    <div className="p-4 rounded-xl bg-background/60 border border-border/40 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {note.isPinned && <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
          <span className="font-medium text-sm text-foreground">{note.title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="outline" className="text-xs">{typeInfo?.label ?? note.noteType}</Badge>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={onDelete}>
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{note.content}</p>
      <div className="flex items-center gap-3 text-xs text-muted-foreground/70">
        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(note.appointmentDate)}</span>
        {note.followUpDate && (
          <span className="flex items-center gap-1 text-emerald-400/80"><Clock className="w-3 h-3" />Follow-up: {formatDate(note.followUpDate)}</span>
        )}
      </div>
    </div>
  );
}

function ClientDetailPanel({ clientId, onClose }: { clientId: number; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useGetBusinessClient(clientId);
  const { mutateAsync: deleteNote } = useDeleteClientNote();
  const { mutateAsync: updateClient } = useUpdateBusinessClient();
  const [addNote, setAddNote] = useState(false);

  const client = data?.client;
  const notes = data?.notes ?? [];

  async function handleStatusChange(status: string) {
    if (!client) return;
    try {
      await updateClient({ clientId: client.id, data: { status } });
      queryClient.invalidateQueries({ queryKey: ["listBusinessClients"] });
      queryClient.invalidateQueries({ queryKey: ["getBusinessClient", client.id] });
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error("Failed to update status");
    }
  }

  async function handleDeleteNote(noteId: number) {
    if (!client) return;
    try {
      await deleteNote({ clientId: client.id, noteId });
      queryClient.invalidateQueries({ queryKey: ["getBusinessClient", client.id] });
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!client) return null;

  const typeInfo = getTypeInfo(client.businessType);
  const TypeIcon = typeInfo.icon;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Avatar className="w-11 h-11 border-2 border-border">
            <AvatarImage src={client.avatarUrl ?? undefined} />
            <AvatarFallback className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-semibold text-sm">
              {getInitials(client.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-foreground">{client.name}</h3>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <TypeIcon className={`w-3 h-3 ${typeInfo.color}`} />
              <span>{typeInfo.label}</span>
            </div>
          </div>
        </div>
        <Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div className="flex flex-wrap gap-2">
          <Badge className={`border text-xs ${STATUS_COLORS[client.status] ?? STATUS_COLORS.inactive}`}>
            {client.status}
          </Badge>
          {(client.tags ?? []).map(tag => (
            <Badge key={tag} variant="outline" className="text-xs gap-1">
              <Tag className="w-2.5 h-2.5" />{tag}
            </Badge>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          {client.email && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{client.email}</span>
            </div>
          )}
          {client.phone && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{client.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>Joined {formatDate(client.joinedAt)}</span>
          </div>
        </div>

        {client.bio && (
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5">Bio</p>
            <p className="text-sm text-foreground/80 leading-relaxed">{client.bio}</p>
          </div>
        )}

        {client.wellnessGoals && (
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Target className="w-3 h-3" /> Wellness Goals
            </p>
            <p className="text-sm text-foreground/80 leading-relaxed">{client.wellnessGoals}</p>
          </div>
        )}

        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5">Status</p>
          <Select value={client.status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <FileText className="w-3 h-3" /> Session Notes ({notes.length})
            </p>
            <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setAddNote(true)}>
              <Plus className="w-3 h-3" /> Add Note
            </Button>
          </div>
          {notes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No notes yet. Add your first session note.
            </div>
          ) : (
            <div className="space-y-2.5">
              {notes.map(note => (
                <NoteCard key={note.id} note={note} onDelete={() => handleDeleteNote(note.id)} />
              ))}
            </div>
          )}
        </div>
      </div>

      {addNote && (
        <AddNoteDialog
          clientId={client.id}
          clientName={client.name}
          open={addNote}
          onClose={() => setAddNote(false)}
        />
      )}
    </div>
  );
}

function ClientCard({ client, onClick, onDelete, onArchive }: {
  client: BusinessClient;
  onClick: () => void;
  onDelete: () => void;
  onArchive: () => void;
}) {
  const typeInfo = getTypeInfo(client.businessType);
  const TypeIcon = typeInfo.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="bg-card/60 border-border/50 hover:border-border hover:bg-card/80 transition-all duration-200 cursor-pointer group">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Avatar className="w-11 h-11 border-2 border-border shrink-0">
              <AvatarImage src={client.avatarUrl ?? undefined} />
              <AvatarFallback className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-semibold text-sm">
                {getInitials(client.name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0" onClick={onClick}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-foreground truncate group-hover:text-emerald-400 transition-colors">
                    {client.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <TypeIcon className={`w-3 h-3 shrink-0 ${typeInfo.color}`} />
                    <span className="text-xs text-muted-foreground">{typeInfo.label}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge className={`border text-xs px-1.5 py-0 ${STATUS_COLORS[client.status] ?? STATUS_COLORS.inactive}`}>
                    {client.status}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                      <Button size="icon" variant="ghost" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="w-3.5 h-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={e => { e.stopPropagation(); onClick(); }}>
                        <Edit3 className="w-3.5 h-3.5 mr-2" /> View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={e => { e.stopPropagation(); onArchive(); }}>
                        <Archive className="w-3.5 h-3.5 mr-2" /> Archive
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={e => { e.stopPropagation(); onDelete(); }} className="text-destructive focus:text-destructive">
                        <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {client.email && (
                <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1 truncate">
                  <Mail className="w-3 h-3 shrink-0" /> {client.email}
                </p>
              )}

              {client.wellnessGoals && (
                <p className="text-xs text-muted-foreground/80 mt-1.5 line-clamp-2 leading-relaxed">
                  <span className="text-foreground/50">Goal: </span>{client.wellnessGoals}
                </p>
              )}

              <div className="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-border/30">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {formatDate(client.joinedAt)}
                </span>
                {(client.tags ?? []).slice(0, 2).map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs py-0 px-1.5 h-4">{tag}</Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function AnalyticsTab() {
  const { data, isLoading, refetch, isFetching } = useGetBusinessAnalytics();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-card/40 animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Clients"    value={data.totalClients}   icon={Users}      color="text-emerald-400" sub={`+${data.newThisMonth} this month`} />
        <StatCard label="Active"           value={data.activeClients}  icon={Activity}   color="text-blue-400"    sub={`${data.retentionRate}% retention`} />
        <StatCard label="Inactive"         value={data.inactiveClients} icon={Clock}     color="text-amber-400" />
        <StatCard label="Session Notes"    value={data.totalNotes}     icon={FileText}   color="text-purple-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" /> Client Type Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {BUSINESS_TYPES.map(type => {
              const count = data.typeBreakdown[type.value] ?? 0;
              const pct = data.totalClients > 0 ? Math.round((count / data.totalClients) * 100) : 0;
              const Icon = type.icon;
              return (
                <div key={type.value} className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 ${type.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-foreground">{type.label}</span>
                      <span className="text-xs text-muted-foreground">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-background/60">
                      <motion.div
                        className="h-full rounded-full bg-emerald-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">{pct}%</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" /> Recent Clients
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.recentClients.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No clients yet</p>
            ) : (
              data.recentClients.map(c => {
                const typeInfo = getTypeInfo(c.businessType);
                const Icon = typeInfo.icon;
                return (
                  <div key={c.id} className="flex items-center gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white text-xs font-semibold">
                        {getInitials(c.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{c.name}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Icon className={`w-3 h-3 ${typeInfo.color}`} />
                        <span>{typeInfo.label}</span>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(c.joinedAt)}</span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50 md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" /> Client Health Overview
            </CardTitle>
            <CardDescription className="text-xs">
              Client status distribution across your practice
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="relative w-32 h-32 shrink-0">
                <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(var(--border)/0.4)" strokeWidth="3.8" />
                  {data.totalClients > 0 && (
                    <>
                      <circle
                        cx="18" cy="18" r="15.9" fill="none"
                        stroke="#10b981" strokeWidth="3.8"
                        strokeDasharray={`${(data.activeClients / data.totalClients) * 100} 100`}
                      />
                      <circle
                        cx="18" cy="18" r="15.9" fill="none"
                        stroke="#f59e0b" strokeWidth="3.8"
                        strokeDasharray={`${(data.inactiveClients / data.totalClients) * 100} 100`}
                        strokeDashoffset={`${-((data.activeClients / data.totalClients) * 100)}`}
                      />
                    </>
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-foreground">{data.totalClients}</span>
                  <span className="text-xs text-muted-foreground">total</span>
                </div>
              </div>
              <div className="flex-1 space-y-2.5">
                {[
                  { label: "Active",   count: data.activeClients,   color: "bg-emerald-500" },
                  { label: "Inactive", count: data.inactiveClients, color: "bg-amber-500"   },
                  { label: "Archived", count: data.archivedClients, color: "bg-slate-500"   },
                ].map(item => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${item.color} shrink-0`} />
                    <span className="text-sm text-foreground flex-1">{item.label}</span>
                    <span className="text-sm font-semibold text-foreground">{item.count}</span>
                    <span className="text-xs text-muted-foreground w-10 text-right">
                      {data.totalClients > 0 ? `${Math.round((item.count / data.totalClients) * 100)}%` : "0%"}
                    </span>
                  </div>
                ))}
                <div className="pt-1 border-t border-border/30">
                  <p className="text-xs text-muted-foreground">
                    Retention rate: <span className="text-emerald-400 font-medium">{data.retentionRate}%</span>
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button variant="outline" size="sm" className="gap-2" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} />
          Refresh Analytics
        </Button>
      </div>
    </div>
  );
}

export default function Business() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [addClientOpen, setAddClientOpen] = useState(false);

  const { data: clients = [], isLoading } = useListBusinessClients();

  const { mutateAsync: deleteClient } = useDeleteBusinessClient();
  const { mutateAsync: updateClient } = useUpdateBusinessClient();

  const filtered = clients.filter(c => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (typeFilter !== "all" && c.businessType !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || (c.email ?? "").toLowerCase().includes(q);
    }
    return true;
  });

  async function handleDelete(client: BusinessClient) {
    if (!confirm(`Remove ${client.name}? This cannot be undone.`)) return;
    try {
      await deleteClient({ clientId: client.id });
      queryClient.invalidateQueries({ queryKey: ["listBusinessClients"] });
      queryClient.invalidateQueries({ queryKey: ["getBusinessAnalytics"] });
      toast.success(`${client.name} removed`);
      if (selectedClientId === client.id) setSelectedClientId(null);
    } catch {
      toast.error("Failed to delete client");
    }
  }

  async function handleArchive(client: BusinessClient) {
    try {
      await updateClient({ clientId: client.id, data: { status: "archived" } });
      queryClient.invalidateQueries({ queryKey: ["listBusinessClients"] });
      toast.success(`${client.name} archived`);
    } catch {
      toast.error("Failed to archive client");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20">
                  <Briefcase className="w-5 h-5 text-emerald-400" />
                </div>
                Business Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Manage clients, track progress, and grow your wellness practice
              </p>
            </div>
            <Button
              onClick={() => setAddClientOpen(true)}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-900/30"
            >
              <UserPlus className="w-4 h-4" /> Add Client
            </Button>
          </div>
        </motion.div>

        <Tabs defaultValue="clients">
          <TabsList className="bg-card/60 border border-border/50">
            <TabsTrigger value="clients" className="gap-2">
              <Users className="w-4 h-4" /> Clients
              <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0 h-4">
                {clients.filter(c => c.status === "active").length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="w-4 h-4" /> Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="clients" className="mt-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by name or email..."
                  className="pl-9 bg-card/50"
                />
                {search && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                    onClick={() => setSearch("")}
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32 bg-card/50">
                    <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-36 bg-card/50">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {BUSINESS_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-40 rounded-xl bg-card/40 animate-pulse" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="p-4 rounded-2xl bg-card/50 border border-border/50 mb-4">
                  <Users className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-1">
                  {clients.length === 0 ? "No clients yet" : "No clients match your filters"}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {clients.length === 0
                    ? "Add your first client to start tracking their wellness journey"
                    : "Try adjusting your search or filters"}
                </p>
                {clients.length === 0 && (
                  <Button onClick={() => setAddClientOpen(true)} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
                    <Plus className="w-4 h-4" /> Add First Client
                  </Button>
                )}
              </div>
            ) : (
              <div className="flex gap-4">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <AnimatePresence>
                    {filtered.map(client => (
                      <ClientCard
                        key={client.id}
                        client={client}
                        onClick={() => setSelectedClientId(client.id)}
                        onDelete={() => handleDelete(client)}
                        onArchive={() => handleArchive(client)}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                <AnimatePresence>
                  {selectedClientId && (
                    <motion.div
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 24 }}
                      transition={{ duration: 0.22 }}
                      className="w-80 shrink-0 hidden lg:block"
                    >
                      <Card className="bg-card/70 border-border/60 h-full max-h-[calc(100vh-220px)] overflow-hidden sticky top-6">
                        <ClientDetailPanel
                          clientId={selectedClientId}
                          onClose={() => setSelectedClientId(null)}
                        />
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {filtered.length > 0 && (
              <p className="text-xs text-muted-foreground text-right">
                Showing {filtered.length} of {clients.length} client{clients.length !== 1 ? "s" : ""}
              </p>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <AnalyticsTab />
          </TabsContent>
        </Tabs>
      </div>

      <AddClientDialog open={addClientOpen} onClose={() => setAddClientOpen(false)} />
    </div>
  );
}
