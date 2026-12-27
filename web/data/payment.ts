import 'server-only';

import type { Payment, Shift } from '@/types/payment';
import type { PaymentMethod } from '@/types/payment-method';

const createPayment = (id: string, time: string, payerName: string, method: PaymentMethod) => ({
  id,
  paid_at: `2026-12-26T${time}:00Z`,
  payer_name: payerName,
  method,
  received_by: 'Bea Cruz',
  cancellation: null,
});

const createDayPass = (id: string, time: string, payerName: string, method: PaymentMethod): Payment => ({
  ...createPayment(id, time, payerName, method),
  item: 'Day pass, walk-in',
  category: 'day_pass',
  amount: '150.00',
  membership_after_cancel: null,
});

const createMonthly = (
  id: string,
  time: string,
  payerName: string,
  method: PaymentMethod,
  membershipAfterCancel: Payment['membership_after_cancel'],
): Payment => ({
  ...createPayment(id, time, payerName, method),
  item: membershipAfterCancel === 'none' ? 'Monthly, new member' : 'Monthly, renewal',
  category: 'membership',
  amount: '1500.00',
  membership_after_cancel: membershipAfterCancel,
});

const SAMPLE_PAYMENTS: Payment[] = [
  createDayPass('payment-21', '10:50', 'Juan dela Cruz', 'cash'),
  createMonthly('payment-20', '10:47', 'Carlo Dizon', 'cash', 'expired'),
  createMonthly('payment-19', '10:35', 'Rica Villanueva', 'cash', 'none'),
  createDayPass('payment-18', '09:40', 'Kim Santiago', 'gcash'),
  createDayPass('payment-17', '09:15', 'Rafael Ong', 'cash'),
  createMonthly('payment-16', '08:02', 'Liza Tan', 'gcash', 'earlier_end_date'),
  {
    ...createMonthly('payment-15', '07:58', 'Liza Tan', 'gcash', 'earlier_end_date'),
    cancellation: { cancelled_by: 'Art Lisboa', reason: 'entered twice' },
  },
  createDayPass('payment-14', '07:10', 'Mark Uy', 'cash'),
  createDayPass('payment-13', '06:25', 'Leo Navarro', 'gcash'),
  createMonthly('payment-12', '05:48', 'Grace Lim', 'cash', 'expired'),
  createDayPass('payment-11', '05:20', 'Paula Reyes', 'cash'),
  createDayPass('payment-10', '04:36', 'Dennis Chua', 'cash'),
  createMonthly('payment-9', '04:05', 'Miguel Torres', 'gcash', 'earlier_end_date'),
  createDayPass('payment-8', '03:42', 'Ella Mendoza', 'gcash'),
  createMonthly('payment-7', '03:10', 'Noel Bautista', 'cash', 'none'),
  createDayPass('payment-6', '02:44', 'Tess Aquino', 'cash'),
  createDayPass('payment-5', '01:50', 'Ivan Flores', 'gcash'),
  createDayPass('payment-4', '01:05', 'Joy Ramos', 'cash'),
  createMonthly('payment-3', '00:32', 'Cathy Robles', 'cash', 'expired'),
  createDayPass('payment-2', '00:10', 'Ben Salazar', 'cash'),
  { ...createDayPass('payment-1', '23:20', 'Rico Valdez', 'cash'), paid_at: '2026-12-25T23:20:00Z' },
];

const SAMPLE_SHIFT: Shift = {
  id: 'shift-bea-cruz',
  staff_name: 'Bea Cruz',
  starts_at: '2026-12-25T23:00:00Z',
  ends_at: '2026-12-26T11:00:00Z',
};

export const paymentData = {
  listToday: async (): Promise<Payment[]> => SAMPLE_PAYMENTS,
  getOpenShift: async (): Promise<Shift> => SAMPLE_SHIFT,
};
