import UserLayoutClientShell from "./UserLayoutClientShell";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <UserLayoutClientShell>{children}</UserLayoutClientShell>;
}
