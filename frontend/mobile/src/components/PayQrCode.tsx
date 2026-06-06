import React from 'react'

type PayQrCodeProps = {
  value: string
  size?: number
  color?: string
  backgroundColor?: string
}

const QRCodeSvg = require('react-native-qrcode-svg/src/index.js')
  .default as React.ComponentType<PayQrCodeProps>

export function PayQrCode(props: PayQrCodeProps) {
  return <QRCodeSvg {...props} />
}
