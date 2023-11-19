import mongoose, { Schema } from "mongoose";

interface IEmail {
  name: string,
  emailAddress: string,
  frequency: number,
  upcomingDays: number,
  lastSent: Date,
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
    default: 7 // Looking 1 week ahead
  },
  lastSent: { // Not Passed When Creating
    type: Date,
    required: true,
    default: Date.now
  },
  subscribed: {
    type: Boolean,
    required: true,
    default: true
  }
});

export const Email = mongoose.model<IEmail>("Email", emailSchema);