import { profile } from "@/content/profile";
import { resolveSiteUrl } from "@/lib/metadata";

type Project = {
  path: string;
  title: string;
  summary: string;
  image: string;
};

export default async function PageSchema({ project }: { project?: Project }) {
  const base = await resolveSiteUrl();
  const person = {
    "@type": "Person",
    "@id": new URL("/#person", base).href,
    name: profile.name,
    alternateName: profile.englishName,
    jobTitle: profile.role,
    url: base.href,
  };
  const data = {
    "@context": "https://schema.org",
    inLanguage: "ko-KR",
    ...(project
      ? {
          "@type": "Article",
          headline: project.title,
          description: project.summary,
          url: new URL(project.path, base).href,
          image: new URL(project.image, base).href,
          author: person,
        }
      : {
          "@type": "ProfilePage",
          name: `${profile.name} · ${profile.role}`,
          url: base.href,
          mainEntity: person,
        }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
