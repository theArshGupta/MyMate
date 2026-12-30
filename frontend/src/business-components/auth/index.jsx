import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { api } from "../../app-store/api";
import { useAccount, useAction } from "../../hooks";
import { Field, Button } from "../../shared-components";
export default function Auth() {
  const [create, set] = useState(false);
  const { run, busy } = useAction(),
    { user } = useAccount();
  const dispatch = useDispatch(),
    nav = useNavigate(),
    loc = useLocation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(
      z.object({
        email: z.string().email(),
        password: z.string().min(8).max(72),
        ...(create ? { name: z.string().trim().min(2).max(90) } : {}),
      }),
    ),
  });
  const next = loc.state?.from || "/";
  if (user) return <Navigate to={next} replace />;
  return (
    <form
      className="panel stack"
      style={{ maxWidth: 445, margin: "5vh auto" }}
      onSubmit={handleSubmit(async (fields) => {
        const value = await run(
          create ? "auth/register" : "auth/login",
          fields,
        );
        if (value) {
          dispatch(api.util.resetApiState());
          nav(next, { replace: true });
        }
      })}
    >
      <h1>{create ? "Create your account" : "Welcome back"}</h1>
      <p>Book sessions and share your expertise with one account.</p>
      {create && (
        <Field label="Full name" error={errors.name} {...register("name")} />
      )}
      <Field
        type="email"
        label="Email"
        autoComplete="email"
        error={errors.email}
        {...register("email")}
      />
      <Field
        type="password"
        label="Password"
        autoComplete={create ? "new-password" : "current-password"}
        error={errors.password}
        {...register("password")}
      />
      <Button type="submit" disabled={busy}>
        {create ? "Create account" : "Sign in"}
      </Button>
      <button type="button" className="link" onClick={() => set(!create)}>
        {create
          ? "Already registered? Sign in"
          : "New to MyMate? Create an account"}
      </button>
    </form>
  );
}
