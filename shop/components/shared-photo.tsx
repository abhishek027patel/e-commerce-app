import { ViewTransition, type ReactNode } from "react"

/** Give the same name to a photo on two pages and the browser moves it from one place to the other. */
export function SharedPhoto({ name, children }: { name: string; children: ReactNode }) {
  return <ViewTransition name={name} default="none" share="auto">{children}</ViewTransition>
}
