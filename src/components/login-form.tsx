"use client";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams?.get("error") === "CredentialsSignin") {
      setError("Adresse mail ou mot de passe incorrect");
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: true,
      callbackUrl: "/dashboard",
    });
    if (res && typeof res === "object" && "error" in res) {
      setError("Adresse mail ou mot de passe incorrect");
      setLoading(false);
    }
  }

  return (
    <form
      className={cn("flex flex-col items-start gap-6", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <div className="flex flex-col items-start gap-1 text-left w-full">
        <h1 className="text-2xl font-bold">Connexion à votre compte</h1>
        <p className="text-muted-foreground text-sm text-balance">
          Connectez-vous pour accéder à votre espace
        </p>
      </div>
      <div className="grid gap-4 w-full">
        <div className="grid gap-1">
          <Label htmlFor="email">Adresse mail</Label>
          <Input
            id="email"
            type="email"
            placeholder="Votre adresse mail"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setEmail(e.target.value)
            }
            required
          />
        </div>
        <div className="grid gap-1">
          <div className="flex items-center">
            <Label htmlFor="password">Mot de passe</Label>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Mot de passe oublié ?
            </a>
          </div>
          <Input
            id="password"
            type="password"
            placeholder="Votre mot de passe"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setPassword(e.target.value)
            }
            required
          />
        </div>
        {error && (
          <div className="text-red-500 text-sm text-center w-full">{error}</div>
        )}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Connexion..." : "Se connecter"}
        </Button>
      </div>
      <div className="text-center text-sm w-full">
        Pas encore de compte ?{" "}
        <a href="/register" className="underline underline-offset-4">
          S&apos;inscrire
        </a>
      </div>
    </form>
  );
}
