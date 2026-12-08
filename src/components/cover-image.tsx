import Image from "next/image";

const blurData = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI0NSI+PHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjQ1IiBmaWxsPSIjZGRkNmM0Ii8+PC9zdmc+";

export function CoverImage({ src, alt }: { src: string; alt: string }) {
  return <div className="cover-image"><Image src={src} alt={alt} fill sizes="(max-width: 700px) 100vw, 33vw" placeholder="blur" blurDataURL={blurData} style={{ objectFit: "cover" }} /></div>;
}
