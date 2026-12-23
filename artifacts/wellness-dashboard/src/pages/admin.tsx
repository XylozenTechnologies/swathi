import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Building2, Palette, Globe, Users, Upload, Plus, Trash2,
  Save, Eye, RefreshCw, Crown, Shield, UserMinus, Copy, Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useTenant } from "@/context/tenant";
import {
  useCreateTenant,
  useUpdateTenant,
  useUpdateTenantBranding,
  useListTenantMembers,
  useInviteTenantMember,
  useRemoveTenantMember,
  useGetMyTenant,
} from "@workspace/api-client-react";

const FONT_OPTIONS = ["Inter", "Poppins", "DM Sans", "Nunito", "Roboto", "Lato", "Montserrat"];
const RADIUS_OPTIONS = [
  { label: "None",   value: "0" },
  { label: "Small",  value: "0.25rem" },
  { label: "Medium", value: "0.5rem" },
  { label: "Large",  value: "0.75rem" },
  { label: "XL",     value: "1rem" },
  { label: "Full",   value: "9999px" },
];

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2">
        <div className="relative">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-9 h-9 rounded-lg border border-border cursor-pointer p-0.5 bg-transparent"
          />
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 font-mono text-sm flex-1"
          placeholder="#6366f1"
        />
      </div>
    </div>
  );
}

function CreateTenantForm({ onCreated }: { onCreated: () => void }) {
  const [name, setName]   = useState("");
  const [slug, setSlug]   = useState("");
  const { mutateAsync, isPending } = useCreateTenant();

  const handleCreate = async () => {
    if (!name || !slug) { toast.error("Name and slug are required"); return; }
    try {
      await mutateAsync({ data: { name, slug } });
      toast.success("Business account created!");
      onCreated();
    } catch (e: any) {
      toast.error(e?.response?.data?.error ?? "Failed to create tenant");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-md mx-auto text-center space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
          <Building2 className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Create your business account</h2>
          <p className="text-muted-foreground mt-1 text-sm">White-label VitalFlow for your organization</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="w-full space-y-4">
        <div className="space-y-1.5 text-left">
          <Label>Business name</Label>
          <Input placeholder="Acme Health Co." value={name} onChange={(e) => {
            setName(e.target.value);
            if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-"));
          }} />
        </div>
        <div className="space-y-1.5 text-left">
          <Label>Slug <span className="text-muted-foreground text-xs">(unique identifier)</span></Label>
          <Input placeholder="acme-health" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} />
        </div>
        <Button onClick={handleCreate} disabled={isPending} className="w-full">
          {isPending ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
          Create business account
        </Button>
      </motion.div>
    </div>
  );
}

export default function AdminPanel() {
  const { tenant, branding, isAdmin, isLoading: tenantLoading } = useTenant();
  const { refetch: refetchTenant } = useGetMyTenant();

  const [brandingForm, setBrandingForm] = useState({
    dashboardName:   branding?.dashboardName   ?? "VitalFlow",
    primaryColor:    branding?.primaryColor    ?? "#6366f1",
    secondaryColor:  branding?.secondaryColor  ?? "#8b5cf6",
    accentColor:     branding?.accentColor     ?? "#06b6d4",
    backgroundColor: branding?.backgroundColor ?? "#0f172a",
    textColor:       branding?.textColor       ?? "#f8fafc",
    fontFamily:      branding?.fontFamily      ?? "Inter",
    borderRadius:    branding?.borderRadius    ?? "0.75rem",
    logoUrl:         branding?.logoUrl         ?? "",
    customCss:       branding?.customCss       ?? "",
  });

  const [tenantForm, setTenantForm] = useState({
    name:         tenant?.name         ?? "",
    customDomain: tenant?.customDomain ?? "",
  });

  const [inviteEmail, setInviteEmail] = useState("");
  const [copiedDomain, setCopiedDomain] = useState(false);

  const { mutateAsync: updateBranding, isPending: savingBranding } = useUpdateTenantBranding();
  const { mutateAsync: updateTenant,   isPending: savingTenant }   = useUpdateTenant();
  const { mutateAsync: inviteMember,   isPending: inviting }       = useInviteTenantMember();
  const { mutateAsync: removeMember }                              = useRemoveTenantMember();
  const { data: membersData, refetch: refetchMembers }             = useListTenantMembers(
    tenant?.id ?? 0
  );

  const members = (membersData as any)?.members ?? [];

  const saveBranding = async () => {
    if (!tenant) return;
    try {
      await updateBranding({ id: tenant.id, data: {
        ...brandingForm,
        logoUrl:   brandingForm.logoUrl   || null,
        customCss: brandingForm.customCss || null,
      }});
      toast.success("Branding saved!");
      refetchTenant();
    } catch {
      toast.error("Failed to save branding");
    }
  };

  const saveTenantSettings = async () => {
    if (!tenant) return;
    try {
      await updateTenant({ id: tenant.id, data: {
        name:         tenantForm.name,
        customDomain: tenantForm.customDomain || null,
      }});
      toast.success("Settings saved!");
      refetchTenant();
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const handleInvite = async () => {
    if (!tenant || !inviteEmail) return;
    try {
      await inviteMember({ id: tenant.id, data: { email: inviteEmail } });
      toast.success(`Invite sent to ${inviteEmail}`);
      setInviteEmail("");
      refetchMembers();
    } catch (e: any) {
      toast.error(e?.response?.data?.error ?? "Failed to invite member");
    }
  };

  const handleRemove = async (memberId: number) => {
    if (!tenant) return;
    try {
      await removeMember({ id: tenant.id, memberId });
      toast.success("Member removed");
      refetchMembers();
    } catch {
      toast.error("Failed to remove member");
    }
  };

  // Live preview: apply colors on change
  const previewBranding = () => {
    const root = document.documentElement;
    root.style.setProperty("--brand-primary",    brandingForm.primaryColor);
    root.style.setProperty("--brand-secondary",  brandingForm.secondaryColor);
    root.style.setProperty("--brand-accent",     brandingForm.accentColor);
    root.style.setProperty("--brand-bg",         brandingForm.backgroundColor);
    root.style.setProperty("--brand-text",       brandingForm.textColor);
    root.style.setProperty("--brand-font",       brandingForm.fontFamily);
    root.style.setProperty("--brand-radius",     brandingForm.borderRadius);
    toast.info("Live preview applied");
  };

  if (tenantLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!tenant) {
    return <CreateTenantForm onCreated={() => refetchTenant()} />;
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <Shield className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-bold">Admin access required</h2>
        <p className="text-muted-foreground text-sm">Only business admins can access this panel.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{tenant.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="secondary" className="text-xs">
                <Crown className="h-3 w-3 mr-1" />Admin
              </Badge>
              <span className="text-xs text-muted-foreground">slug: {tenant.slug}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="branding">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="branding"><Palette className="h-3.5 w-3.5 mr-1.5" />Branding</TabsTrigger>
          <TabsTrigger value="settings"><Globe className="h-3.5 w-3.5 mr-1.5" />Settings</TabsTrigger>
          <TabsTrigger value="members"><Users className="h-3.5 w-3.5 mr-1.5" />Team</TabsTrigger>
        </TabsList>

        {/* ── Branding Tab ─────────────────────────────────── */}
        <TabsContent value="branding" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dashboard Identity</CardTitle>
              <CardDescription>Customize the name and logo shown to your users</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <Label>Dashboard name</Label>
                <Input
                  value={brandingForm.dashboardName}
                  onChange={(e) => setBrandingForm(f => ({ ...f, dashboardName: e.target.value }))}
                  placeholder="My Wellness Platform"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Logo URL <span className="text-muted-foreground text-xs">(hosted image link)</span></Label>
                <div className="flex gap-2">
                  <Input
                    value={brandingForm.logoUrl}
                    onChange={(e) => setBrandingForm(f => ({ ...f, logoUrl: e.target.value }))}
                    placeholder="https://example.com/logo.png"
                    className="flex-1"
                  />
                  {brandingForm.logoUrl && (
                    <div className="w-10 h-10 rounded-lg border border-border flex items-center justify-center overflow-hidden shrink-0">
                      <img src={brandingForm.logoUrl} alt="Logo preview" className="max-w-full max-h-full object-contain" onError={(e) => (e.currentTarget.style.display = "none")} />
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Upload your logo to an image host (Cloudinary, Imgur, etc.) and paste the URL here.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Color Theme</CardTitle>
              <CardDescription>Define your brand colors — they apply across the entire dashboard</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ColorPicker label="Primary color"    value={brandingForm.primaryColor}    onChange={(v) => setBrandingForm(f => ({ ...f, primaryColor: v }))} />
                <ColorPicker label="Secondary color"  value={brandingForm.secondaryColor}  onChange={(v) => setBrandingForm(f => ({ ...f, secondaryColor: v }))} />
                <ColorPicker label="Accent color"     value={brandingForm.accentColor}     onChange={(v) => setBrandingForm(f => ({ ...f, accentColor: v }))} />
                <ColorPicker label="Background color" value={brandingForm.backgroundColor} onChange={(v) => setBrandingForm(f => ({ ...f, backgroundColor: v }))} />
                <ColorPicker label="Text color"       value={brandingForm.textColor}       onChange={(v) => setBrandingForm(f => ({ ...f, textColor: v }))} />
              </div>

              {/* Color swatches preview */}
              <div className="flex gap-2 pt-1">
                {[brandingForm.primaryColor, brandingForm.secondaryColor, brandingForm.accentColor, brandingForm.backgroundColor, brandingForm.textColor].map((c, i) => (
                  <div key={i} className="w-8 h-8 rounded-lg border border-border/50 shadow-sm" style={{ background: c }} />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Typography & Shape</CardTitle>
              <CardDescription>Choose font family and UI corner radius</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <Label>Font family</Label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {FONT_OPTIONS.map((font) => (
                    <button
                      key={font}
                      onClick={() => setBrandingForm(f => ({ ...f, fontFamily: font }))}
                      className={`px-3 py-2 rounded-lg text-sm border transition-colors ${brandingForm.fontFamily === font ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"}`}
                    >
                      {font}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Border radius</Label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {RADIUS_OPTIONS.map(({ label, value }) => (
                    <button
                      key={value}
                      onClick={() => setBrandingForm(f => ({ ...f, borderRadius: value }))}
                      className={`px-3 py-2 rounded-lg text-sm border transition-colors ${brandingForm.borderRadius === value ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50 text-muted-foreground"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Custom CSS <Badge variant="secondary" className="ml-2 text-xs">Advanced</Badge></CardTitle>
              <CardDescription>Inject raw CSS — only for power users</CardDescription>
            </CardHeader>
            <CardContent>
              <textarea
                value={brandingForm.customCss}
                onChange={(e) => setBrandingForm(f => ({ ...f, customCss: e.target.value }))}
                placeholder=".sidebar { border-right: 2px solid var(--brand-primary); }"
                rows={5}
                className="w-full font-mono text-xs rounded-lg border border-border bg-background/50 p-3 resize-y focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button onClick={previewBranding} variant="outline" className="flex-1">
              <Eye className="h-4 w-4 mr-2" />Live preview
            </Button>
            <Button onClick={saveBranding} disabled={savingBranding} className="flex-1">
              {savingBranding ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Save branding
            </Button>
          </div>
        </TabsContent>

        {/* ── Settings Tab ─────────────────────────────────── */}
        <TabsContent value="settings" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Business Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Business name</Label>
                <Input
                  value={tenantForm.name}
                  onChange={(e) => setTenantForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Acme Health Co."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Tenant slug <span className="text-muted-foreground text-xs">(read-only)</span></Label>
                <Input value={tenant.slug} disabled className="font-mono text-sm opacity-60" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Custom Domain</CardTitle>
              <CardDescription>Point your own domain to this dashboard for a fully white-labeled experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Custom domain</Label>
                <Input
                  value={tenantForm.customDomain}
                  onChange={(e) => setTenantForm(f => ({ ...f, customDomain: e.target.value }))}
                  placeholder="wellness.yourdomain.com"
                />
              </div>
              {tenantForm.customDomain && (
                <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
                  <p className="text-xs font-medium text-foreground">DNS setup instructions</p>
                  <div className="space-y-2 text-xs text-muted-foreground font-mono">
                    <div className="flex items-center justify-between gap-4 p-2 bg-background/50 rounded-md">
                      <span>CNAME {tenantForm.customDomain} → {window.location.hostname}</span>
                      <button onClick={() => {
                        navigator.clipboard.writeText(`CNAME ${tenantForm.customDomain} ${window.location.hostname}`);
                        setCopiedDomain(true);
                        setTimeout(() => setCopiedDomain(false), 1500);
                      }} className="shrink-0 text-primary hover:text-primary/80">
                        {copiedDomain ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">Add this CNAME record in your DNS provider, then contact support to provision an SSL certificate.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Button onClick={saveTenantSettings} disabled={savingTenant} className="w-full">
            {savingTenant ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save settings
          </Button>
        </TabsContent>

        {/* ── Team Tab ─────────────────────────────────────── */}
        <TabsContent value="members" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invite team member</CardTitle>
              <CardDescription>Add users to your business account by email</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  type="email"
                  onKeyDown={(e) => e.key === "Enter" && handleInvite()}
                  className="flex-1"
                />
                <Button onClick={handleInvite} disabled={inviting || !inviteEmail}>
                  {inviting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Team members</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {members.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No members yet. Invite your team above.</p>
              ) : members.map((m: any) => (
                <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl border border-border/50 hover:bg-white/2 transition-colors">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src={m.userAvatar} />
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {(m.userName ?? m.userEmail ?? "?").slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{m.userName ?? m.invitedEmail ?? "Invited"}</p>
                    <p className="text-xs text-muted-foreground truncate">{m.userEmail ?? m.invitedEmail}</p>
                  </div>
                  <Badge variant={m.role === "admin" ? "default" : "secondary"} className="shrink-0 text-xs">
                    {m.role === "admin" ? <><Crown className="h-3 w-3 mr-1" />Admin</> : "Member"}
                  </Badge>
                  {m.role !== "admin" && (
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0" onClick={() => handleRemove(m.id)}>
                      <UserMinus className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
