import ImageViewer from "./ImageViewer";
import Image from "next/image";
import type { PersonalProject } from "@/content/personal-projects";

export default function PersonalProjectVisual({
  project,
  preview = false,
}: {
  project: PersonalProject;
  preview?: boolean;
}) {
  return (
    <div
      className={`personal-visual personal-visual--${project.slug}${preview ? " personal-visual--preview" : ""}`}
    >
      {project.images.map((image) => (
        <figure key={image.src}>
          {preview ? (
            <div className="personal-screen">
              <Image
                src={image.src}
                width={image.width}
                height={image.height}
                alt=""
                sizes={project.slug === "lart-marketing" ? "(max-width: 600px) 90vw, 540px" : "(max-width: 600px) 40vw, 220px"}
              />
            </div>
          ) : (
            <ImageViewer
              personal
              evidence={{ ...image, title: image.caption, label: image.caption }}
            />
          )}
          {!preview && (
            <figcaption>
              <span>{image.caption}</span>
              <a
                href={image.src}
                target="_blank"
                rel="noreferrer"
                aria-label={`${image.caption} 원본 보기`}
              >
                원본 보기 ↗
              </a>
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
