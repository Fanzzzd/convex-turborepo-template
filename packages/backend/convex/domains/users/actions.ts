"use node";

import { WorkOS } from "@workos-inc/node";
import { v } from "convex/values";
import { internalAction } from "../../_generated/server";
import { env } from "../../_shared/env";

/** Sync user profile to WorkOS (internal, called after local update) */
export const syncProfileToWorkOS = internalAction({
  args: {
    workosUserId: v.string(),
    firstName: v.string(),
    lastName: v.string(),
  },
  handler: async (_ctx, { workosUserId, firstName, lastName }) => {
    const workos = new WorkOS(env.WORKOS_API_KEY);
    await workos.userManagement.updateUser({
      userId: workosUserId,
      firstName,
      lastName,
    });
  },
});
