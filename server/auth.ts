import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { type Express, Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { type User as SelectUser } from "./shared/schema";
import { api } from "./shared/routes";

// Extend Express Request type
declare global {
    namespace Express {
        interface User extends SelectUser { }
        interface Request {
            user?: User;
        }
    }
}

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const COOKIE_NAME = "token";

export async function hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
}

export async function comparePasswords(supplied: string, stored: string) {
    return await bcrypt.compare(supplied, stored);
}

export function setupAuth(app: Express) {
    app.post(api.auth.register.path, async (req, res) => {
        try {
            const { username, password, email, firstName, lastName } = req.body;

            if (!username || !password) {
                return res.status(400).send("Username and password are required");
            }

            const existingUser = await storage.getUserByUsername(username);
            if (existingUser) {
                return res.status(400).send("Username already exists");
            }

            const hashedPassword = await hashPassword(password);
            const user = await storage.createUser({
                username,
                password: hashedPassword,
                email: email || null,
                firstName: firstName || null,
                lastName: lastName || null,
                credits: 3,
                isPremium: false,
            });

            const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "24h" });
            res.cookie(COOKIE_NAME, token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 24 * 60 * 60 * 1000,
            });

            res.status(201).json(user);
        } catch (err: any) {
            res.status(500).send(err.message);
        }
    });

    app.post(api.auth.login.path, async (req, res) => {
        try {
            const { username, password } = req.body;
            const user = await storage.getUserByUsername(username);

            if (!user || !(await comparePasswords(password, user.password))) {
                return res.status(401).send("Invalid username or password");
            }

            const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "24h" });
            res.cookie(COOKIE_NAME, token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 24 * 60 * 60 * 1000,
            });

            res.json(user);
        } catch (err: any) {
            res.status(500).send(err.message);
        }
    });

    app.post(api.auth.logout.path, (req, res) => {
        res.clearCookie(COOKIE_NAME);
        res.sendStatus(200);
    });

    app.get(api.auth.me.path, isAuthenticated, (req, res) => {
        res.json(req.user);
    });
}

export async function isAuthenticated(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token) {
        return res.status(401).send("Unauthorized");
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
        const user = await storage.getUser(decoded.userId);
        if (!user) {
            return res.status(401).send("Unauthorized");
        }
        req.user = user;
        next();
    } catch (err) {
        res.status(401).send("Unauthorized");
    }
}
