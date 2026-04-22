import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components"

export type InviteStudentProps = {
  appName: string
  courseTitle: string
  inviterName: string
  inviterEmail: string
  registerUrl: string
}

export function InviteStudent({
  appName,
  courseTitle,
  inviterName,
  inviterEmail,
  registerUrl,
}: InviteStudentProps) {
  return (
    <Html>
      <Head />
      <Preview>
        {inviterName} invited you to {courseTitle} on {appName}
      </Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Heading style={brandStyle}>{appName}</Heading>
          <Heading style={h1Style}>
            You're invited to {courseTitle}
          </Heading>
          <Text style={textStyle}>
            {inviterName} ({inviterEmail}) added you as a student on{" "}
            {appName} — a live learning platform. Create an account with this
            email address to accept and show up in the enrolled list
            automatically.
          </Text>
          <Section style={{ textAlign: "center", margin: "32px 0" }}>
            <Button style={buttonStyle} href={registerUrl}>
              Create my account
            </Button>
          </Section>
          <Text style={smallStyle}>
            If the button doesn't work, paste this link:
            <br />
            <Link href={registerUrl} style={{ color: "#0a6cf4" }}>
              {registerUrl}
            </Link>
          </Text>
          <Hr style={hrStyle} />
          <Text style={footerStyle}>
            If you weren't expecting this invite, you can ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const bodyStyle = {
  backgroundColor: "#f5f5f4",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
  padding: "32px 0",
}
const containerStyle = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "32px",
  maxWidth: "540px",
  borderRadius: "12px",
  border: "1px solid #e7e5e4",
}
const brandStyle = {
  fontFamily: "Georgia, serif",
  fontSize: "18px",
  fontWeight: 600,
  color: "#0f172a",
  margin: 0,
}
const h1Style = {
  fontSize: "26px",
  lineHeight: "1.2",
  color: "#0f172a",
  marginTop: "12px",
  marginBottom: "16px",
}
const textStyle = {
  fontSize: "14px",
  lineHeight: "1.6",
  color: "#334155",
}
const smallStyle = {
  fontSize: "12px",
  lineHeight: "1.5",
  color: "#64748b",
}
const footerStyle = {
  fontSize: "12px",
  lineHeight: "1.5",
  color: "#64748b",
  marginTop: "16px",
}
const buttonStyle = {
  backgroundColor: "#0f172a",
  color: "#ffffff",
  padding: "12px 20px",
  borderRadius: "9999px",
  textDecoration: "none",
  fontWeight: 600,
  fontSize: "14px",
}
const hrStyle = {
  border: "none",
  borderTop: "1px solid #e7e5e4",
  margin: "32px 0 16px",
}

export default InviteStudent
