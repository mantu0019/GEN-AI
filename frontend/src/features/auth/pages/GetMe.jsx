 
import React from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, LogOut, Mail, User } from "lucide-react";
import { useAuth } from "../hook/useAuth";

const GetMe = () => {
  const { authData, isLoading, error, logOutByUser } = useAuth();

  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logOutByUser();
      navigate("/");
    } catch (error) {
      console.log("Logout failed:", error);
    }
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F5] text-[#202020]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#E0E9E1] border-t-[#477A5B]" />

          <p className="text-sm font-medium tracking-wide text-[#787878]">
            Loading...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F5] px-4">
        <div className="rounded-xl border border-red-200 bg-white px-5 py-4 shadow-sm">
          <p className="text-center text-[15px] text-red-600">
            Something went wrong
          </p>
        </div>
      </main>
    );
  }

  const user = authData?.userDetail || authData?.user;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F7F5] px-4 py-10">

      {/* BRAND */}

      <div className="absolute left-6 top-6 z-20 flex items-center gap-2 sm:left-10">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E7E3] bg-white">
          <span className="text-lg font-bold text-[#477A5B]">J</span>
        </div>

        <span className="text-lg font-bold tracking-tight text-[#202020]">
          JobPilot AI
        </span>
      </div>

      {/* PROFILE CARD */}

      <div className="relative z-10 mt-10 w-full max-w-[390px] sm:mt-0">

        <div className="relative overflow-hidden rounded-[28px] border border-[#E7E7E3] bg-white p-7 shadow-[0_8px_35px_rgba(0,0,0,0.04)] sm:p-8">

          <div className="relative z-10">

            {/* BACK */}

            <button
              onClick={() => navigate(-1)}
              className="group mb-6 flex items-center gap-2 rounded-xl border border-[#E7E7E3] bg-[#FAFAF9] px-3.5 py-2 text-[13px] font-medium text-[#626B63] transition-all duration-300 hover:border-[#C8D7CB] hover:bg-[#F0F5F0] hover:text-[#386448] active:scale-95"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />

              Back
            </button>

            {/* AVATAR */}

            <div className="mb-5 flex justify-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#E0E9E1] bg-[#EAF2EC] text-[38px] font-bold text-[#477A5B]">
                {user?.username?.charAt(0)?.toUpperCase()}
              </div>
            </div>

            {/* NAME + EMAIL */}

            <div className="mb-7 text-center">

              <h1 className="text-[30px] font-bold tracking-tight text-[#202020]">
                {user?.username}
              </h1>

              <p className="mt-2 break-all text-[13px] leading-5 text-[#787878]">
                {user?.email}
              </p>

            </div>

            {/* DETAILS */}

            <div className="space-y-3">

              {/* FULL NAME */}

              <div className="flex items-center gap-3 rounded-2xl border border-[#E7E7E3] bg-[#FAFAF9] px-4 py-3">

                <User
                  size={17}
                  className="shrink-0 text-[#477A5B]"
                />

                <div className="min-w-0">

                  <p className="mb-0.5 text-[11px] text-[#929292]">
                    Full Name
                  </p>

                  <p className="text-[14px] font-medium text-[#202020]">
                    {user?.username}
                  </p>

                </div>

              </div>

              {/* EMAIL */}

              <div className="flex items-center gap-3 rounded-2xl border border-[#E7E7E3] bg-[#FAFAF9] px-4 py-3">

                <Mail
                  size={17}
                  className="shrink-0 text-[#477A5B]"
                />

                <div className="min-w-0">

                  <p className="mb-0.5 text-[11px] text-[#929292]">
                    Email
                  </p>

                  <p className="break-all text-[14px] text-[#202020]">
                    {user?.email}
                  </p>

                </div>

              </div>

            </div>

            {/* LOGOUT */}

            <button
              onClick={handleLogout}
              className="mt-6 flex h-[50px] w-full items-center justify-center gap-2 rounded-xl border border-[#477A5B] bg-[#477A5B] text-[15px] font-semibold text-white transition-all duration-300 hover:bg-[#386448] active:scale-[0.99]"
            >
              <LogOut size={17} />
              Logout
            </button>

          </div>

        </div>

      </div>

    </main>
  );
};

export default GetMe;
 