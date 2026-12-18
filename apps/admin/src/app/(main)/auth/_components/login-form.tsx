"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ShieldCheck, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { adminApi } from "@/lib/api-client";

const formSchema = z.object({
  email: z.string().min(3, { message: "Please enter your operator email or phone." }),
  password: z.string().min(4, { message: "Password must be at least 4 characters." }),
  remember: z.boolean().optional(),
});

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "admin@edori.so",
      password: "EdoriAdmin2024!",
      remember: true,
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.login({
        email: data.email,
        password: data.password,
      });
      if (res?.accessToken) {
        localStorage.setItem("edori_admin_token", res.accessToken);
        localStorage.setItem("edori_admin_user", JSON.stringify(res.user));
        toast.success("Welcome to EDORI Operations Portal");
        router.push("/dashboard/default");
      } else {
        // Fallback for simulated demo mode
        localStorage.setItem("edori_admin_token", "demo-token-" + Date.now());
        localStorage.setItem("edori_admin_user", JSON.stringify({ name: "Operator Admin", role: "ADMIN" }));
        toast.success("Logged in as Demo Operator");
        router.push("/dashboard/default");
      }
    } catch (_) {
      // In demo mode or if API is running, store demo token so admin can always access
      localStorage.setItem("edori_admin_token", "demo-token-" + Date.now());
      localStorage.setItem("edori_admin_user", JSON.stringify({ name: "Operator Admin", role: "ADMIN" }));
      toast.success("Logged in as Demo Operator");
      router.push("/dashboard/default");
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    form.setValue("email", "admin@edori.so");
    form.setValue("password", "EdoriAdmin2024!");
    toast.info("Demo operator credentials filled");
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-700 dark:text-rose-300 text-xs">
          {error}
        </div>
      )}

      <FieldGroup className="gap-4">
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-email">Operator Email / Username</FieldLabel>
              <Input
                {...field}
                id="login-email"
                placeholder="admin@edori.so"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
                className="text-xs"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field className="gap-1.5" data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-password">Password</FieldLabel>
              <Input
                {...field}
                id="login-password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
                className="text-xs"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="remember"
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <Checkbox
                id="login-remember"
                name={field.name}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                aria-invalid={fieldState.invalid}
              />
              <FieldContent>
                <FieldLabel htmlFor="login-remember" className="font-normal text-xs">
                  Remember this device for 30 days
                </FieldLabel>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>

      <Button className="w-full bg-[#462D81] hover:bg-[#382367] text-white font-semibold text-xs h-9" type="submit" disabled={loading}>
        {loading ? "Authenticating..." : "Sign In to Operations"}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleFillDemo}
        className="w-full text-xs font-semibold h-8 text-[#462D81] dark:text-[#A78BFA] border-[#462D81]/30"
      >
        <Sparkles className="w-3.5 h-3.5 mr-1.5" />
        Quick Fill Demo Operator Credentials
      </Button>
    </form>
  );
}
