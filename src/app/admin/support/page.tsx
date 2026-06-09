"use client";

import { useState, useEffect } from "react";
import { MessageSquare, CheckCircle, Clock } from "lucide-react";
import { getTickets, resolveTicket } from "@/app/admin/actions";
import toast from "react-hot-toast";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const data = await getTickets();
      setTickets(data);
    } catch (error) {
      toast.error("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id: string) => {
    if (!replyMessage.trim()) {
      toast.error("Please enter a resolution message before resolving.");
      return;
    }
    
    const loadingToast = toast.loading("Sending resolution...");
    try {
      await resolveTicket(id, replyMessage);
      toast.success("Ticket resolved", { id: loadingToast });
      setReplyingTo(null);
      setReplyMessage("");
      fetchTickets();
    } catch (error) {
      toast.error("Failed to resolve ticket", { id: loadingToast });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customer Support</h1>
          <p className="text-stone-500">Manage user complaints and provide resolutions.</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {loading ? (
          <div className="p-8 text-center text-stone-500">Loading support tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 p-12 text-center bg-white">
            <MessageSquare className="mx-auto h-8 w-8 text-stone-400 mb-3" />
            <h3 className="font-medium text-stone-900">No support tickets</h3>
            <p className="mt-1 text-sm text-stone-500">You're all caught up! There are no complaints.</p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <div key={ticket._id} className="rounded-xl border border-stone-200 bg-white overflow-hidden shadow-sm">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-lg text-stone-900">{ticket.subject}</h3>
                      {ticket.status === "Open" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                          <Clock className="h-3.5 w-3.5" />
                          Needs Attention
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                          <CheckCircle className="h-3.5 w-3.5" />
                          Resolved
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-stone-500">From: {ticket.userName} ({ticket.userEmail}) • {new Date(ticket.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="rounded-lg bg-stone-50 p-4 border border-stone-100 mb-4 text-stone-700 text-sm whitespace-pre-wrap">
                  {ticket.message}
                </div>

                {ticket.status === "Resolved" && ticket.adminReply && (
                  <div className="rounded-lg bg-green-50 p-4 border border-green-100 text-stone-800 text-sm">
                    <p className="font-semibold mb-1 text-green-800">Your Resolution:</p>
                    <p className="whitespace-pre-wrap">{ticket.adminReply}</p>
                  </div>
                )}

                {ticket.status === "Open" && replyingTo !== ticket._id && (
                  <button
                    onClick={() => setReplyingTo(ticket._id)}
                    className="mt-2 inline-flex items-center justify-center rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-stone-800"
                  >
                    Reply & Resolve
                  </button>
                )}

                {replyingTo === ticket._id && (
                  <div className="mt-4 pt-4 border-t border-stone-100">
                    <label className="block text-sm font-medium text-stone-900 mb-2">Resolution Message</label>
                    <textarea
                      rows={4}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Type your reply to the customer here..."
                      className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm outline-none focus:border-stone-400 mb-3"
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleResolve(ticket._id)}
                        className="inline-flex items-center justify-center rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                      >
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Mark as Resolved
                      </button>
                      <button
                        onClick={() => {
                          setReplyingTo(null);
                          setReplyMessage("");
                        }}
                        className="inline-flex items-center justify-center rounded-md bg-stone-100 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-200"
                      >
                        Cancel
                      </button>
                    </div>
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
