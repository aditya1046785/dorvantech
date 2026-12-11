import Image from "next/image";
import { SchematicPlaceholder } from "./SchematicPlaceholder";

export type SchematicVariant =
  | "page"
  | "editor"
  | "dashboard"
  | "member"
  | "form"
  | "email"
  | "login"
  | "gallery"
  | "idcard";

interface SchematicFrameProps {
  variant: SchematicVariant;
  caption?: string;
  imageSrc: string | null;
  alt: string;
  className?: string;
}

export function SchematicFrame({
  variant,
  imageSrc,
  alt,
  className = "",
}: SchematicFrameProps) {
  return (
    <div
      className={`relative w-full aspect-[16/10] rounded-md border border-mist bg-surface overflow-hidden ${className}`}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={alt}
          fill
          className="object-cover object-top"
          sizes="(min-width: 1024px) 66vw, 100vw"
          priority={false}
        />
      ) : (
        <SchematicPlaceholder variant={variant} />
      )}
    </div>
  );
}
