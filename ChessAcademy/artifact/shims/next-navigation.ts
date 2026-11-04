import { usePath } from "./router";

export function usePathname(): string {
  return usePath();
}

export function notFound(): never {
  throw new Error("NOT_FOUND");
}
