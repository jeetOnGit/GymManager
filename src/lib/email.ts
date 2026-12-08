import { Resend } from "resend";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

export async function sendMembershipConfirmationEmail({
  to,
  memberName,
  gymName,
  planName,
  amount,
  startDate,
  endDate,
}: {
  to: string;
  memberName: string;
  gymName: string;
  planName: string;
  amount: number;
  startDate: Date;
  endDate: Date;
}) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error(
      "RESEND_API_KEY is not configured."
    );
  }

  const { data, error } = await resend.emails.send({
    from:
      process.env.EMAIL_FROM ||
      "GymFlow <onboarding@resend.dev>",

    to: [to],

    subject: `Membership Confirmed - ${gymName}`,

    html: `
      <div style="font-family: Arial, sans-serif; background:#f8fafc; padding:40px 20px;">
        <div style="max-width:600px; margin:auto; background:white; border:1px solid #e2e8f0; border-radius:16px; overflow:hidden;">

          <div style="background:#000; color:white; padding:28px;">
            <h1 style="margin:0; font-size:24px;">
              Membership Confirmed 🎉
            </h1>

            <p style="margin:8px 0 0; color:#cbd5e1;">
              ${gymName}
            </p>
          </div>

          <div style="padding:30px;">

            <p style="font-size:16px;">
              Hi ${memberName},
            </p>

            <p style="color:#475569; line-height:1.6;">
              Your gym membership has been successfully activated.
            </p>

            <div style="margin-top:24px; border:1px solid #e2e8f0; border-radius:12px; padding:20px;">

              <p style="margin:0 0 12px;">
                <strong>Membership</strong>
              </p>

              <p style="margin:8px 0;">
                Plan: ${planName}
              </p>

              <p style="margin:8px 0;">
                Amount: ₹${amount.toLocaleString("en-IN")}
              </p>

              <p style="margin:8px 0;">
                Start Date: ${formatDate(startDate)}
              </p>

              <p style="margin:8px 0;">
                Expiry Date: ${formatDate(endDate)}
              </p>

              <p style="margin:8px 0;">
                Status: <strong>ACTIVE</strong>
              </p>

            </div>

            <p style="margin-top:28px; color:#475569;">
              Thank you for choosing ${gymName}.
            </p>

            <p style="margin-top:24px; font-size:13px; color:#94a3b8;">
              This is an automated membership confirmation.
            </p>

          </div>

        </div>
      </div>
    `,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export async function sendPaymentReceiptEmail({
  to,
  memberName,
  gymName,
  planName,
  amount,
  paymentMethod,
  transactionId,
  paidAt,
}: {
  to: string;
  memberName: string;
  gymName: string;
  planName: string;
  amount: number;
  paymentMethod: string;
  transactionId?: string | null;
  paidAt: Date;
}) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || "GymFlow <onboarding@resend.dev>",
    to: [to],
    subject: `Payment Receipt - ${gymName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #111827;">
        
        <h2 style="margin-bottom: 8px;">
          Payment Received
        </h2>

        <p>
          Hi ${memberName},
        </p>

        <p>
          We have successfully received your payment.
        </p>

        <div style="
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 20px;
          margin: 20px 0;
        ">
          <p><strong>Gym:</strong> ${gymName}</p>
          <p><strong>Membership:</strong> ${planName}</p>
          <p><strong>Amount Paid:</strong> ₹${amount.toLocaleString("en-IN")}</p>
          <p><strong>Payment Method:</strong> ${paymentMethod.replaceAll("_", " ")}</p>
          <p><strong>Payment Date:</strong> ${formatDate(paidAt)}</p>
          ${
            transactionId
              ? `<p><strong>Transaction ID:</strong> ${transactionId}</p>`
              : ""
          }
        </div>

        <p>
          Thank you for choosing ${gymName}.
        </p>

        <p style="color: #6b7280; font-size: 13px;">
          This is an automatically generated payment receipt.
        </p>

      </div>
    `,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}