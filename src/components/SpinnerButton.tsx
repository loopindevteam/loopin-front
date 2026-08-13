import SpinnerLoader from "./ui/SpinerLoader";

/** @deprecated Prefer SpinnerLoader directly. Kept as a thin wrapper for existing call sites. */
export default function SpinnerButton() {
    return <SpinnerLoader size="h-4 w-4" />;
}
