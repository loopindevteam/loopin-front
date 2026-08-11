const Animated = () => {
    return (
        <div className="fixed inset-0 z-0">
            <div
                className="absolute inset-0 opacity-[0.12]"
                style={{ background: "var(--lp-gradient-brand)" }}
            />
            <div className="absolute inset-0 bg-[var(--background)]/90" />
            <div className="absolute top-0 left-0 w-full h-full">
                <div
                    className="absolute top-20 left-10 w-72 h-72 rounded-full mix-blend-multiply filter blur-xl opacity-25 animate-blob"
                    style={{ backgroundColor: "var(--lp-brand-200)" }}
                />
                <div
                    className="absolute top-20 right-10 w-72 h-72 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"
                    style={{ backgroundColor: "var(--lp-coral-200)" }}
                />
                <div
                    className="absolute -bottom-8 left-20 w-72 h-72 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"
                    style={{ backgroundColor: "var(--lp-brand-100)" }}
                />
            </div>
        </div>
    );
};

export default Animated;
