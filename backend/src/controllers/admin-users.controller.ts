import type { NextFunction, Request, Response } from "express";
import { getSession } from "../middlewares/auth.js";
import { AppError } from "../middlewares/error.js";
import { banAdminUser } from "../services/admin-user-ban.service.js";
import { unbanAdminUser } from "../services/admin-user-unban.service.js";
import { listAdminPeople } from "../services/admin-users.service.js";
import {
  adminPeopleQuerySchema,
  banUserSchema,
  type AdminPeopleQuery,
  type BanUserInput,
} from "../validators/admin.validator.js";

function usersQueryFrom(req: Request): AdminPeopleQuery {
  const parsed = adminPeopleQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid people filters.",
    );
  }

  return parsed.data;
}

function userIdFrom(req: Request) {
  const value = req.params.userId;

  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(404, "USER_NOT_FOUND", "This account could not be found.");
  }

  return value;
}

function banInputFrom(body: unknown): BanUserInput {
  const parsed = banUserSchema.safeParse(body);

  if (!parsed.success) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid ban reason.",
    );
  }

  return parsed.data;
}

/** GET /api/admin/users — paged account directory, searchable and role-filtered. */
export async function listUsers(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const page = await listAdminPeople(usersQueryFrom(req));
    res.json({ data: page });
  } catch (error) {
    next(error);
  }
}

/** POST /api/admin/users/:userId/ban — suspends an account and revokes sessions. */
export async function banUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = getSession(res);
    const user = await banAdminUser({
      adminId: session.user.id,
      userId: userIdFrom(req),
      reason: banInputFrom(req.body).reason,
    });
    res.json({ data: user });
  } catch (error) {
    next(error);
  }
}

/** POST /api/admin/users/:userId/unban — restores a suspended account. */
export async function unbanUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = getSession(res);
    const user = await unbanAdminUser({
      adminId: session.user.id,
      userId: userIdFrom(req),
    });
    res.json({ data: user });
  } catch (error) {
    next(error);
  }
}
