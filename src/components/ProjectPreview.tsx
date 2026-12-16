import Image from "next/image";
import type { CaseStudy } from "@/content/case-studies";
import ProjectVisual from "./ProjectVisual";

export default function ProjectPreview({ project }: { project: CaseStudy }) {
  const screen = project.productEvidence;
  const multi = project.slug === "multi-llm";
  if (!screen && !multi && project.slug !== "skt-ai-agent") {
    return <ProjectVisual slug={project.slug} />;
  }

  return (
    <div className="preview-stage">
      <div className="preview-label">
        <span>{project.index}</span>
        {screen ? screen.label : multi ? "Multi-LLM 로그인과 대화 화면" : "고객과 합의한 개발 범위"}
      </div>
      {screen || multi ? (
        <div className="preview-window">
          <div className="window-bar"><i /><i /><i /></div>
          {screen ? (
            <Image src={screen.src} width={screen.width} height={screen.height} alt="" unoptimized />
          ) : (
            <div className="multi-screens">
              <Image src="/images/multi-llm-official.webp" width={1200} height={1992} alt="" unoptimized />
            </div>
          )}
        </div>
      ) : (
        <div className="scope-chart">
          <div><span>핵심 기능 반영</span><strong>2개</strong></div>
          <div><span>기존 요구사항 제외</span><strong>5개</strong></div>
        </div>
      )}
      <span className="preview-caption">
        {screen ? "실제 서비스 화면" : multi ? "포니링크 공식 소개 자료" : "요구사항 조정 결과"}
      </span>
    </div>
  );
}
