import React from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, LogOut, Mail, User } from "lucide-react";
import { useAuth } from "../hook/useAuth";

const Background = () => (
  <>
    {/* BACKGROUND IMAGE */}
    <div
      className="fixed inset-0 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/profile.jpg')" }}
    />

    {/* DARK OVERLAY */}
    <div className="fixed inset-0 bg-black/35 pointer-events-none" />
  </>
);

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
      <main className="relative min-h-screen flex items-center justify-center text-white">
        <Background />
        <p className="relative z-10 text-sm font-medium tracking-wide drop-shadow">
          Loading...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="relative min-h-screen flex items-center justify-center px-4">
        <Background />
        <div className="relative z-10 rounded-xl border border-red-500/60 backdrop-blur-md px-5 py-3">
          <p className="text-[15px] text-red-400 text-center">
            Something went wrong
          </p>
        </div>
      </main>
    );
  }

  const user = authData?.userDetail || authData?.user;

  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-10">
      <Background />

      {/* BRAND */}

      <div className="absolute top-6 left-6 sm:left-10 flex items-center gap-2 z-20">
        <div className="w-9 h-9 rounded-lg bg-white/20 border border-white/40 backdrop-blur-md flex items-center justify-center shadow-md">
          <span className="text-white text-lg font-bold">J</span>
        </div>

        <span className="text-white font-bold text-lg tracking-tight drop-shadow">
          JobPilot AI
        </span>
      </div>

      {/* PROFILE CARD */}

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
            {/* BACK */}

            <button
              onClick={() => navigate(-1)}
              className="group mb-6 flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-3.5 py-2 text-[13px] font-medium text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/20 active:scale-95"
            >
              <ArrowLeft
                size={16}
                className="transition-transform duration-300 group-hover:-translate-x-1"
              />
              Back
            </button>

            {/* AVATAR */}

            <div className="flex justify-center mb-5">
              <div className="w-24 h-24 rounded-full bg-white/10 border border-white/50 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.25)] flex items-center justify-center text-[38px] font-bold text-white">
                {user?.username?.charAt(0)?.toUpperCase()}
              </div>
            </div>

            {/* NAME + EMAIL */}

            <div className="text-center mb-7">
              <h1 className="text-[30px] font-bold tracking-tight text-white drop-shadow-sm">
                {user?.username}
              </h1>

              <p className="mt-2 text-[13px] leading-5 text-white/85 break-all">
                {user?.email}
              </p>
            </div>

            {/* DETAILS */}

            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/10 backdrop-blur-sm px-4 py-3">
                <User size={17} className="text-white/90 shrink-0" />

                <div className="min-w-0">
                  <p className="text-[11px] text-white/70 mb-0.5">Full Name</p>
                  <p className="text-[14px] font-medium text-white">
                    {user?.username}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/10 backdrop-blur-sm px-4 py-3">
                <Mail size={17} className="text-white/90 shrink-0" />

                <div className="min-w-0">
                  <p className="text-[11px] text-white/70 mb-0.5">Email</p>
                  <p className="text-[14px] text-white break-all">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* LOGOUT */}

            <button
              onClick={handleLogout}
              className="w-full h-[50px] mt-6 flex items-center justify-center gap-2 rounded-2xl text-white text-[15px] font-semibold border border-white/30 shadow-[0_6px_18px_rgba(0,0,0,0.25)] transition-all duration-300 hover:brightness-110 active:scale-[0.99]"
              style={{ background: "#06110C" }}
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