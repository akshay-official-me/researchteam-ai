import { SiteShell } from "@/components/kit/site-shell";
import { ResearchTeam } from "@/components/researchteam";

export default function Home() {
  return (
    <SiteShell name="ResearchTeam AI" tagline="Multi-agent research and reporting, with a human in charge" repo="https://github.com/akshay-official-me/researchteam-ai">
      <ResearchTeam />
    </SiteShell>
  );
}
