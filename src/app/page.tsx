import QRCodeGenerator from "@/components/QR-Generator";
import Image from "next/image";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-6 py-8 text-center">
      <div className="font-heading text-3xl font-bold ">
        QR Code Generator: Create your Free QR Code
      </div>
      <p className="text-primary/50 ">
        Generate branded QR codes in seconds, share them with your audience, and
        instantly track your scan data.
      </p>
      <QRCodeGenerator/>
    </div>
  );
}
