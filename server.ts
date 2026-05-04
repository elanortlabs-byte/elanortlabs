import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import { Resend } from "resend";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Resend
  const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

  app.use(cors());
  app.use(express.json());

  // Contact API Route
  app.post("/api/contact", async (req, res) => {
    const { fullName, email, phone, organization, profile, sector, message } = req.body;

    try {
      if (!resend) {
        console.warn("RESEND_API_KEY not found. Simulating email send.");
        return res.json({ 
          success: true, 
          message: "Demo Mode: Email would have been sent to elanortlabs@gmail.com" 
        });
      }

      // Log the lead data to the console so it's captured in the server logs even if email fails
      console.log("CRITICAL LEAD IDENTIFIED:", {
        fullName,
        email,
        phone,
        organization,
        profile,
        sector,
        message,
        timestamp: new Date().toISOString()
      });

      // Send Email to Admin (elanortlabs@gmail.com)
      const { data: adminData, error: adminError } = await resend.emails.send({
        from: 'ElaNORT Intelligence <onboarding@resend.dev>',
        to: ['elanortlabs@gmail.com'],
        subject: `STRATEGIC INQUIRY: ${organization} | ${fullName}`,
        html: `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; color: #1a1a1a; line-height: 1.6; border: 1px solid #eee;">
            <div style="background-color: #0d0d0d; padding: 40px; text-align: left;">
              <h1 style="color: #ffffff; margin: 0; font-size: 12px; letter-spacing: 5px; text-transform: uppercase; opacity: 0.7;">ElaNORT Intelligence</h1>
              <h2 style="color: #ffffff; margin: 10px 0 0 0; font-size: 24px; font-weight: 300;">New Strategic Lead</h2>
            </div>
            
            <div style="padding: 40px; background-color: #ffffff;">
              <div style="margin-bottom: 35px;">
                <h3 style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #4f6d58; margin-bottom: 15px; border-bottom: 1px solid #f0f0f0; padding-bottom: 5px;">Lead Identity</h3>
                <p style="margin: 0; font-size: 18px; color: #111;"><strong>${fullName}</strong></p>
                <p style="margin: 5px 0 0 0; font-size: 14px; color: #666;">${profile} at <strong>${organization}</strong></p>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 35px;">
                <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px;">
                  <h3 style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #4f6d58; margin-bottom: 10px;">Contact Vector</h3>
                  <p style="margin: 0; font-size: 13px;"><strong>Email:</strong> ${email}</p>
                  <p style="margin: 5px 0 0 0; font-size: 13px;"><strong>Phone:</strong> ${phone}</p>
                </div>
                <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px;">
                  <h3 style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #4f6d58; margin-bottom: 10px;">Operational Domain</h3>
                  <p style="margin: 0; font-size: 13px;"><strong>Sector:</strong> ${sector}</p>
                  <p style="margin: 5px 0 0 0; font-size: 13px;"><strong>Origin:</strong> International/Global</p>
                </div>
              </div>

              <div style="padding-top: 10px;">
                <h3 style="font-size: 10px; text-transform: uppercase; letter-spacing: 2px; color: #4f6d58; margin-bottom: 15px;">Detailed Message / Intelligence</h3>
                <div style="background-color: #f0f4f1; padding: 25px; border-left: 4px solid #4f6d58; font-size: 15px; color: #333; line-height: 1.8;">
                  ${message ? message.replace(/\n/g, '<br>') : "No specific intelligence provided."}
                </div>
              </div>
            </div>

            <div style="padding: 30px; text-align: center; font-size: 10px; color: #999; background-color: #fafafa; border-top: 1px solid #eee;">
              <p style="margin: 0; letter-spacing: 2px; text-transform: uppercase;">ELANORT UNIVERSAL OPERATIONS &copy; 2026</p>
              <p style="margin-top: 5px;">Confidential Strategic Document</p>
            </div>
          </div>
        `,
      });

      if (adminError) {
        console.error("Resend Admin Error:", adminError);
        // Handle validation errors specifically for the user to understand
        if (adminError.name === 'validation_error' || adminError.message.includes('restricted') || adminError.message.includes('authorized')) {
          return res.status(400).json({ 
            success: false, 
            error: "DOMAIN NOT VERIFIED",
            message: "Since you are using a free Resend account, you MUST verify your domain in the Resend dashboard to send to elanortlabs@gmail.com. \n\nOn the free tier, you can ONLY send to the email you used to sign up (likely aayanshvihaan258@gmail.com).",
            details: adminError
          });
        }
        return res.status(500).json({ success: false, error: adminError.message });
      }

      // Send Confirmation Email to User
      // IMPORTANT: This will fail on Resend's free tier for external recipients.
      // We wrap it in a try-catch to ensure the main submission still succeeds.
      try {
        await resend.emails.send({
          from: 'ElaNORT <onboarding@resend.dev>',
          to: [email],
          subject: 'Welcome to ElaNORT - Strategic Inquiry Received',
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #1a1a1a; line-height: 1.6;">
              <div style="background-color: #0d0d0d; padding: 40px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px; letter-spacing: 4px; text-transform: uppercase;">ElaNORT</h1>
              </div>
              
              <div style="padding: 40px; background-color: #fdfcf9; border: 1px solid #e2e2e2;">
                <h2 style="font-size: 20px; color: #4f6d58; margin-bottom: 20px;">Welcome to ElaNORT, ${fullName}.</h2>
                <p style="margin-bottom: 20px;">Thank you for responding to our strategic call. We have successfully received your inquiry for <strong>${organization}</strong>.</p>
                
                <div style="background-color: #f0f4f1; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                  <p style="margin: 0; font-size: 14px; color: #444;">"Our mission is to build the invisible systems that power global growth. We are analyzing your operational domain and will reach out with a strategic roadmap."</p>
                </div>

                <p style="margin-bottom: 20px;"><strong>What happens next?</strong></p>
                <p style="margin: 0;">Our core team will contact you within <strong>24 hours</strong> to initiate the architecture phase and discuss how we can serve your business expansion.</p>
              </div>

              <div style="padding: 30px; text-align: center; font-size: 11px; color: #666; background-color: #0d0d0d;">
                <p style="margin: 0; color: #ffffff; letter-spacing: 2px;">ELANORT UNIVERSAL</p>
                <p style="margin-top: 10px;">Building Higher Standards</p>
              </div>
            </div>
          `,
        });
      } catch (confirmErr) {
        console.warn("Could not send client confirmation email (likely Resend Free Tier limit):", confirmErr);
      }

      res.json({ success: true, data: adminData });
    } catch (err) {
      console.error("Server Error:", err);
      res.status(500).json({ success: false, error: "Internal Server Error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
