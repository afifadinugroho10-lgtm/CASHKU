export default function CashkuLogo({ animated = true, size = 56, className = '' }) {
    return (
        <div className={`inline-flex items-center gap-3 select-none ${className}`}>
            <svg
                width={size}
                height={size}
                viewBox="0 0 96 96"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="overflow-visible"
                aria-label="Logo CASHKU"
            >
                <defs>
                    <linearGradient id="cashkuTeal" x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#0F9D8A" />
                        <stop offset="100%" stopColor="#087F70" />
                    </linearGradient>
                    <linearGradient id="cashkuMint" x1="20" y1="14" x2="78" y2="44" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#69D8C4" />
                        <stop offset="100%" stopColor="#25B89E" />
                    </linearGradient>
                </defs>

                <style>{`
                    @keyframes cashkuBills {
                        0%, 100% { transform: translateY(0px) rotate(0deg); }
                        50% { transform: translateY(-5px) rotate(-1.5deg); }
                    }
                    @keyframes cashkuFloat {
                        0%, 100% { transform: translateY(0px); }
                        50% { transform: translateY(-2.5px); }
                    }
                    .cashku-bills-anim {
                        transform-box: fill-box;
                        transform-origin: center bottom;
                        animation: cashkuBills 2.8s ease-in-out infinite;
                    }
                    .cashku-wallet-anim {
                        transform-box: fill-box;
                        transform-origin: center;
                        animation: cashkuFloat 3.6s ease-in-out infinite;
                    }
                `}</style>

                {/* Uang kertas menyembul (animasi) */}
                <g className={animated ? 'cashku-bills-anim' : ''}>
                    <rect
                        x="28"
                        y="18"
                        width="44"
                        height="26"
                        rx="6"
                        transform="rotate(-9 28 18)"
                        fill="#9CEAD9"
                        stroke="#064E46"
                        strokeWidth="3.2"
                    />
                    <rect
                        x="33"
                        y="22"
                        width="42"
                        height="26"
                        rx="6"
                        transform="rotate(4 33 22)"
                        fill="#56D2BC"
                        stroke="#064E46"
                        strokeWidth="3.2"
                    />
                    <circle cx="57" cy="36" r="4" fill="#087F70" />
                </g>

                {/* Badan dompet + jahitan + kancing */}
                <g className={animated ? 'cashku-wallet-anim' : ''}>
                    <rect
                        x="14"
                        y="34"
                        width="68"
                        height="46"
                        rx="12"
                        fill="url(#cashkuTeal)"
                        stroke="#064E46"
                        strokeWidth="3.5"
                    />
                    <rect
                        x="20"
                        y="40"
                        width="56"
                        height="34"
                        rx="8"
                        fill="none"
                        stroke="#DDF5F0"
                        strokeOpacity="0.65"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                    />
                    <path
                        d="M60 48H82C85.3137 48 88 50.6863 88 54V64C88 67.3137 85.3137 70 82 70H60C57.7909 70 56 68.2091 56 66V52C56 49.7909 57.7909 48 60 48Z"
                        fill="url(#cashkuMint)"
                        stroke="#064E46"
                        strokeWidth="3.2"
                    />
                    <circle
                        cx="71"
                        cy="59"
                        r="4.5"
                        fill="#F4FBF9"
                        stroke="#064E46"
                        strokeWidth="2.8"
                    />
                </g>
            </svg>

            <div className="leading-none">
                <span className="block text-xl font-extrabold tracking-tight text-[var(--app-text)]">
                    CASH<span className="text-[#0F9D8A]">KU</span>
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-[var(--app-muted)]">
                    Smart Finance
                </span>
            </div>
        </div>
    );
}