// Auth shim: with VITE_PREVIEW=true the UI runs without Clerk and gets a stub user.
// Otherwise these are the real Clerk hooks.
import * as Clerk from "@clerk/react";

export const previewMode = import.meta.env.VITE_PREVIEW === "true";

const previewUser = {
  id: "preview-user",
  fullName: "Preview User",
  firstName: "Preview",
  imageUrl: "",
  primaryEmailAddress: { emailAddress: "preview@example.com" },
};

export function useUser(): ReturnType<typeof Clerk.useUser> {
  if (previewMode) {
    return { user: previewUser, isLoaded: true, isSignedIn: true } as unknown as ReturnType<typeof Clerk.useUser>;
  }
  return Clerk.useUser();
}

export function useClerk(): ReturnType<typeof Clerk.useClerk> {
  if (previewMode) {
    return { signOut: async () => {}, addListener: () => () => {} } as unknown as ReturnType<typeof Clerk.useClerk>;
  }
  return Clerk.useClerk();
}
