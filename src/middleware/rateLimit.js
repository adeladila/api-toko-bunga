
import rateLimit from "express-rate-limit";

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: {
        message: "Terlalu banyak percobaan login, silakan coba lagi nanti",
        code: "TOO_MANY_REQUESTS",
      },
    });
  },
});

export { loginLimiter };
