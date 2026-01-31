import { type ClassValue, clsx } from "clsx";

// Simple className merge utility
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
