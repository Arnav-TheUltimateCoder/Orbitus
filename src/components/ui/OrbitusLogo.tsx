import Image from "next/image";

export function OrbitusLogo({ className = "w-10 h-10 rounded-full" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      <Image 
        src="/orbitus-logo-hq.jpg" 
        alt="Orbitus Logo" 
        fill
        className="object-cover object-center scale-110" 
        priority
      />
    </div>
  );
}
