import { doctors, appointments, type Doctor, type Appointment, type InsertAppointment } from "@shared/schema";

export interface IStorage {
  getDoctor(id: number): Promise<Doctor | undefined>;
  getDoctorByUsername(username: string): Promise<Doctor | undefined>;
  getDoctors(): Promise<Doctor[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointmentStatus(id: number, status: string): Promise<Appointment>;
  getPendingAppointments(): Promise<Appointment[]>;
  getAttendedAppointments(): Promise<Appointment[]>;
  getCurrentCall(): Promise<Appointment | undefined>;
}

export class MemStorage implements IStorage {
  private doctorsMap: Map<number, Doctor>;
  private appointmentsMap: Map<number, Appointment>;
  private currentDocId: number;
  private currentAppId: number;

  constructor() {
    this.doctorsMap = new Map();
    this.appointmentsMap = new Map();
    this.currentDocId = 1;
    this.currentAppId = 1;

    // Seed doctors
    const d1Id = this.currentDocId++;
    const d2Id = this.currentDocId++;
    
    this.doctorsMap.set(d1Id, { id: d1Id, username: 'doctor1', password: '1234', name: 'Dr. Juan Pérez', room: '1' });
    this.doctorsMap.set(d2Id, { id: d2Id, username: 'doctor2', password: '1234', name: 'Dra. María Gómez', room: '2' });

    // Seed demo patients manually to avoid async issues in constructor if any, 
    // although createAppointment is async, in MemStorage it's just a Map set.
    this.seedDemoData(d1Id, d2Id);
  }

  private seedDemoData(d1Id: number, d2Id: number) {
    const patients = [
      { patientName: "Juan Pérez", cedula: "1234567", reason: "Control General", doctorId: d1Id },
      { patientName: "María Gómez", cedula: "2345678", reason: "Consulta Pediátrica", doctorId: d2Id },
      { patientName: "Carlos Díaz", cedula: "3456789", reason: "Urgencia Leve", doctorId: d1Id }
    ];

    patients.forEach(p => {
      const id = this.currentAppId++;
      this.appointmentsMap.set(id, {
        ...p,
        id,
        status: 'pending',
        createdAt: new Date(),
        calledAt: null
      });
    });
  }

  async getDoctor(id: number): Promise<Doctor | undefined> {
    return this.doctorsMap.get(id);
  }

  async getDoctorByUsername(username: string): Promise<Doctor | undefined> {
    return Array.from(this.doctorsMap.values()).find(d => d.username === username);
  }

  async getDoctors(): Promise<Doctor[]> {
    return Array.from(this.doctorsMap.values());
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = this.currentAppId++;
    const appointment: Appointment = {
      ...insertAppointment,
      id,
      status: 'pending',
      createdAt: new Date(),
      calledAt: null
    };
    this.appointmentsMap.set(id, appointment);
    return appointment;
  }

  async updateAppointmentStatus(id: number, status: string): Promise<Appointment> {
    const appointment = this.appointmentsMap.get(id);
    if (!appointment) throw new Error("Appointment not found");
    const updated = { ...appointment, status };
    if (status === 'called') {
      updated.calledAt = new Date();
    }
    this.appointmentsMap.set(id, updated);
    return updated;
  }

  async getPendingAppointments(): Promise<Appointment[]> {
    return Array.from(this.appointmentsMap.values()).filter(a => a.status === 'pending').sort((a, b) => {
      return (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0);
    });
  }

  async getAttendedAppointments(): Promise<Appointment[]> {
    return Array.from(this.appointmentsMap.values()).filter(a => a.status === 'attended' || a.status === 'called').sort((a, b) => {
       if (a.calledAt && b.calledAt) return b.calledAt.getTime() - a.calledAt.getTime();
       return 0;
    });
  }

  async getCurrentCall(): Promise<Appointment | undefined> {
    const calls = Array.from(this.appointmentsMap.values()).filter(a => a.status === 'called');
    if (calls.length === 0) return undefined;
    return calls.sort((a, b) => {
      if (a.calledAt && b.calledAt) return b.calledAt.getTime() - a.calledAt.getTime();
      return 0;
    })[0];
  }
}

export const storage = new MemStorage();
