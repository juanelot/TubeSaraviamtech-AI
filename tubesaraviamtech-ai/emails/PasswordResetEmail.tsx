import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Button,
  Hr,
} from "@react-email/components";

interface PasswordResetEmailProps {
  resetUrl: string;
}

export function PasswordResetEmail({ resetUrl }: PasswordResetEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: "#0F172A", fontFamily: "sans-serif" }}>
        <Container style={{ maxWidth: "480px", margin: "0 auto", padding: "40px 20px" }}>
          <Heading style={{ color: "#ffffff", fontSize: "24px" }}>
            Reset your password
          </Heading>
          <Text style={{ color: "#94A3B8", fontSize: "16px" }}>
            You requested a password reset for your TubeSaraviamtech AI account.
            Click the button below to set a new password. This link expires in 1 hour.
          </Text>
          <Button
            href={resetUrl}
            style={{
              backgroundColor: "#7C3AED",
              color: "#ffffff",
              padding: "12px 24px",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              display: "block",
              textAlign: "center",
            }}
          >
            Reset password
          </Button>
          <Hr style={{ borderColor: "#1E293B", margin: "24px 0" }} />
          <Text style={{ color: "#64748B", fontSize: "13px" }}>
            If you didn&apos;t request this, you can safely ignore this email.
            Your password won&apos;t change.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export default PasswordResetEmail;
