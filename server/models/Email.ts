import mongoose, { Schema } from "mongoose";

export interface IEmail {
  name: string,
  emailAddress: string,
  frequency: number,
  upcomingDays: number,
  lastSent: Date | null,
  subscribed: boolean
}

const emailSchema = new Schema<IEmail>({
  name: {
    type: String,
    required: true
  },
  emailAddress: {
    type: String,
    required: true
  },
  frequency: {
    type: Number,
    required: true,
    default: 7 // Weekly
  },
  upcomingDays: {
    type: Number,
    required: true,
    default: 7 // Looking 1 week ahead by default
  },
  lastSent: { // Null when no emails have been sent - send next email immediately
    type: Date,
    default: null
  },
  subscribed: {
    type: Boolean,
    required: true,
    default: true
  }
});

export type EmailDocument = IEmail & mongoose.Document;

export const Email = mongoose.model<IEmail>("Email", emailSchema);