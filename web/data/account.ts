import 'server-only';

import type { Role } from '@/lib/navigation';
import type { ActivityEntry, ActivityFilters, Device, GymNow, Profile, StaffAccount } from '@/types/account';

const SAMPLE_ACCOUNTS: StaffAccount[] = [
  { id: 'art-lisboa', full_name: 'Art Lisboa', role: 'admin', contact_number: '09175550101', email: 'art.lisboa@email.com', has_pin: false, last_seen_label: 'Now', is_active: true, is_self: true },
  { id: 'bea-cruz', full_name: 'Bea Cruz', role: 'staff', contact_number: '09175550110', email: 'bea.cruz@email.com', has_pin: true, last_seen_label: 'Now', is_active: true, is_self: false },
  { id: 'marco-lim', full_name: 'Marco Lim', role: 'staff', contact_number: '09185550122', email: 'marco.lim@email.com', has_pin: true, last_seen_label: 'Yesterday', is_active: true, is_self: false },
  { id: 'paolo-ramos', full_name: 'Paolo Ramos', role: 'coach', contact_number: '09195550133', email: 'paolo.ramos@email.com', has_pin: false, last_seen_label: 'Now', is_active: true, is_self: false },
  { id: 'trina-uy', full_name: 'Trina Uy', role: 'coach', contact_number: '09205550144', email: 'trina.uy@email.com', has_pin: false, last_seen_label: 'Dec 23', is_active: true, is_self: false },
  { id: 'joy-ramos', full_name: 'Joy Ramos', role: 'staff', contact_number: '09175550155', email: 'joy.ramos@email.com', has_pin: false, last_seen_label: 'Oct 30', is_active: false, is_self: false },
];

const SAMPLE_ACTIVITY: ActivityEntry[] = [
  { id: 'price-changed', time_label: 'Today, 6:58 PM', actor: 'Art Lisboa', action: 'Changed a price', details: 'Monthly, ₱1,500 to ₱1,600. Password asked again.', category: 'money' },
  { id: 'shift-closed', time_label: 'Today, 6:52 PM', actor: 'Bea Cruz', action: 'Closed her shift', details: '₱50 short. Note added.', category: 'money' },
  { id: 'payment-recorded', time_label: 'Today, 6:50 PM', actor: 'Bea Cruz', action: 'Recorded a payment', details: 'Juan dela Cruz, day pass, ₱150 cash', category: 'money' },
  { id: 'payment-cancelled', time_label: 'Today, 4:05 PM', actor: 'Art Lisboa', action: 'Cancelled a payment', details: 'Liza Tan, ₱1,500 GCash. Reason: entered twice.', category: 'money' },
  { id: 'tablet-locked', time_label: 'Today, 3:20 PM', actor: 'Front desk tablet', action: 'Locked after 5 wrong PINs', details: 'Unlocked by Bea Cruz with her password', category: 'sign-in' },
  { id: 'member-edited', time_label: 'Today, 2:11 PM', actor: 'Marco Lim', action: 'Edited member details', details: 'Maria Santos, contact number', category: 'members' },
  { id: 'member-checked-in', time_label: 'Today, 7:05 AM', actor: 'Bea Cruz', action: 'Checked in by name search', details: 'Maria Santos, no phone with her', category: 'members' },
  { id: 'account-created', time_label: 'Dec 23, 9:40 AM', actor: 'Art Lisboa', action: 'Created an account', details: 'Trina Uy, Coach', category: 'accounts' },
];

const TABLET: Device = { id: 'front-desk-tablet', name: 'Front desk tablet', last_seen_label: 'Now', is_current: true };
const LAPTOP: Device = { id: 'windows-chrome', name: 'Windows, Chrome', last_seen_label: 'Now', is_current: true };
const ANDROID: Device = { id: 'android-chrome', name: 'Android, Chrome', last_seen_label: 'Now', is_current: true };
const IPHONE: Device = { id: 'iphone-safari', name: 'iPhone, Safari', last_seen_label: 'Yesterday', is_current: false };

const SAMPLE_PROFILES: Record<Role, Profile> = {
  admin: { role: 'admin', full_name: 'Art Lisboa', contact_number: '09175550101', email: 'art.lisboa@email.com', devices: [LAPTOP, IPHONE] },
  staff: { role: 'staff', full_name: 'Bea Cruz', contact_number: '09175550110', email: 'bea.cruz@email.com', devices: [TABLET, IPHONE] },
  coach: { role: 'coach', full_name: 'Paolo Ramos', contact_number: '09195550133', email: 'paolo.ramos@email.com', devices: [ANDROID, IPHONE] },
  member: { role: 'member', full_name: 'Maria Santos', contact_number: '09175550123', email: 'maria.santos@email.com', devices: [ANDROID, IPHONE] },
};

const SAMPLE_GYM_NOW: GymNow = {
  opens_hour: 8,
  closes_hour: 21,
  peak_start_hour: 18,
  peak_end_hour: 20,
  hours: [
    { hour: 8, level: 30 },
    { hour: 9, level: 46 },
    { hour: 10, level: 38 },
    { hour: 11, level: 24 },
    { hour: 12, level: 18 },
    { hour: 13, level: 14 },
    { hour: 14, level: 16 },
    { hour: 15, level: 22 },
    { hour: 16, level: 40 },
    { hour: 17, level: 62 },
    { hour: 18, level: 88 },
    { hour: 19, level: 100 },
    { hour: 20, level: 58 },
  ],
};

export const accountData = {
  list: async (): Promise<StaffAccount[]> => SAMPLE_ACCOUNTS,

  listActivity: async ({ q, type }: ActivityFilters): Promise<ActivityEntry[]> => {
    const query = q.toLowerCase();

    return SAMPLE_ACTIVITY.filter((entry) => type === 'all' || entry.category === type).filter((entry) =>
      `${entry.actor} ${entry.action} ${entry.details}`.toLowerCase().includes(query),
    );
  },

  getProfiles: async (): Promise<Record<Role, Profile>> => SAMPLE_PROFILES,

  getGymNow: async (): Promise<GymNow> => SAMPLE_GYM_NOW,
};
