import ImageViewer from "./ImageViewer";
import type { CaseEvidence } from "@/content/case-studies";

export default function ArchitectureEvidence({
  evidence,
  headingLevel = 3,
}: {
  evidence: CaseEvidence;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const PointHeading = headingLevel === 2 ? "h3" : "h4";
  const isDocument = evidence.preview === "document";

  const points = (
    <ul className="evidence-points">
      {evidence.points.map((point) => (
        <li key={point.title}>
          <PointHeading className="evidence-point-heading">
            {point.title}
          </PointHeading>
          <p>{point.body}</p>
        </li>
      ))}
    </ul>
  );

  return (
    <figure
      className={`architecture-evidence${evidence.layout === "wide" ? " architecture-evidence--wide" : ""}`}
    >
      <figcaption>
        <Heading className="evidence-heading">{evidence.title}</Heading>
      </figcaption>
      <div className="evidence-layout">
        {isDocument && points}
        <ImageViewer evidence={evidence} documentPreview={isDocument} />
        {!isDocument && points}
      </div>
      <p className="evidence-caption">{evidence.caption}</p>
      {evidence.source && (
        <p className="evidence-source">
          <a href={evidence.source.url} target="_blank" rel="noreferrer">
            출처: {evidence.source.label} <span aria-hidden="true">↗</span>
          </a>
          <span>{evidence.source.verifiedAt} 확인</span>
        </p>
      )}
    </figure>
  );
}
