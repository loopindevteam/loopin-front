"use client";

const HeroBackground = () => {
  return (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[var(--violet-50)] rounded-full blur-[100px] opacity-40" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--rose-50)] rounded-full blur-[100px] opacity-30" />
    </div>
  );
};

export default HeroBackground;

