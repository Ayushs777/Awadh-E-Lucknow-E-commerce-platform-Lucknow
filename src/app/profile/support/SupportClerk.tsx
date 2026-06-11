"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Plus, CheckCircle, Clock } from "lucide-react";
import { getUserTickets, createTicket } from "@/app/admin/actions";
import { useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";

export default function SupportClerk() {
  const { user, isLoaded } = useUser();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const loading = loadingTickets || !isLoaded;

  const [newTicket, setNewTicket] = useState({
    subject: "",
    message: "",
  });

  const fetchTickets = async (email: string) => {
    try {
      const data = await getUserTickets(email);
      setTickets(data);
    } catch {
      toast.error("Failed to load tickets");
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (isLoaded && user?.primaryEmailAddress?.emailAddress) {
      fetchTickets(user.primaryEmailAddress.emailAddress);
    } else if (isLoaded && user === null) {
      // User is not signed in, tickets shouldn't load
      setTimeout(() => setLoadingTickets(false), 0);
    }
  }, [user, isLoaded]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const email = user.primaryEmailAddress?.emailAddress;
    const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Customer";

    if (!email) {
      toast.error("No email address found");
      return;
    }

    const loadingToast = toast.loading("Submitting your request...");
    try {
      await createTicket({
        userEmail: email,
        userName: name,
        subject: newTicket.subject,
        message: newTicket.message,
      });
      toast.success("Request submitted successfully", { id: loadingToast });
      setNewTicket({ subject: "", message: "" });
      setIsAdding(false);
      fetchTickets(email);
    } catch {
      toast.error("Failed to submit request", { id: loadingToast });
    }
  };

  return (
    <SupportUI
      loading={loading}
      tickets={tickets}
      isAdding={isAdding}
      setIsAdding={setIsAdding}
      newTicket={newTicket}
      setNewTicket={setNewTicket}
      onSubmit={handleSubmit}
    />
  );
}

export function SupportUI({
  loading,
  tickets,
  isAdding,
  setIsAdding,
  newTicket,
  setNewTicket,
  onSubmit,
}: {
  loading: boolean;
  tickets: any[];
  isAdding: boolean;
  setIsAdding: (v: boolean) => void;
  newTicket: { subject: string; message: string };
  setNewTicket: (v: { subject: string; message: string }) => void;
  onSubmit?: (e: React.FormEvent) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customer Support</h1>
          <p className="text-stone-500">Need help? We&apos;re here for you.</p>
        </div>
        {onSubmit && (
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="inline-flex items-center justify-center rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
          >
            <Plus className="mr-2 h-4 w-4" />
            {isAdding ? "Cancel" : "New Request"}
          </button>
        )}
      </div>

      {isAdding && onSubmit && (
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <h2 className="font-semibold text-lg">Submit a Request</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <input
                  required
                  value={newTicket.subject}
                  onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                  placeholder="e.g., Order delayed, Item damaged"
                  className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <textarea
                  required
                  rows={4}
                  value={newTicket.message}
                  onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })}
                  placeholder="Please describe your issue in detail..."
                  className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400"
                />
              </div>
            </div>
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
              >
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {loading ? (
          <div className="p-8 text-center text-stone-500">Loading your tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 p-12 text-center bg-white">
            <MessageSquare className="mx-auto h-8 w-8 text-stone-400 mb-3" />
            <h3 className="font-medium text-stone-900">No support requests</h3>
            <p className="mt-1 text-sm text-stone-500">
              You haven&apos;t submitted any support requests yet.
            </p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <div
              key={ticket._id}
              className="rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg text-stone-900">{ticket.subject}</h3>
                    <p className="text-sm text-stone-500">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {ticket.status === "Open" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                      <Clock className="h-3.5 w-3.5" />
                      In Progress
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Resolved
                    </span>
                  )}
                </div>

                <div className="rounded-lg bg-stone-50 p-4 border border-stone-100 mb-4 text-stone-700 text-sm whitespace-pre-wrap">
                  <p className="font-semibold mb-1 text-stone-900">Your Message:</p>
                  {ticket.message}
                </div>

                {ticket.status === "Resolved" && ticket.adminReply && (
                  <div className="rounded-lg bg-green-50 p-4 border border-green-100 text-stone-800 text-sm whitespace-pre-wrap">
                    <p className="font-semibold mb-1 text-green-800">Support Team Reply:</p>
                    {ticket.adminReply}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
