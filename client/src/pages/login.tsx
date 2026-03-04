import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin, useUser } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Activity, Stethoscope } from "lucide-react";
import { useEffect } from "react";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const loginSchema = z.object({
  username: z.string().min(1, "El usuario es requerido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export default function Login() {
  const { data: user, isLoading } = useUser();
  const loginMutation = useLogin();
  const [, setLocation] = useLocation();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  useEffect(() => {
    if (user && !isLoading) {
      setLocation("/panel");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      {/* Decorative background elements */}
      <div className="absolute top-0 w-full h-96 bg-primary/5 rounded-b-[100%] pointer-events-none" />
      
      <Card className="w-full max-w-md shadow-2xl shadow-primary/10 border-white/50 bg-white/80 backdrop-blur-xl relative z-10">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2 shadow-inner">
            <Activity className="w-8 h-8" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold font-display text-foreground">
              Portal Médico
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Ingrese sus credenciales para acceder
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((d) => loginMutation.mutate(d))} className="space-y-6">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80 font-medium">Usuario</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="ej. dr.smith" 
                        {...field} 
                        className="h-12 bg-white/50 focus:bg-white transition-colors"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80 font-medium">Contraseña</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="••••••••" 
                        {...field} 
                        className="h-12 bg-white/50 focus:bg-white transition-colors"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Verificando..." : "Ingresar al Sistema"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
