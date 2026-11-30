import { z } from 'zod';

// Indian 10-digit mobile number regex starting with 6, 7, 8, or 9
export const phoneRegex = /^[6-9]\d{9}$/;

// Appointment Booking Zod Schema
export const bookingSchema = z.object({
  name: z
    .string()
    .min(2, "Please enter the patient's full name (at least 2 letters)")
    .max(80, 'Name cannot exceed 80 characters'),
  phone: z
    .string()
    .regex(phoneRegex, 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)'),
  email: z
    .string()
    .email('Please provide a valid email address')
    .optional()
    .or(z.literal('')),
  age: z
    .union([z.string(), z.number()])
    .optional()
    .refine((val) => {
      if (val === '' || val === undefined || val === null) return true;
      const num = Number(val);
      return Number.isFinite(num) && num >= 0 && num <= 120;
    }, 'Please enter an age between 0 and 120'),
  gender: z.enum(['male', 'female', 'other', '']).optional(),
  date: z
    .string()
    .min(10, 'Please select an appointment date')
    .refine((val) => {
      const today = new Date().toISOString().slice(0, 10);
      return val >= today;
    }, 'Appointments cannot be booked for past dates')
    .refine((val) => {
      const day = new Date(val + 'T12:00:00Z').getUTCDay();
      return day !== 0; // Not Sunday
    }, 'The clinic is closed on Sundays'),
  session: z.enum(['morning', 'evening'], {
    required_error: 'Please select an OPD session',
  }),
  reason: z.string().max(300, 'Complaint description cannot exceed 300 characters').optional(),
  website_hp: z.string().optional(), // Honeypot trap
});

// Admin Login Schema
export const adminLoginSchema = z.object({
  email: z.string().email('Please enter a valid doctor email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

// Walk-in Patient Schema for Doctor Desk
export const walkInSchema = z.object({
  name: z.string().min(2, "Please enter patient's name"),
  phone: z.string().regex(phoneRegex, 'Valid 10-digit mobile number required'),
  session: z.enum(['morning', 'evening']),
  reason: z.string().max(300).optional(),
});
