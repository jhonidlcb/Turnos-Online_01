import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const doctors = pgTable("doctors", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  room: text("room").notNull(),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  patientName: text("patient_name").notNull(),
  cedula: text("cedula").notNull(),
  reason: text("reason").notNull(),
  doctorId: integer("doctor_id").notNull(),
  status: text("status").notNull(), // 'pending', 'called', 'attended'
  createdAt: timestamp("created_at").defaultNow(),
  calledAt: timestamp("called_at"),
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({ id: true, status: true, createdAt: true, calledAt: true });
export const selectAppointmentSchema = createSelectSchema(appointments);
export const selectDoctorSchema = createSelectSchema(doctors);

export type Doctor = typeof doctors.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
