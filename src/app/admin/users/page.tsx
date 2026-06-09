"use client";

import { Search, ShieldAlert, ShoppingBag, X, User as UserIcon, Download } from "lucide-react";
import { useState, useEffect } from "react";
import { getClerkUsers, updateUserRole, getOrdersByUserEmail, exportUsersCSV } from "@/app/admin/actions";
import toast from "react-hot-toast";

function downloadCSV(headers: string[], rows: any[][], filename: string) {
  const escape = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csvRows = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))];
  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const handleExportCSV = async () => {
    setExportLoading(true);
    const t = toast.loading("Generating CSV...");
    try {
      const { headers, rows } = await exportUsersCSV();
      downloadCSV(headers, rows, `users-${new Date().toISOString().split("T")[0]}.csv`);
      toast.success("Users CSV exported!", { id: t });
    } catch {
      toast.error("Export failed", { id: t });
    } finally {
      setExportLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getClerkUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to load users", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    const loadingToast = toast.loading("Updating role...");
    try {
      await updateUserRole(userId, newRole);
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      toast.success(`Role updated to ${newRole}`, { id: loadingToast });
    } catch (error) {
      toast.error("Failed to update role", { id: loadingToast });
    }
  };

  useEffect(() => {
    if (selectedUser) {
      const fetchUserOrders = async () => {
        setLoadingOrders(true);
        try {
          const orders = await getOrdersByUserEmail(selectedUser.email);
          setUserOrders(orders);
        } catch (e) {
          toast.error("Failed to load customer orders");
        } finally {
          setLoadingOrders(false);
        }
      };
      fetchUserOrders();
    } else {
      setUserOrders([]);
    }
  }, [selectedUser]);

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">User Management</h1>
          <p className="text-stone-500">View customer database details, lifetime values, and authorization roles.</p>
        </div>
        <button
          onClick={handleExportCSV}
          disabled={exportLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors disabled:opacity-60 shadow-sm cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {exportLoading ? "Exporting..." : "Export CSV"}
        </button>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center border-b border-stone-200 px-6 py-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-md border border-stone-200 bg-stone-50 pl-10 pr-4 text-sm outline-none focus:border-stone-400 focus:ring-1 focus:ring-stone-400 text-stone-900"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-stone-600">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold text-center">Orders</th>
                <th className="px-6 py-4 text-right font-semibold">Spent</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Join Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone-500">
                    Loading users from Clerk...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-stone-500">
                    No users found matching your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-stone-50 group">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-xs font-semibold text-white cursor-pointer hover:scale-105 transition-transform"
                        >
                          {user.avatarInitials}
                        </button>
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="font-semibold text-stone-950 hover:underline cursor-pointer text-left"
                        >
                          {user.name}
                        </button>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-stone-700">{user.email}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="inline-flex items-center justify-center rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 ring-1 ring-amber-600/10 cursor-pointer hover:bg-amber-100 transition-colors"
                      >
                        {user.ordersCount} orders
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-stone-900">
                      {formatCurrency(user.totalSpent)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold outline-none border border-transparent hover:border-stone-200 transition-colors cursor-pointer ${
                          user.role === 'Admin' ? 'bg-purple-100 text-purple-800 focus:border-purple-300' :
                          'bg-stone-100 text-stone-800 focus:border-stone-300'
                        }`}
                      >
                        <option value="Customer">Customer</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-stone-500">{user.joinDate}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Side Drawer */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          <div
            onClick={() => setSelectedUser(null)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
          />

          {/* Drawer Body */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 transition-transform duration-300 transform translate-x-0">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-stone-200 p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-800 text-sm font-bold text-white shadow">
                  {selectedUser.avatarInitials}
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 leading-snug">{selectedUser.name}</h2>
                  <p className="text-xs text-stone-500">{selectedUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-stone-400 hover:text-stone-600 rounded-lg p-1.5 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
              
              {/* Stats Summary */}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-stone-150 bg-stone-50 p-4 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Orders Placed</span>
                  <div className="text-2xl font-bold text-stone-950 mt-1">{selectedUser.ordersCount}</div>
                </div>
                <div className="rounded-xl border border-stone-150 bg-stone-50 p-4 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Total Spent</span>
                  <div className="text-2xl font-bold text-stone-950 mt-1">{formatCurrency(selectedUser.totalSpent)}</div>
                </div>
              </div>

              {/* Order List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                  <ShoppingBag className="h-3.5 w-3.5 text-stone-400" /> Purchase History
                </h3>
                
                {loadingOrders ? (
                  <div className="text-center py-12 text-sm text-stone-500 font-medium">
                    Fetching transaction history...
                  </div>
                ) : userOrders.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-stone-250 py-12 text-center text-stone-500 text-sm">
                    This user hasn't made any purchases yet.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {userOrders.map((order) => (
                      <div
                        key={order._id}
                        className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs space-y-3"
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-xs font-bold text-stone-900 uppercase">
                            #{order._id.slice(-8)}
                          </span>
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                            order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="flex justify-between text-xs text-stone-500 border-t border-stone-100 pt-2">
                          <div>
                            <div>{new Date(order.date).toLocaleDateString()}</div>
                            <div className="text-[10px] text-stone-400 mt-0.5">Method: {order.paymentMethod}</div>
                          </div>
                          <span className="font-bold text-stone-950 text-sm">{formatCurrency(order.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Drawer Footer */}
            <div className="border-t border-stone-200 p-6 bg-stone-50 flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors shadow-xs cursor-pointer"
              >
                Close Profile
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
