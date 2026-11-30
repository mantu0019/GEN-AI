 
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
      setSubmitError(
        error?.message || "Invalid email or password"
      );
    }
  };

  if (isLoading) return <Loading />;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F7F5] px-4 py-10">

      {/* BRAND */}

      <div className="absolute left-6 top-6 z-20 flex items-center gap-2 sm:left-10">

        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E7E3] bg-white">
          <span className="text-lg font-bold text-[#477A5B]">
            J
          </span>
        </div>

        <span className="text-lg font-bold tracking-tight text-[#202020]">
          JobPilot AI
        </span>

      </div>

      {/* LOGIN CARD */}

      <div className="relative z-10 w-full max-w-[390px]">

        <div className="relative overflow-hidden rounded-[28px] border border-[#E7E7E3] bg-white p-7 shadow-[0_8px_35px_rgba(0,0,0,0.04)] sm:p-8">

          <div className="relative z-10">

            {/* HEADING */}

            <div className="mb-8 text-center">

              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#E0E9E1] bg-[#EAF2EC]">
                <Lock size={21} className="text-[#477A5B]" />
              </div>

              <h1 className="text-[34px] font-bold tracking-tight text-[#202020]">
                Login
              </h1>

              <p className="mt-2 text-[13px] leading-5 text-[#787878]">
                Welcome back! Please login to your account.
              </p>

            </div>

            {/* ERROR */}

            {(submitError || error) && (

              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2">

                <p className="text-center text-[14px] text-red-600">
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
                  className={`flex h-[50px] items-center gap-3 rounded-xl border bg-[#FAFAF9] px-4 transition-all ${
                    errors.email
                      ? "border-red-400"
                      : "border-[#E7E7E3] focus-within:border-[#477A5B] focus-within:bg-white"
                  }`}
                >

                  <Mail
                    size={17}
                    className="shrink-0 text-[#929292]"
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
                    className="w-full bg-transparent text-[14px] text-[#202020] outline-none placeholder:text-[#A1A1AA]"
                  />

                </div>

                {errors.email && (

                  <p className="ml-1 mt-1.5 text-[13px] text-red-500">
                    {errors.email.message}
                  </p>

                )}

              </div>

              {/* PASSWORD */}

              <div>

                <div
                  className={`flex h-[50px] items-center gap-3 rounded-xl border bg-[#FAFAF9] px-4 transition-all ${
                    errors.password
                      ? "border-red-400"
                      : "border-[#E7E7E3] focus-within:border-[#477A5B] focus-within:bg-white"
                  }`}
                >

                  <Lock
                    size={17}
                    className="shrink-0 text-[#929292]"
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
                    className="w-full bg-transparent text-[14px] text-[#202020] outline-none placeholder:text-[#A1A1AA]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-[#929292] transition hover:text-[#477A5B]"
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

                  <p className="ml-1 mt-1.5 text-[13px] text-red-500">
                    {errors.password.message}
                  </p>

                )}

              </div>

              {/* REMEMBER ME */}

              <div className="flex items-center justify-between pt-1">

                <label className="flex cursor-pointer items-center gap-2.5">

                  <input
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 rounded accent-[#477A5B]"
                  />

                  <span className="text-[13px] text-[#626B63]">
                    Remember me
                  </span>

                </label>

              </div>

              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 h-[50px] w-full rounded-xl border border-[#477A5B] bg-[#477A5B] text-[15px] font-semibold text-white transition-all duration-300 hover:bg-[#386448] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >

                {isSubmitting ? "Signing in..." : "Login"}

              </button>

            </form>

            {/* REGISTER */}

            <div className="mt-6 text-center">

              <p className="text-[13px] text-[#787878]">

                Don't have an account?{" "}

                <Link
                  to="/register"
                  className="font-bold text-[#477A5B] transition-colors hover:text-[#386448]"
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
 