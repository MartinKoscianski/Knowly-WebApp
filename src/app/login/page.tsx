"use client";
import Loginimage from "@/../public/login.png";
import Image from "next/image";
import { Suspense } from "react";

import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  const searchParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : undefined;
  const error = searchParams?.get("error");
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-4 md:p-10 py-20">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            {error && (
              <div className="text-red-500 text-sm text-center mb-4">
                {error === "CredentialsSignin"
                  ? "Adresse mail ou mot de passe incorrect."
                  : "Erreur de connexion. Veuillez réessayer."}
              </div>
            )}
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block m-4 rounded-xl">
        <Image
          src={Loginimage}
          alt="Image"
          fill
          className="rounded-xl absolute inset-0 h-full w-full object-cover object-right dark:brightness-[0.2] dark:grayscale"
          priority
        />
      </div>
    </div>
  );
}
