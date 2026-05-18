import mongoose from 'mongoose';

const { Schema, model } = mongoose;

// One entry = one user's log for one day
const EntrySchema = new Schema(
  {
    familyCode: { type: String, required: true, index: true, lowercase: true, trim: true },
    user: { type: String, required: true, enum: ['ross', 'nadine'] },
    date: { type: String, required: true }, // YYYY-MM-DD
    food: { type: String, enum: ['red', 'amber', 'green', null], default: null },
    movement: { type: String, enum: ['red', 'amber', 'green', null], default: null },
    connection: { type: String, enum: ['red', 'amber', 'green', null], default: null },
    sleep: { type: String, enum: ['red', 'amber', 'green', null], default: null },
    score: { type: Number, default: 0 },
    together: { type: Boolean, default: false }, // logged as "with partner" tonight
    notes: { type: String, default: '' }
  },
  { timestamps: true }
);

// One user can only have one entry per day per family
EntrySchema.index({ familyCode: 1, user: 1, date: 1 }, { unique: true });

// Family-level settings (current phase, monthly reward, etc.)
const FamilySchema = new Schema(
  {
    code: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phase: { type: Number, default: 1, enum: [1, 2, 3] },
    currentReward: { type: String, default: '' },
    weeklyTarget: { type: Number, default: 100 }
  },
  { timestamps: true }
);

export const Entry = model('Entry', EntrySchema);
export const Family = model('Family', FamilySchema);
