# Mail module

Folder `src/mail` gom toan bo cau hinh va logic gui email cua backend.

## File cau hinh can co

- `backend/mail.properties`

Neu chua co file that, copy tu:

- `backend/mail.properties.example`

Noi dung can co dang `key=value`:

- `mail.host` (mac dinh `smtp.gmail.com`)
- `mail.port` (mac dinh `587`)
- `mail.secure` (`true` cho SSL port 465, `false` cho TLS/STARTTLS)
- `mail.user` (email gui)
- `mail.pass` (app password hoac smtp password)
- `mail.from_name` (ten hien thi nguoi gui)
- `mail.from_email` (email hien thi nguoi gui)

## Cac file chinh

- `config.ts`: doc bien moi truong va tra ve `MailConfig`.
- `config.ts`: doc file `mail.properties` va tra ve `MailConfig`.
- `transporter.ts`: tao/cached nodemailer transporter.
- `templates.ts`: template email OTP.
- `mail.service.ts`: ham gui email OTP.
- `index.ts`: export cac ham de module khac su dung.

## Su dung

```ts
import { sendOtpMail } from '../mail/index.js';

await sendOtpMail('user@example.com', '123456', 'register');
```
