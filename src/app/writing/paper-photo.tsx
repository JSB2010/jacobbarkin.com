import Image from "next/image";
import styles from "./paper-photo.module.css";

export function PaperPhoto({
  photo,
  wide = false,
}: {
  photo: { src: string; alt: string };
  wide?: boolean;
}) {
  return (
    <figure className={`${styles.photo} ${wide ? styles.wide : ""}`}>
      <div>
        <Image src={photo.src} alt={photo.alt} fill unoptimized
          loading={wide ? "eager" : "lazy"} fetchPriority={wide ? "high" : "auto"} />
      </div>
    </figure>
  );
}
