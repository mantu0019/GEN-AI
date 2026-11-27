import React from "react";

const Loading = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
    >
      {/* BACKGROUND IMAGE */}

      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/bg.jpg')" }}
      />

      {/* DARK OVERLAY */}

      <div className="absolute inset-0 bg-black/35" />

      {/* SPINNER */}

      <div className="relative z-10 h-12 w-12 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />

      <p className="relative z-10 mt-4 text-sm font-medium text-white drop-shadow">
        Loading...
      </p>
    </div>
  );
};

export default Loading;