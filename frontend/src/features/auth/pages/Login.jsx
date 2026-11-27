 
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { useAuth } from "../hook/useAuth";
import Loading from "../../../components/Loading";

const Login = () => {
  const { loginByUser, isLoading, error } = useAuth();

  const [submitError, setSubmitError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    setSubmitError("");

    try {
      await loginByUser(data).unwrap();
      navigate("/dashboard/home");
    } catch (error) {
      console.log("Login error:", error);

      setSubmitError(
        error?.message || "Invalid email or password"
      );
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

          <span className="text-white text-lg font-bold">
            J
          </span>

        </div>

        <span className="text-white font-bold text-lg tracking-tight drop-shadow">
          JobPilot AI
        </span>

      </div>

      {/* LOGIN CARD */}

      <div className="relative z-10 w-full max-w-[390px]">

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

            <div className="text-center mb-8">

              <h1 className="text-[34px] font-bold tracking-tight text-white drop-shadow-sm">
                Login
              </h1>

              <p className="mt-2 text-[13px] leading-5 text-white/85">
                Welcome back please login to your account.
              </p>

            </div>

            {/* ERROR */}

            {(submitError || error) && (

              <div className="mb-4 rounded-xl border border-red-500/60  backdrop-blur-md px-2 py-2">

                <p className="text-[15px] text-red-400 text-center">
                  {submitError || error}
                </p>

              </div>

            )}

            {/* FORM */}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4"
            >

              {/* EMAIL */}

              <div>

                <div
                  className={`h-[50px] flex items-center gap-3 px-4 rounded-2xl bg-white/10 border backdrop-blur-sm transition-all ${
                    errors.email
                      ? "border-red-300"
                      : "border-white/50 focus-within:border-white focus-within:bg-white/20"
                  }`}
                >

                  <Mail
                    size={17}
                    className="text-white/90 shrink-0"
                  />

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
                  className={`h-[50px] flex items-center gap-3 px-4 rounded-2xl bg-white/10 border backdrop-blur-sm transition-all ${
                    errors.password
                      ? "border-red-300"
                      : "border-white/50 focus-within:border-white focus-within:bg-white/20"
                  }`}
                >

                  <Lock
                    size={17}
                    className="text-white/90 shrink-0"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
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
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-white/80 hover:text-white transition"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >

                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}

                  </button>

                </div>

                {errors.password && (

                  <p className="mt-1.5 ml-1 text-[14px] text-red-400">
                    {errors.password.message}
                  </p>

                )}

              </div>

              {/* REMEMBER ME */}

              <div className="flex items-center justify-between pt-1">

                <label className="flex items-center gap-2.5 cursor-pointer">

                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-4 h-4 rounded accent-white"
                  />

                  <span className="text-[13px] text-white">
                    Remember me
                  </span>

                </label>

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

                {isSubmitting ? "Signing in..." : "Login"}

              </button>

            </form>

            {/* REGISTER */}

            <div className="mt-6 text-center">

              <p className="text-[13px] text-white">

                Don't have an account?{" "}

                <Link
                  to="/register"
                  className="font-bold text-white hover:text-white/70 transition-colors"
                >
                  Signup
                </Link>

              </p>

            </div>

          </div>

        </div>

      </div>

    </main>
  );
};

export default Login;
 