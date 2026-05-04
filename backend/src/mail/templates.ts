type OtpPurpose = 'register' | 'reset_password';

function purposeLabel(purpose: OtpPurpose): string {
  if (purpose === 'register') {
    return 'dang ky tai khoan';
  }
  return 'khoi phuc mat khau';
}

export function buildOtpEmailTemplate(otpCode: string, purpose: OtpPurpose) {
  const action = purposeLabel(purpose);

  return {
    subject: `Ma OTP ${action}`,
    html: `<div style="font-family: Arial, sans-serif; line-height: 1.6;">
      <h2>Ma OTP cua ban</h2>
      <p>Ban dang thuc hien yeu cau <strong>${action}</strong>.</p>
      <p>Ma OTP: <strong style="font-size: 24px; letter-spacing: 4px;">${otpCode}</strong></p>
      <p>Ma co hieu luc trong 5 phut.</p>
      <p>Neu ban khong thuc hien yeu cau nay, vui long bo qua email.</p>
    </div>`,
    text: `Ma OTP cua ban la ${otpCode}. Ma co hieu luc trong 5 phut.`,
  };
}
