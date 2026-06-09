import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITicket extends Document {
  userEmail: string;
  userName: string;
  subject: string;
  message: string;
  status: "Open" | "Resolved";
  adminReply?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TicketSchema = new Schema<ITicket>(
  {
    userEmail: { type: String, required: true },
    userName: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["Open", "Resolved"], default: "Open" },
    adminReply: { type: String },
  },
  { timestamps: true }
);

export const Ticket: Model<ITicket> =
  mongoose.models.Ticket || mongoose.model<ITicket>("Ticket", TicketSchema);
