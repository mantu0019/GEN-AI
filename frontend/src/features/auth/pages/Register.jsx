import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Mail, Lock, User } from "lucide-react";
import { useAuth } from "../hook/useAuth";
import Loading from "../../../components/Loading";

const Register = () => {
  const { isLoading, registerByUser, error } = useAuth();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      await registerByUser(data).unwrap();
      navigate("/dashboard/home");
    } catch (error) {
      console.log("something went wrong from register data fetching", error);
    }
  };

  if (isLoading) return <Loading />;

  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-10">
      {/* BACKGROUND IMAGE */}

      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/bg.jpg')",
        }}
      />

      {/* DARK OVERLAY */}

      <div className="fixed inset-0 bg-black/35 pointer-events-none" />

      {/* BRAND */}

      <div className="absolute top-6 left-6 sm:left-10 flex items-center gap-2 z-20">
        <div className="w-9 h-9 rounded-lg bg-white/20 border border-white/40 backdrop-blur-md flex items-center justify-center shadow-md">
          <span className="text-white text-lg font-bold">J</span>
        </div>

        <span className="text-white font-bold text-lg tracking-tight drop-shadow">
          JobPilot AI
        </span>
      </div>

      {/* REGISTER CARD */}

      <div className="relative z-10 w-full max-w-[390px] mt-10 sm:mt-0">
        <div
          className="relative overflow-hidden rounded-[32px] border border-white/40 p-7 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
          style={{
            background: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(2px) saturate(140%)",
            WebkitBackdropFilter: "blur(22px) saturate(140%)",
          }}
        >
          {/* TOP LIGHT */}

          <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />

          <div className="relative z-10">
            {/* HEADING */}

            <div className="text-center mb-7">
              <h1 className="text-[34px] font-bold tracking-tight text-white drop-shadow-sm">
                Create account
              </h1>

              <p className="mt-2 text-[13px] leading-5 text-white/85">
                Create your account and start preparing smarter.
              </p>
            </div>

            {/* ERROR */}

            {error && (
              <div className="mb-4 rounded-xl border border-red-500/60 backdrop-blur-md px-2 py-2">
                <p className="text-[15px] text-red-400 text-center capitalize">
                  {error}
                </p>
              </div>
            )}

            {/* FORM */}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
              {/* USERNAME */}

              <div>
                <div
                  className={`h-[48px] flex items-center gap-3 px-4 rounded-2xl bg-white/10 border backdrop-blur-sm transition-all ${
                    errors.username
                      ? "border-red-300"
                      : "border-white/50 focus-within:border-white focus-within:bg-white/20"
                  }`}
                >
                  <User size={17} className="text-white/90 shrink-0" />

                  <input
                    type="text"
                    placeholder="Username"
                    {...register("username", {
                      required: "Username is required",
                      minLength: {
                        value: 3,
                        message: "Username must be at least 3 characters",
                      },
                    })}
                    className="w-full bg-transparent outline-none text-[14px] text-white placeholder:text-white/75"
                  />
                </div>

                {errors.username && (
                  <p className="mt-1.5 ml-1 text-[14px] text-red-400">
                    {errors.username.message}
                  </p>
                )}
              </div>

              {/* EMAIL */}

              <div>
                <div
                  className={`h-[48px] flex items-center gap-3 px-4 rounded-2xl bg-white/10 border backdrop-blur-sm transition-all ${
                    errors.email
                      ? "border-red-300"
                      : "border-white/50 focus-within:border-white focus-within:bg-white/20"
                  }`}
                >
                  <Mail size={17} className="text-white/90 shrink-0" />

                  <input
                    type="email"
                    placeholder="Email address"
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: "Enter a valid email address",
                      },
                    })}
                    className="w-full bg-transparent outline-none text-[14px] text-white placeholder:text-white/75"
                  />
                </div>

                {errors.email && (
                  <p className="mt-1.5 ml-1 text-[14px] text-red-400">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* PASSWORD */}

              <div>
                <div
                  className={`h-[48px] flex items-center gap-3 px-4 rounded-2xl bg-white/10 border backdrop-blur-sm transition-all ${
                    errors.password
                      ? "border-red-300"
                      : "border-white/50 focus-within:border-white focus-within:bg-white/20"
                  }`}
                >
                  <Lock size={17} className="text-white/90 shrink-0" />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
                    })}
                    className="w-full bg-transparent outline-none text-[14px] text-white placeholder:text-white/75"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-white/80 hover:text-white transition"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-1.5 ml-1 text-[14px] text-red-400">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* CONFIRM PASSWORD */}

              <div>
                <div
                  className={`h-[48px] flex items-center gap-3 px-4 rounded-2xl bg-white/10 border backdrop-blur-sm transition-all ${
                    errors.confirmPassword
                      ? "border-red-300"
                      : "border-white/50 focus-within:border-white focus-within:bg-white/20"
                  }`}
                >
                  <Lock size={17} className="text-white/90 shrink-0" />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                      validate: (value) =>
                        value === password || "Passwords do not match",
                    })}
                    className="w-full bg-transparent outline-none text-[14px] text-white placeholder:text-white/75"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-white/80 hover:text-white transition"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="mt-1.5 ml-1 text-[14px] text-red-400">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* TERMS */}

              <div className="pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded accent-white"
                    {...register("terms", {
                      required: "You must accept the terms",
                    })}
                  />

                  <span className="text-[13px] text-white">
                    I agree to{" "}
                    <Link
                      to={"/term-condition"}
                      className="font-bold text-white hover:text-white/70 transition-colors"
                    >
                      Terms & Conditions
                    </Link>
                  </span>
                </label>

                {errors.terms && (
                  <p className="mt-1.5 ml-1 text-[14px] text-red-400">
                    {errors.terms.message}
                  </p>
                )}
              </div>

              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-[50px] mt-2 rounded-2xl text-white text-[15px] font-semibold border border-white/30 shadow-[0_6px_18px_rgba(0,0,0,0.25)] transition-all duration-300 hover:brightness-110 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: "#06110C",
                }}
              >
                {isSubmitting ? "Account Creating..." : "Create Account"}
              </button>
            </form>

            {/* LOGIN */}

            <div className="mt-6 text-center">
              <p className="text-[13px] text-white">
                Already have an account?{" "}
                <Link
                  to="/"
                  className="font-bold text-white hover:text-white/70 transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Register;