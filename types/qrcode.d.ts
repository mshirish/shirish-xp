// The part of `qrcode` (dev only, used by vite.config.ts) this project calls. The package ships no types.
declare module "qrcode" {
  interface ToStringOptions {
    type: "svg"
    margin?: number
    errorCorrectionLevel?: "L" | "M" | "Q" | "H"
  }
  const QRCode: { toString(text: string, options: ToStringOptions): Promise<string> }
  export default QRCode
}
