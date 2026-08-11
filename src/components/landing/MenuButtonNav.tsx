import Button from "@/components/ui/buttons/Button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { NavLink } from "@/utils/navbar.utils";
import { FaWhatsapp } from "react-icons/fa";


interface MenuButtonNavProps {
    isMenuOpen: boolean;
    navLinks: NavLink[];
    scrollToSection: (sectionId: string) => void;
    sendMessage: () => void;
}

export default function MenuButtonNav({ isMenuOpen, navLinks, scrollToSection, sendMessage }: MenuButtonNavProps) {
    return (
        <AnimatePresence>
            {isMenuOpen && (
                <m.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="md:hidden overflow-hidden bg-[var(--white)]/95 backdrop-blur-xl border-t border-[var(--violet-50)] absolute top-full left-0 w-full shadow-xl z-50"
                >
                    <div className="flex flex-col items-center justify-center p-6 space-y-4 w-full">
                        <div className="space-y-4 w-full flex flex-col items-center">
                            {navLinks.map((item, index) => (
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
                                    className="block w-full text-center py-3 text-lg font-medium text-[var(--gray-600)] hover:text-[var(--violet)] transition-colors cursor-pointer"
                                >
                                    {item.label}
                                </m.a>
                            ))}
                        </div>

                        <div className="pt-4 space-y-3 border-t border-[var(--gray-100)] w-full flex flex-col items-center">
                            <Button
                                variant="light"
                                rounded="full"
                                fullWidth
                                onClick={sendMessage}
                                icon={FaWhatsapp}
                                className="justify-center px-6 py-2 font-semibold duration-300 transform !bg-[var(--lp-brand-100)] !text-[var(--lp-brand-950)] !border-transparent hover:!bg-[var(--lp-brand-200)]"
                            >
                                Contactanos
                            </Button>

                            <Link href="/login" className="w-full">
                                <Button
                                    variant="cta"
                                    rounded="full"
                                    fullWidth
                                    icon={ArrowRight}
                                    iconPosition="right"
                                    className="justify-center px-6 py-2 font-semibold duration-300 transform"
                                >
                                    Comenzar
                                </Button>
                            </Link>
                        </div>
                    </div>
                </m.div>
            )}
        </AnimatePresence>
    )
}