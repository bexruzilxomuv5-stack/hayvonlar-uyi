import { transporter } from "../config/mailer.js";

class EmailService {
    async send(to, subject, html) {
        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            html
        })
    }

    async sendAdoptionApproved({ user, pet }) {
        await this.send(
            user.email,
            'Your adoption request is approved',
            `<p>Hello, ${user.name}!</p>
            <p>Your request to adopt <b>${pet.name}</b> has been approved.</p>
            <p>The shelter will contact you soon. Thank you for giving a pet a home!</p>`
        )
    }
}

export default new EmailService()
