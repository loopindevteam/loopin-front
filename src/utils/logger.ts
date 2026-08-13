type LogLevel = "log" | "warn" | "error" | "info" | "debug";

export type LogCategory =
    | "auth"
    | "api"
    | "ui"
    | "state"
    | "performance";

export interface LoggerOptions {
    category?: LogCategory;
}

const isDev = process.env.NODE_ENV === "development";
const PREFIX = "[Loopin]";

function isLoggerOptions(value: unknown): value is LoggerOptions {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value) &&
        "category" in value
    );
}

function formatMessage(
    level: LogLevel,
    message: string,
    options?: LoggerOptions
): string {
    const category = options?.category
        ? `[${options.category.toUpperCase()}]`
        : "";
    const timestamp = new Date().toISOString();
    return `${timestamp} ${PREFIX} [${level.toUpperCase()}]${category ? ` ${category}` : ""} ${message}`;
}

function emit(level: LogLevel, formatted: string, data?: unknown): void {
    const payload = data !== undefined ? [formatted, data] : [formatted];
    switch (level) {
        case "warn":
            console.warn(...payload);
            break;
        case "error":
            console.error(...payload);
            break;
        case "info":
            console.info(...payload);
            break;
        case "debug":
            console.debug(...payload);
            break;
        default:
            console.log(...payload);
    }
}

function logWithArgs(level: LogLevel, args: unknown[]): void {
    if (!isDev && level !== "error") {
        return;
    }

    if (args.length === 0) {
        return;
    }

    const first = args[0];
    const last = args[args.length - 1];

    if (typeof first === "string" && isLoggerOptions(last)) {
        const message = first;
        const options = last;
        const data =
            args.length > 2
                ? args.length === 3
                    ? args[1]
                    : args.slice(1, -1)
                : undefined;
        emit(level, formatMessage(level, message, options), data);
        return;
    }

    if (typeof first === "string" && args.length === 2) {
        emit(level, formatMessage(level, first), args[1]);
        return;
    }

    if (typeof first === "string" && args.length === 1) {
        emit(level, formatMessage(level, first));
        return;
    }

    const fn =
        level === "warn"
            ? console.warn
            : level === "error"
              ? console.error
              : level === "info"
                ? console.info
                : level === "debug"
                  ? console.debug
                  : console.log;
    fn(PREFIX, ...args);
}

/** Logger unificado — desarrollo por defecto; `error` también en producción. */
export const logger = {
    log: (...args: unknown[]) => logWithArgs("log", args),
    warn: (...args: unknown[]) => logWithArgs("warn", args),
    error: (...args: unknown[]) => logWithArgs("error", args),
    info: (...args: unknown[]) => logWithArgs("info", args),
    debug: (...args: unknown[]) => logWithArgs("debug", args),
};
