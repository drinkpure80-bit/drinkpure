import { useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/DrinkPureUI";
import { companyPartners } from "@/data/companies";

export function TrustedBySection() {
  const [paused, setPaused] = useState(false);
  const animated = companyPartners.length > 1;
  const pauseLabel = paused ? "Resume client names" : "Pause client names";

  if (companyPartners.length === 0) return null;

  return (
    <section
      className="home-section home-section-rule home-client-section"
      aria-labelledby="home-partners-title"
    >
      <div className="dp-container">
        <div className="home-section-heading">
          <h2 id="home-partners-title" className="home-display-heading home-partners-title">
            Trusted by corporate teams
          </h2>
          {animated && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="home-client-toggle"
              aria-label={pauseLabel}
              title={pauseLabel}
              aria-controls="home-client-window"
              onClick={() => setPaused((current) => !current)}
            >
              {paused ? (
                <Play className="size-4" aria-hidden="true" />
              ) : (
                <Pause className="size-4" aria-hidden="true" />
              )}
            </Button>
          )}
        </div>
      </div>

      <div
        id="home-client-window"
        className="home-client-window"
        role="region"
        aria-label="Corporate clients"
        tabIndex={0}
        data-animated={animated}
      >
        <div
          className="home-client-track"
          data-paused={paused}
          style={{ "--home-client-count": companyPartners.length } as CSSProperties}
        >
          {Array.from({ length: animated ? 2 : 1 }, (_, copy) => (
            <ul key={copy} className="home-client-list" aria-hidden={copy === 1 ? true : undefined}>
              {companyPartners.map(({ id, monogram, name }) => (
                <li key={id} className="home-client-name">
                  <span className="home-client-initials" aria-hidden="true">
                    {monogram}
                  </span>
                  {name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
