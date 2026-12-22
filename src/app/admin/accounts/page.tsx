"use client";

import { useEffect, useState, useRef } from "react";
import { UserPlus, Save, Trash2, KeyRound, Loader2, ShieldCheck } from "lucide-react";

type Account = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  createdAt: string;
};

type CurrentUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
};

export default function AdminAccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  // New account form
  const [showCreate, setShowCreate] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("editor");
  const [creating, setCreating] = useState(false);

  // Edit modals
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");

  // Password modal
  const [passwordId, setPasswordId] = useState<string | null>(null);
  const [passwordName, setPasswordName] = useState("");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showMsg = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  // Fetch accounts and current user
  const loadAccounts = () => {
    setLoading(true);
    Promise.all([
      fetch("/api/admin/accounts", { credentials: "include" }).then((r) => r.json()),
      fetch("/api/admin/me", { credentials: "include" }).then((r) => r.json()),
    ])
      .then(([accts, me]) => {
        setAccounts(accts || []);
        if (me?.user) setCurrentUser(me.user);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const canDelete = (account: Account) => {
    return currentUser?.role === "admin" && account.id !== currentUser?.id;
  };

  const canEdit = (account: Account) => {
    return currentUser?.role === "admin" || account.id === currentUser?.id;
  };

  const handleCreate = async () => {
    if (!newEmail || !newPassword) return;
    setCreating(true);
    try {
      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: newEmail, password: newPassword, name: newName || undefined, role: newRole }),
      });
      const data = await res.json();
      if (data.success) {
        showMsg("success", `Account "${data.account.email}" created`);
        setShowCreate(false);
        setNewEmail("");
        setNewPassword("");
        setNewName("");
        setNewRole("editor");
        loadAccounts();
      } else {
        showMsg("error", data.error || "Failed to create account");
      }
    } catch {
      showMsg("error", "Error creating account");
    }
    setCreating(false);
  };

  const handleUpdate = async (id: string) => {
    if (!editEmail) return;
    try {
      const res = await fetch("/api/admin/accounts", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, email: editEmail, name: editName || null, role: editRole }),
      });
      const data = await res.json();
      if (data.success) {
        showMsg("success", "Account updated");
        setEditingId(null);
        loadAccounts();
      } else {
        showMsg("error", data.error || "Failed to update");
      }
    } catch {
      showMsg("error", "Error updating account");
    }
  };

  const handleDelete = async (id: string, email: string) => {
    if (!confirm(`Delete account "${email}"? This cannot be undone.`)) return;
    try {
      const res = await fetch("/api/admin/accounts", {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        showMsg("success", `Account "${email}" deleted`);
        loadAccounts();
      } else {
        showMsg("error", data.error || "Failed to delete");
      }
    } catch {
      showMsg("error", "Error deleting account");
    }
  };

  const handleChangePassword = async () => {
    if (!newPw || !passwordId) return;
    setSavingPassword(true);
    try {
      const body: Record<string, string> = { id: passwordId, newPassword: newPw };
      // Only send current password if changing own account
      if (passwordId === currentUser?.id && currentPw) {
        body.currentPassword = currentPw;
      }

      const res = await fetch("/api/admin/accounts", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        showMsg("success", `Password updated for ${passwordName}`);
        setPasswordId(null);
        setCurrentPw("");
        setNewPw("");
      } else {
        showMsg("error", data.error || "Failed to update password");
      }
    } catch {
      showMsg("error", "Error updating password");
    }
    setSavingPassword(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Account Management</h1>
          {currentUser && (
            <p className="text-sm text-gray-500 mt-1">
              Logged in as <strong>{currentUser.email}</strong> ({currentUser.role})
            </p>
          )}
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          {showCreate ? "Cancel" : "Add Account"}
        </button>
      </div>

      {message && (
        <div
          className={`mb-6 px-4 py-3 text-sm rounded-xl ${
            message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Create Form */}
      {showCreate && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">New Admin Account</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Email *</label>
              <input
                type="email"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="admin@nanoshield.ae"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Password *</label>
              <input
                type="password"
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 chars"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Display name"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Role</label>
              <select
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <button
            onClick={handleCreate}
            disabled={creating || !newEmail || !newPassword}
            className="mt-4 inline-flex items-center gap-2 bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-600 transition-colors disabled:opacity-50"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {creating ? "Creating..." : "Create Account"}
          </button>
        </div>
      )}

      {/* Accounts List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-50">
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Role</th>
              <th className="px-5 py-3 font-medium">Created</th>
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {accounts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-gray-400">
                  No accounts found
                </td>
              </tr>
            ) : (
              accounts.map((account) => {
                const isEditing = editingId === account.id;
                const isChangingPassword = passwordId === account.id;
                const isSelf = account.id === currentUser?.id;

                return (
                  <tr key={account.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    {isEditing ? (
                      <td className="px-5 py-3" colSpan={5}>
                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            type="email"
                            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-44"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                          />
                          <input
                            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-36"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Name"
                          />
                          <select
                            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm"
                            value={editRole}
                            onChange={(e) => setEditRole(e.target.value)}
                            disabled={isSelf}
                          >
                            <option value="editor">Editor</option>
                            <option value="admin">Admin</option>
                          </select>
                          <button
                            onClick={() => handleUpdate(account.id)}
                            className="inline-flex items-center gap-1 bg-brand-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-brand-600 transition-colors"
                          >
                            <Save className="w-3 h-3" /> Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-xs text-gray-400 font-medium hover:text-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    ) : isChangingPassword ? (
                      <td className="px-5 py-3" colSpan={5}>
                        <div className="flex flex-wrap items-center gap-3">
                          {isSelf && (
                            <input
                              type="password"
                              className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-40"
                              placeholder="Current password"
                              value={currentPw}
                              onChange={(e) => setCurrentPw(e.target.value)}
                            />
                          )}
                          <input
                            type="password"
                            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-40"
                            placeholder="New password (min 6)"
                            value={newPw}
                            onChange={(e) => setNewPw(e.target.value)}
                          />
                          <button
                            onClick={handleChangePassword}
                            disabled={savingPassword || !newPw || (isSelf && !currentPw)}
                            className="inline-flex items-center gap-1 bg-amber-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50"
                          >
                            {savingPassword ? <Loader2 className="w-3 h-3 animate-spin" /> : <KeyRound className="w-3 h-3" />}
                            {savingPassword ? "Saving..." : "Set"}
                          </button>
                          <button
                            onClick={() => { setPasswordId(null); setCurrentPw(""); setNewPw(""); }}
                            className="text-xs text-gray-400 font-medium hover:text-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    ) : (
                      <>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-800">{account.email}</span>
                            {isSelf && (
                              <span className="text-xs text-brand-500 font-semibold bg-brand-50 px-1.5 py-0.5 rounded-full">You</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-gray-500">{account.name || "-"}</td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              account.role === "admin"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {account.role === "admin" && <ShieldCheck className="w-3 h-3" />}
                            {account.role}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-gray-400">
                          {new Date(account.createdAt).toLocaleDateString("en-AE")}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            {canEdit(account) && (
                              <>
                                <button
                                  onClick={() => {
                                    setEditingId(account.id);
                                    setEditEmail(account.email);
                                    setEditName(account.name || "");
                                    setEditRole(account.role);
                                  }}
                                  className="text-brand-500 text-xs font-semibold hover:text-brand-600"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => {
                                    setPasswordId(account.id);
                                    setPasswordName(account.email);
                                    setCurrentPw("");
                                    setNewPw("");
                                  }}
                                  className="text-amber-500 text-xs font-semibold hover:text-amber-600"
                                >
                                  <KeyRound className="w-3 h-3 inline mr-0.5" />
                                  Password
                                </button>
                              </>
                            )}
                            {canDelete(account) && (
                              <button
                                onClick={() => handleDelete(account.id, account.email)}
                                className="text-red-400 hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}