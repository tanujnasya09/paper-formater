import { Request, Response } from "express";
import { storage } from "../storage";
import { CREDIT_PLANS } from "../shared/plans";
import Razorpay from "razorpay";
import crypto from "crypto";

const isMockMode = !process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_mock") || !process.env.RAZORPAY_KEY_SECRET;

let razorpay: Razorpay | null = null;
if (!isMockMode) {
    try {
        razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
        });
    } catch (err) {
        console.warn("Error initializing Razorpay, falling back to mock mode:", err);
    }
}

export async function listPayments(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    try {
        const list = await storage.getPaymentsByUserId(req.user.id);
        res.json(list);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch payments" });
    }
}

export async function createOrder(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const { planId } = req.body;
    const plan = CREDIT_PLANS.find(p => p.id === planId);

    if (!plan) {
        return res.status(400).json({ message: "Invalid plan ID" });
    }

    try {
        const amount = Math.round(plan.price * 100); // Razorpay expects amount in subunits (paise for INR)

        let orderId = `order_${Math.random().toString(36).slice(2, 9)}`;

        if (!isMockMode && razorpay) {
            const options = {
                amount,
                currency: "INR",
                receipt: `rcpt_${Math.random().toString(36).slice(2, 9)}`,
            };
            const order = await razorpay.orders.create(options);
            orderId = order.id;
        }

        await storage.createPayment({
            userId: req.user.id,
            orderId: orderId,
            amount: plan.price.toString(),
            currency: "INR",
            creditsAdded: plan.credits,
            status: "pending",
            planId: plan.id,
        });

        res.json({
            orderId: orderId,
            amount: amount,
            currency: "INR",
            keyId: process.env.RAZORPAY_KEY_ID || "rzp_test_mock",
            isMock: isMockMode
        });
    } catch (error: any) {
        console.error("Razorpay Order Error:", error);
        res.status(500).json({ message: error.message || "Failed to create order" });
    }
}

export async function verifyPayment(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (isMockMode) {
        // Complete mock payment immediately
        const payment = await storage.getPaymentByOrderId(razorpay_order_id);
        if (!payment) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Update payment status
        await storage.updatePaymentStatus(razorpay_order_id, "completed", razorpay_payment_id || `mock_pay_${Date.now()}`);

        // Update user credits
        const user = await storage.getUser(req.user.id);
        if (user) {
            const newCredits = user.credits + payment.creditsAdded;
            await storage.updateUserCredits(req.user.id, newCredits);
            return res.json({ success: true, newCredits });
        } else {
            return res.status(404).json({ message: "User not found" });
        }
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: "Missing payment details" });
    }

    try {
        // Verify signature
        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (!secret) {
            throw new Error("Razorpay secret not configured");
        }

        const generated_signature = crypto
            .createHmac("sha256", secret)
            .update(razorpay_order_id + "|" + razorpay_payment_id)
            .digest("hex");

        if (generated_signature !== razorpay_signature) {
            await storage.updatePaymentStatus(razorpay_order_id, "failed", razorpay_payment_id);
            return res.status(400).json({ message: "Invalid signature" });
        }

        const payment = await storage.getPaymentByOrderId(razorpay_order_id);
        if (!payment) {
            return res.status(404).json({ message: "Order not found" });
        }

        // Update payment status
        await storage.updatePaymentStatus(razorpay_order_id, "completed", razorpay_payment_id);

        // Update user credits
        const user = await storage.getUser(req.user.id);
        if (user) {
            const newCredits = user.credits + payment.creditsAdded;
            await storage.updateUserCredits(req.user.id, newCredits);
            res.json({ success: true, newCredits });
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error: any) {
        console.error("Razorpay Verification Error:", error);
        res.status(500).json({ message: error.message || "Payment verification failed" });
    }
}

export async function razorpayWebhook(req: Request, res: Response) {
    const signature = req.headers["x-razorpay-signature"] as string;
    const secret = process.env.RAZORPAY_KEY_SECRET || "rzp_test_mock";

    try {
        const event = req.body.event;
        const payload = req.body.payload;

        if (event === "payment.captured" || event === "order.paid") {
            const razorpay_order_id = payload.payment.entity.order_id;
            const razorpay_payment_id = payload.payment.entity.id;

            const payment = await storage.getPaymentByOrderId(razorpay_order_id);
            if (payment && payment.status === "pending") {
                await storage.updatePaymentStatus(razorpay_order_id, "completed", razorpay_payment_id);
                const user = await storage.getUser(payment.userId);
                if (user) {
                    await storage.updateUserCredits(user.id, user.credits + payment.creditsAdded);
                }
            }
        }
        res.json({ status: "success" });
    } catch (err: any) {
        console.error("Razorpay Webhook Error:", err);
        res.status(500).json({ message: err.message || "Webhook processing failed" });
    }
}

