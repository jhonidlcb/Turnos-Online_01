import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(session({
    secret: "turnos-demo-secret",
    resave: false,
    saveUninitialized: true,
    cookie: { 
      secure: false, // development
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 
    }
  }));

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const doctor = await storage.getDoctorByUsername(input.username);
      if (!doctor || doctor.password !== input.password) {
        return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
      }
      (req.session as any).doctorId = doctor.id;
      res.json(doctor);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    (req.session as any).destroy(() => {
      res.json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    const doctorId = (req.session as any).doctorId;
    if (!doctorId) return res.status(401).json({ message: "No autenticado" });
    const doctor = await storage.getDoctor(doctorId);
    if (!doctor) return res.status(401).json({ message: "No autenticado" });
    res.json(doctor);
  });

  app.get(api.doctors.list.path, async (req, res) => {
    const doctors = await storage.getDoctors();
    res.json(doctors);
  });

  app.post(api.appointments.create.path, async (req, res) => {
    try {
      console.log("Creating appointment with body:", req.body);
      const doctorId = parseInt(req.body.doctorId, 10);
      if (isNaN(doctorId)) {
        return res.status(400).json({ message: "ID de profesional inválido", field: "doctorId" });
      }

      const input = api.appointments.create.input.parse({
        ...req.body,
        doctorId
      });
      
      const appt = await storage.createAppointment(input);
      res.status(201).json(appt);
    } catch (err) {
      console.error("Error creating appointment:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({ 
          message: err.errors[0].message, 
          field: err.errors[0].path.join('.') 
        });
      }
      res.status(500).json({ message: "Error interno al crear el turno" });
    }
  });

  app.post(api.appointments.callNext.path, async (req, res) => {
    const doctorId = (req.session as any).doctorId;
    if (!doctorId) return res.status(401).json({ message: "No autenticado" });

    const pending = await storage.getPendingAppointments();
    const myNext = pending.filter(p => p.doctorId === doctorId)[0];

    if (!myNext) {
      return res.status(404).json({ message: "No hay pacientes pendientes" });
    }

    // Move any currently 'called' for this doctor to 'attended'
    const attended = await storage.getAttendedAppointments();
    const myCurrentCall = attended.find(a => a.doctorId === doctorId && a.status === 'called');
    if (myCurrentCall) {
      await storage.updateAppointmentStatus(myCurrentCall.id, 'attended');
    }

    const called = await storage.updateAppointmentStatus(myNext.id, 'called');
    res.json(called);
  });

  app.get(api.state.get.path, async (req, res) => {
    const doctors = await storage.getDoctors();
    const doctorsMap = new Map(doctors.map(d => [d.id, d]));

    const appendDoctor = (appt: any) => ({ ...appt, doctor: doctorsMap.get(appt.doctorId) });

    const pending = await storage.getPendingAppointments();
    const attended = await storage.getAttendedAppointments();
    
    // Attended: limit to 3 recently attended/called
    const recentAttended = attended.slice(0, 3).map(appendDoctor);

    const currentCall = await storage.getCurrentCall();

    const doctorId = (req.session as any).doctorId;
    let myPending: any[] | undefined = undefined;
    if (doctorId) {
      myPending = pending.filter(p => p.doctorId === doctorId).map(appendDoctor);
    }

    res.json({
      currentCall: currentCall ? appendDoctor(currentCall) : null,
      pending: pending.slice(0, 3).map(appendDoctor),
      attended: recentAttended,
      myPending
    });
  });

  return httpServer;
}
