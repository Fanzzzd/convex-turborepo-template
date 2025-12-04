import { type AuthFunctions, AuthKit } from "@convex-dev/workos-authkit";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";

// Get a typed object of internal Convex functions exported by this file
const authFunctions: AuthFunctions = internal.auth;

export const authKit = new AuthKit<DataModel>(components.workOSAuthKit, {
  authFunctions,
});

// Event handlers for WorkOS webhooks
// Note: user.created is intentionally a no-op - users are created via JWT on first login
export const { authKitEvent } = authKit.events({
  "user.created": async (_ctx, _event) => {
    // Do nothing - users are created via JWT on first login (store mutation)
    // This ensures only users who have actually logged into the app exist in our users table
  },

  "user.updated": async (ctx, event) => {
    // Find user by workosUserId
    const user = await ctx.db
      .query("users")
      .withIndex("by_workos_user_id", (q) =>
        q.eq("workosUserId", event.data.id)
      )
      .unique();

    if (!user) return; // User not in DB yet, will sync on next login

    const workosUpdatedAt = new Date(event.data.updatedAt).getTime();

    // Only update if webhook data is newer
    if (user.workosUpdatedAt && workosUpdatedAt <= user.workosUpdatedAt) return;

    await ctx.db.patch(user._id, {
      firstName: event.data.firstName ?? undefined,
      lastName: event.data.lastName ?? undefined,
      email: event.data.email,
      image: event.data.profilePictureUrl ?? undefined,
      workosUpdatedAt,
    });
  },

  "user.deleted": async (ctx, event) => {
    // Find user by workosUserId
    const user = await ctx.db
      .query("users")
      .withIndex("by_workos_user_id", (q) =>
        q.eq("workosUserId", event.data.id)
      )
      .unique();

    if (!user) return; // User not in DB

    // Mark user as inactive rather than deleting
    await ctx.db.patch(user._id, { isActive: false });
  },
});
