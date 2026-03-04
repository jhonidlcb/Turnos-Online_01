import { useUser, useLogout } from "@/hooks/use-auth";
import { useDoctors } from "@/hooks/use-doctors";
import { useCreateAppointment, useCallNextAppointment } from "@/hooks/use-appointments";
import { useWaitingRoomState } from "@/hooks/use-waiting-room";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@shared/routes";
import { 
  LogOut, 
  UserPlus, 
  Users, 
  BellRing, 
  Stethoscope,
  ClipboardList
} from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const createFormSchema = api.appointments.create.input.extend({
  doctorId: z.coerce.number().min(1, "Debe seleccionar un profesional"),
});

export default function Panel() {
  const { data: user, isLoading: userLoading } = useUser();
  const [, setLocation] = useLocation();
  const logout = useLogout();
  
  const { data: doctors } = useDoctors();
  const { data: state } = useWaitingRoomState();
  const createMutation = useCreateAppointment();
  const callNextMutation = useCallNextAppointment();

  const form = useForm<z.infer<typeof createFormSchema>>({
    resolver: zodResolver(createFormSchema),
    defaultValues: {
      patientName: "",
      cedula: "",
      reason: "",
      doctorId: 0,
    },
  });

  if (userLoading) return null;
  if (!user) {
    setLocation("/login");
    return null;
  }

  const onSubmit = (data: z.infer<typeof createFormSchema>) => {
    createMutation.mutate(data, {
      onSuccess: () => form.reset()
    });
  };

  const pendingCount = state?.myPending?.length || 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-primary text-primary-foreground shadow-md relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2 rounded-lg">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight">Portal Médico</h1>
              <p className="text-xs text-primary-foreground/70 leading-tight">Consultorio {user.room}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="font-semibold text-sm">Dr. {user.name}</p>
              <p className="text-xs text-primary-foreground/70">Sesión Activa</p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-primary-foreground hover:bg-white/10"
              onClick={() => logout.mutate()}
              title="Cerrar Sesión"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Form */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-none shadow-soft overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-accent to-primary w-full" />
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl font-display text-primary">
                <UserPlus className="w-5 h-5" />
                Ingresar Paciente
              </CardTitle>
              <CardDescription>
                Registre un nuevo turno en el sistema.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="patientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre Completo</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej. Juan Pérez" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="cedula"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Documento / Cédula</FormLabel>
                        <FormControl>
                          <Input placeholder="Número de documento" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="doctorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Profesional Asignado</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          value={field.value ? field.value.toString() : ""}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccione un médico" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {doctors?.map((doc) => (
                              <SelectItem key={doc.id} value={doc.id.toString()}>
                                Dr. {doc.name} - Cons. {doc.room}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="reason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Motivo de Consulta</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Breve descripción del motivo..." 
                            className="resize-none h-20"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full mt-4" 
                    disabled={createMutation.isPending}
                  >
                    Registrar Turno
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Queue & Actions */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Call Next Action Card */}
          <Card className="border-none shadow-soft bg-white relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
            <CardContent className="p-8 flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
              <div>
                <h3 className="text-2xl font-bold font-display text-slate-800 mb-1">Sala de Espera</h3>
                <p className="text-slate-500 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span className="font-semibold text-primary">{pendingCount}</span> pacientes asignados a usted.
                </p>
              </div>
              <Button
                size="lg"
                className="w-full sm:w-auto h-16 px-8 text-lg font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-transform"
                onClick={() => callNextMutation.mutate()}
                disabled={pendingCount === 0 || callNextMutation.isPending}
              >
                <BellRing className="w-6 h-6 mr-2 animate-bounce" style={{ animationDuration: '2s' }} />
                Llamar Siguiente
              </Button>
            </CardContent>
          </Card>

          {/* Pending List */}
          <Card className="border-none shadow-soft flex-1">
            <CardHeader className="pb-2 border-b border-slate-100">
              <CardTitle className="text-lg font-display flex items-center gap-2 text-slate-700">
                <ClipboardList className="w-5 h-5 text-primary" />
                Su Fila de Pacientes
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {pendingCount === 0 ? (
                <div className="p-12 text-center text-slate-400 flex flex-col items-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <Stethoscope className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-lg">No hay pacientes en espera.</p>
                  <p className="text-sm">Puede tomar un descanso.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {state?.myPending?.map((apt, idx) => (
                    <div key={apt.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold font-display">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{apt.patientName}</p>
                          <p className="text-sm text-slate-500">Motivo: {apt.reason}</p>
                        </div>
                      </div>
                      <div className="text-xs font-medium px-3 py-1 bg-slate-100 text-slate-600 rounded-full">
                        En espera
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </main>
    </div>
  );
}
