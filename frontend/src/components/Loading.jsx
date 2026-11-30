 import React from "react";
import { Sparkles } from "lucide-react";

const Loading = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F7F7F5]"
    >
      {/* LOADING ANIMATION */}

      <div className="relative flex h-20 w-20 items-center justify-center">

        {/* OUTER PULSE */}

        <div className="absolute inset-0 animate-ping rounded-full border border-[#477A5B]/20" />

        {/* SPINNER */}

        <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#E7E7E3] border-t-[#477A5B]" />

        {/* CENTER ICON */}

        <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-full bg-[#EAF2EC] text-[#477A5B]">
          <Sparkles size={21} />
        </div>
      </div>

      {/* LOADING TEXT */}

      <div className="mt-7 text-center">
        <h2 className="text-sm font-semibold tracking-wide text-[#202020]">
          JobPilot AI
        </h2>

        <p className="mt-2 text-xs font-medium text-[#787878]">
          Preparing your experience
          <span className="inline-flex w-5">
            <span className="animate-pulse">...</span>
          </span>
        </p>
      </div>

      {/* BOTTOM INDICATOR */}

      <div className="mt-5 h-1 w-24 overflow-hidden rounded-full bg-[#E7E7E3]">
        <div className="h-full w-1/2 animate-[loading_1.5s_ease-in-out_infinite] rounded-full bg-[#477A5B]" />
      </div>

      <style>{`
        @keyframes loading {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }
      `}</style>
    </div>
  );
};

export default Loading;