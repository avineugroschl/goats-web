import Image from "next/image";

// A plain phone frame around a real, full-screen capture of the app
// (1206 x 2622, status bar included). Used wherever the app is shown in use.

export function Phone({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`w-[272px] shrink-0 rounded-[46px] bg-[#0b0b0b] p-[9px] shadow-[0_30px_60px_-28px_rgba(26,26,26,0.55)] ring-1 ring-black/10 sm:w-[300px] ${className}`}>
      <Image src={src} alt={alt} width={1206} height={2622} sizes="300px" className="block h-auto w-full rounded-[37px]" />
    </div>
  );
}
