"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Users, 
  UserPlus, 
  Trash2, 
  Mail, 
  ShieldCheck, 
  User, 
  Check, 
  MoreVertical
} from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Developer" | "Viewer";
  status: "Active" | "Pending";
}

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([
    { id: "m1", name: "Maya Chen", email: "maya@acme.io", role: "Owner", status: "Active" },
    { id: "m2", name: "Sarah Connor", email: "sarah@skynet.com", role: "Developer", status: "Active" },
    { id: "m3", name: "John Doe", email: "john@acme.io", role: "Viewer", status: "Pending" }
  ]);

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"Admin" | "Developer" | "Viewer">("Developer");

  const handleDeleteMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const handleRoleChange = (id: string, newRole: "Owner" | "Admin" | "Developer" | "Viewer") => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, role: newRole } : m));
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    const newMember: TeamMember = {
      id: `m_${Math.random()}`,
      name: inviteEmail.split("@")[0],
      email: inviteEmail,
      role: inviteRole,
      status: "Pending"
    };

    setMembers([...members, newMember]);
    setShowInviteModal(false);
    setInviteEmail("");
  };

  return (
    <div className="flex-1 p-6 xl:p-8 space-y-6 bg-background text-foreground">
      
      {/* Title */}
      <div className="border-b border-border/50 pb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" /> Team & Collaborators
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">Manage administrative roles, team access privileges, and workspace invitations</p>
        </div>

        <Button 
          onClick={() => setShowInviteModal(true)}
          className="h-9 text-xs bg-primary hover:bg-[#0fa472] text-black font-extrabold px-3.5 rounded-lg border-none flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" /> Invite Member
        </Button>
      </div>

      {/* Member Grid */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border bg-card/60 flex items-center justify-between">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider font-mono">Workspace Collaborators</h3>
          <span className="text-[10px] text-muted-foreground font-mono">{members.length} members</span>
        </div>

        <div className="divide-y divide-[#1c1e27]">
          {members.map(member => {
            const isOwner = member.role === "Owner";
            const isPending = member.status === "Pending";

            return (
              <div key={member.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-secondary/40 transition-all">
                
                <div className="flex items-center gap-3">
                  {/* User Avatar Circle */}
                  <div className="w-9 h-9 rounded-lg bg-black/5 dark:bg-white/5 border border-white/10 flex items-center justify-center text-foreground font-extrabold text-sm uppercase">
                    {member.name.substring(0, 2)}
                  </div>

                  <div className="space-y-0.5 text-left">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-foreground">{member.name}</h4>
                      {isPending && (
                        <span className="text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 rounded uppercase font-mono font-bold">
                          Pending
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono">{member.email}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5">
                  {/* Role picker dropdown if not Owner */}
                  {isOwner ? (
                    <span className="text-[10px] font-bold text-primary bg-primary/15 px-2 py-0.5 rounded font-mono uppercase">
                      Workspace Owner
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-muted-foreground font-mono">Role:</span>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="h-7 px-2.5 rounded-lg border border-border bg-secondary text-[10px] text-foreground focus:outline-none flex items-center gap-1 font-mono font-bold uppercase cursor-pointer hover:bg-black/5 dark:bg-white/5">
                          {member.role} <MoreVertical className="w-3 h-3 ml-1" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-card border border-border text-foreground">
                          <DropdownMenuItem onClick={() => handleRoleChange(member.id, "Admin")} className="text-xs font-mono">Admin</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRoleChange(member.id, "Developer")} className="text-xs font-mono">Developer</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRoleChange(member.id, "Viewer")} className="text-xs font-mono">Viewer</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}

                  {/* Delete button (owner is immortal) */}
                  {!isOwner && (
                    <button 
                      onClick={() => handleDeleteMember(member.id)}
                      className="p-1.5 rounded hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-rose-500 transition-colors"
                      title="Remove Collaborator"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Invite Modal */}
      <Dialog open={showInviteModal} onOpenChange={setShowInviteModal}>
        <DialogContent className="bg-card border border-border text-foreground rounded-xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm font-extrabold text-foreground flex items-center gap-1.5">
              <UserPlus className="w-4.5 h-4.5 text-primary" /> Invite Team Collaborator
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">Collaborators will receive an email invitation to access the workspace.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleInviteSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="name@acme.io"
                  className="pl-9 h-9 border-border bg-secondary focus:border-primary text-xs text-foreground rounded-lg placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Workspace Role</Label>
              <select 
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as any)}
                className="w-full h-9 px-2 border border-border bg-secondary text-xs text-foreground rounded-lg focus:border-primary focus:outline-none"
              >
                <option value="Admin">Admin (Full Workspace access)</option>
                <option value="Developer">Developer (Manage API and connections)</option>
                <option value="Viewer">Viewer (Read-only data access)</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
              <Button 
                type="button" 
                onClick={() => setShowInviteModal(false)}
                variant="ghost" 
                className="h-8 text-xs hover:bg-black/5 dark:bg-white/5 border border-border text-foreground px-3"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="h-8 text-xs bg-primary hover:bg-[#0fa472] text-black font-extrabold px-3.5 border-none"
              >
                Send Invite
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
}
