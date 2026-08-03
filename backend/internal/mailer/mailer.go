
package mailer

import (
	"fmt"
	"log"
	"net/smtp"
	"strings"
	"sync"
	"time"

	"honeyhills-backend/internal/models"
)

const smtpHost = "smtp.gmail.com"
const smtpAddr = "smtp.gmail.com:587"

type Mailer struct {
	GmailUser                string
	GmailAppPassword         string
	BookingNotificationEmail string
}

func New(gmailUser, gmailAppPassword, bookingNotificationEmail string) *Mailer {
	return &Mailer{
		GmailUser:                gmailUser,
		GmailAppPassword:         gmailAppPassword,
		BookingNotificationEmail: bookingNotificationEmail,
	}
}

func (m *Mailer) IsConfigured() bool {
	return m.GmailUser != "" && m.GmailAppPassword != ""
}

func (m *Mailer) adminInbox() string {
	if m.BookingNotificationEmail != "" {
		return m.BookingNotificationEmail
	}
	return m.GmailUser
}

func formatDate(t time.Time) string {
	// Matches new Date(d).toDateString()`, e.g. "Mon Jan 02 2006".
	return t.Format("Mon Jan 02 2006")
}

func guestEmailBody(b models.Booking) string {
	return fmt.Sprintf(`
  <div style="font-family: Georgia, serif; color: #1f2d20; max-width: 560px; margin: 0 auto;">
    <h2 style="color: #1f2d20;">Your stay at HoneyHills is reserved</h2>
    <p>Hi %s,</p>
    <p>Thanks for booking with us. Here are your reservation details:</p>
    <table style="width: 100%%; border-collapse: collapse; margin: 16px 0;">
      <tr><td style="padding: 6px 0; color: #4b5e4e;">Reference</td><td style="padding: 6px 0; text-align: right;"><strong>%s</strong></td></tr>
      <tr><td style="padding: 6px 0; color: #4b5e4e;">Room</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0; color: #4b5e4e;">Check-in</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0; color: #4b5e4e;">Check-out</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0; color: #4b5e4e;">Guests</td><td style="padding: 6px 0; text-align: right;">%d</td></tr>
      <tr><td style="padding: 6px 0; color: #4b5e4e;">Total</td><td style="padding: 6px 0; text-align: right;"><strong>%s %.2f</strong></td></tr>
    </table>
    <p>Free cancellation until 48 hours before check-in. We look forward to hosting you.</p>
    <p style="color: #4b5e4e; font-size: 12px;">— HoneyHills Estate</p>
  </div>
`, b.GuestInfo.FirstName, b.Reference, b.RoomName, formatDate(b.CheckIn), formatDate(b.CheckOut), b.NumGuests, b.Currency, b.TotalAmount)
}

func adminEmailBody(b models.Booking) string {
	notes := ""
	if b.GuestInfo.Notes != "" {
		notes = fmt.Sprintf(`<p><strong>Guest notes:</strong> %s</p>`, b.GuestInfo.Notes)
	}
	return fmt.Sprintf(`
  <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
    <h2>New booking received</h2>
    <table style="width: 100%%; border-collapse: collapse; margin: 16px 0;">
      <tr><td style="padding: 6px 0;">Reference</td><td style="padding: 6px 0; text-align: right;"><strong>%s</strong></td></tr>
      <tr><td style="padding: 6px 0;">Guest</td><td style="padding: 6px 0; text-align: right;">%s %s</td></tr>
      <tr><td style="padding: 6px 0;">Email</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0;">Phone</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0;">Room</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0;">Check-in</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0;">Check-out</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
      <tr><td style="padding: 6px 0;">Guests</td><td style="padding: 6px 0; text-align: right;">%d</td></tr>
      <tr><td style="padding: 6px 0;">Total</td><td style="padding: 6px 0; text-align: right;"><strong>%s %.2f</strong></td></tr>
      <tr><td style="padding: 6px 0;">Status</td><td style="padding: 6px 0; text-align: right;">%s</td></tr>
    </table>
    %s
  </div>
`, b.Reference, b.GuestInfo.FirstName, b.GuestInfo.LastName, b.GuestInfo.Email, b.GuestInfo.Phone,
		b.RoomName, formatDate(b.CheckIn), formatDate(b.CheckOut), b.NumGuests, b.Currency, b.TotalAmount, b.Status, notes)
}

// buildMessage assembles a minimal RFC 5322 message with an HTML body.
func buildMessage(fromName, fromAddr, to, subject, htmlBody string) []byte {
	headers := []string{
		fmt.Sprintf("From: %q <%s>", fromName, fromAddr),
		"To: " + to,
		"Subject: " + subject,
		"MIME-Version: 1.0",
		`Content-Type: text/html; charset="UTF-8"`,
	}
	return []byte(strings.Join(headers, "\r\n") + "\r\n\r\n" + htmlBody)
}

func (m *Mailer) send(to, fromName, subject, htmlBody string) error {
	auth := smtp.PlainAuth("", m.GmailUser, m.GmailAppPassword, smtpHost)
	msg := buildMessage(fromName, m.GmailUser, to, subject, htmlBody)
	return smtp.SendMail(smtpAddr, auth, m.GmailUser, []string{to}, msg)
}

type SendResult struct {
	Sent   bool
	Reason string
}

// SendBookingConfirmationEmails sends two confirmation emails per booking:
// one to the guest, one to the property inbox. Equivalent to
// sendBookingConfirmationEmails() in mailer.js, including the
// Promise.all-style concurrent send.
func (m *Mailer) SendBookingConfirmationEmails(b models.Booking) SendResult {
	if !m.IsConfigured() {
		log.Println("[mailer] GMAIL_USER / GMAIL_APP_PASSWORD not set — skipping confirmation emails.")
		return SendResult{Sent: false, Reason: "not_configured"}
	}

	var wg sync.WaitGroup
	errs := make([]error, 2)

	wg.Add(2)
	go func() {
		defer wg.Done()
		errs[0] = m.send(b.GuestInfo.Email, "HoneyHills Estate", fmt.Sprintf("Booking confirmed — %s", b.Reference), guestEmailBody(b))
	}()
	go func() {
		defer wg.Done()
		errs[1] = m.send(m.adminInbox(), "HoneyHills Bookings", fmt.Sprintf("New booking — %s (%s)", b.RoomName, b.Reference), adminEmailBody(b))
	}()
	wg.Wait()

	for _, err := range errs {
		if err != nil {
			log.Printf("[mailer] Failed to send booking confirmation emails: %v", err)
			return SendResult{Sent: false, Reason: err.Error()}
		}
	}
	return SendResult{Sent: true}
}

// SendContactAcknowledgement notifies the property inbox of a new enquiry,
// equivalent to sendContactAcknowledgement() in mailer.js.
func (m *Mailer) SendContactAcknowledgement(e models.Enquiry) SendResult {
	if !m.IsConfigured() {
		return SendResult{Sent: false, Reason: "not_configured"}
	}

	phone := ""
	if e.Phone != "" {
		phone = ", " + e.Phone
	}
	body := fmt.Sprintf("<p><strong>%s</strong> (%s%s) wrote:</p><p>%s</p>", e.Name, e.Email, phone, e.Message)

	if err := m.send(m.adminInbox(), "HoneyHills Estate", fmt.Sprintf("New enquiry from %s", e.Name), body); err != nil {
		log.Printf("[mailer] Failed to send contact notification: %v", err)
		return SendResult{Sent: false, Reason: err.Error()}
	}
	return SendResult{Sent: true}
}
