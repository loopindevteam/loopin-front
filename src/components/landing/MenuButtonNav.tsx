import Button from "@/components/ui/buttons/Button";
import { ArrowRight } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { NavLink } from "@/utils/navbar.utils";
import { FaWhatsapp } from "react-icons/fa";

interface MenuButtonNavProps {
    isMenuOpen: boolean;
    navLinks: NavLink[];
    scrollToSection: (sectionId: string) => void;
    sendMessage: () => void;
    onGoToStep1: () => void;
    activeSectionId?: string;
}

const mobileBtnClass =
    "justify-center !w-auto min-w-[10.5rem] px-4 py-1.5 text-sm font-medium";

export default function MenuButtonNav({
    isMenuOpen,
    navLinks,
    scrollToSection,
    sendMessage,
    onGoToStep1,
    activeSectionId,
}: MenuButtonNavProps) {
    return (
        <AnimatePresence>
            {isMenuOpen && (
                <m.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="md:hidden overflow-hidden bg-[var(--white)] border-t border-[var(--violet-50)] absolute top-full left-0 w-full shadow-xl z-[100]"
                >
                    <div className="flex flex-col items-center justify-center p-6 space-y-4 w-full">
                        <div className="space-y-1 w-full flex flex-col items-center">
                            {navLinks.map((item, index) => {
                                const isActive = activeSectionId === item.sectionId;
                                return (
                                    <m.a
                                        key={item.sectionId}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        href={item.href}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            scrollToSection(item.sectionId);
                                        }}
                                        aria-current={isActive ? "true" : undefined}
                                        className={`block w-full text-center py-3 text-lg font-medium transition-colors cursor-pointer ${
                                            isActive
                                                ? "text-[var(--violet)]"
                                                : "text-[var(--gray-600)] hover:text-[var(--violet)]"
                                        }`}
                                    >
                                        {item.label}
                                    </m.a>
                                );
                            })}
                        </div>

                        <div className="pt-4 space-y-2 border-t border-[var(--gray-100)] w-full flex flex-col items-center">
                            <Button
                                variant="cta"
                                rounded="full"
                                size="sm"
                                onClick={onGoToStep1}
                                className={`${mobileBtnClass} hover:!scale-100`}
                            >
                                Registrar mi comercio
                            </Button>

                            <Button
                                variant="light"
                                rounded="full"
                                size="sm"
                                onClick={sendMessage}
                                icon={FaWhatsapp}
                                className={`${mobileBtnClass} !bg-[var(--lp-brand-100)] !text-[var(--lp-brand-950)] !border-transparent hover:!bg-[var(--lp-brand-200)]`}
                            >
                                Contactanos
                            </Button>

                            <Link href="/login">
                                <Button
                                    variant="ghost"
                                    rounded="full"
                                    size="sm"
                                    icon={ArrowRight}
                                    iconPosition="right"
                                    className={`${mobileBtnClass} !text-[var(--violet)]`}
                                >
                                    Iniciar sesión
                                </Button>
                            </Link>
                        </div>
                    </div>
                </m.div>
            )}
        </AnimatePresence>
    );
}
