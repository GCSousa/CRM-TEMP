import * as React from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface NativeDateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
    value?: string // ISO string like "2026-03-12T00:00:00.000Z" or just "2026-03-12"
    onChange?: (isoString: string | undefined) => void
    containerClassName?: string
}

export const NativeDateInput = React.forwardRef<HTMLInputElement, NativeDateInputProps>(
    ({ value, onChange, className, containerClassName, placeholder = "DD/MM/AAAA", ...props }, ref) => {

        // Convert ISO string back to DD/MM/YYYY for display
        const formatForDisplay = (isoStr?: string) => {
            if (!isoStr) return "";
            try {
                const date = new Date(isoStr);
                if (isNaN(date.getTime())) return "";
                const day = date.getUTCDate().toString().padStart(2, "0");
                const month = (date.getUTCMonth() + 1).toString().padStart(2, "0");
                const year = date.getUTCFullYear();
                return `${day}/${month}/${year}`;
            } catch {
                return "";
            }
        };

        const [displayValue, setDisplayValue] = React.useState(() => formatForDisplay(value));

        // Sync state when external value changes
        React.useEffect(() => {
            setDisplayValue(formatForDisplay(value));
        }, [value]);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            let rawVal = e.target.value.replace(/\D/g, ""); // Remove non-digits

            // Enforce max length of 8 digits (DDMMYYYY)
            if (rawVal.length > 8) rawVal = rawVal.slice(0, 8);

            let formattedValue = rawVal;

            // Add slashes based on length
            if (rawVal.length >= 5) {
                formattedValue = `${rawVal.slice(0, 2)}/${rawVal.slice(2, 4)}/${rawVal.slice(4, 8)}`;
            } else if (rawVal.length >= 3) {
                formattedValue = `${rawVal.slice(0, 2)}/${rawVal.slice(2, 4)}`;
            }

            setDisplayValue(formattedValue);

            // Check if it's a fully typed date "DD/MM/YYYY"
            if (rawVal.length === 8) {
                const day = parseInt(rawVal.slice(0, 2), 10);
                const month = parseInt(rawVal.slice(2, 4), 10);
                const year = parseInt(rawVal.slice(4, 8), 10);

                // Basic validation
                if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year > 1900) {
                    // Construct ISO string (UTC to avoid timezone shifts)
                    const isoDate = new Date(Date.UTC(year, month - 1, day)).toISOString();
                    onChange?.(isoDate);
                }
            } else if (rawVal.length === 0) {
                onChange?.(undefined);
            }
        };

        return (
            <div className={cn("relative w-full", containerClassName)}>
                <Input
                    {...props}
                    ref={ref}
                    type="text"
                    placeholder={placeholder}
                    value={displayValue}
                    onChange={handleChange}
                    className={cn("w-full h-11", className)}
                    maxLength={10} // DD/MM/YYYY
                />
            </div>
        );
    }
)
NativeDateInput.displayName = "NativeDateInput"
