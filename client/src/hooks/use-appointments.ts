import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.appointments.create.input>) => {
      const res = await fetch(api.appointments.create.path, {
        method: api.appointments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Error al crear el turno");
      return api.appointments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.state.get.path] });
      toast({ title: "Turno creado exitosamente" });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo crear el turno.", variant: "destructive" });
    }
  });
}

export function useCallNextAppointment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.appointments.callNext.path, {
        method: api.appointments.callNext.method,
        credentials: "include",
      });

      if (res.status === 404) {
        throw new Error("No hay pacientes en espera");
      }
      if (!res.ok) throw new Error("Error al llamar paciente");
      return api.appointments.callNext.responses[200].parse(await res.json());
    },
    onSuccess: (appointment) => {
      queryClient.invalidateQueries({ queryKey: [api.state.get.path] });
      toast({ title: `Llamando a ${appointment.patientName}` });
    },
    onError: (err: Error) => {
      toast({ title: "Aviso", description: err.message, variant: "destructive" });
    }
  });
}
