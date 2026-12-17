import { useState } from "react";
import EventCard from "./EventCard.jsx";
import "./ExperienceTimeline.css";
import { timelineData } from "../../data/about/experience.js";
import { UI } from "../../config/ui";

const INITIAL_VISIBLE_GROUPS = 3;

const getDateTime = date =>
  date.includes(".") ? date.replace(".", "-") : date;

export const ExperienceTimeline = () => {
  const [showAll, setShowAll] = useState(false);
  const visibleData = showAll
    ? timelineData
    : timelineData.slice(0, INITIAL_VISIBLE_GROUPS);

  return (
    <section
      className="about-section experience-timeline not-prose"
      aria-labelledby="experience-title"
    >
      <h2 id="experience-title">{UI.about.sections.experience}</h2>

      <ol className="about-rows experience-timeline__list">
        {visibleData.map(period => (
          <li className="about-row" key={period.date}>
            <div className="about-row__meta">
              <time
                className="about-date experience-timeline__month"
                dateTime={getDateTime(period.date)}
              >
                {period.date}
              </time>
            </div>
            <div className="about-row__body experience-timeline__events">
              {period.events.map((event, eventIndex) => (
                <EventCard key={`${period.date}-${eventIndex}`} event={event} />
              ))}
            </div>
          </li>
        ))}
      </ol>

      {timelineData.length > INITIAL_VISIBLE_GROUPS && (
        <div className="experience-timeline__footer">
          <button
            type="button"
            className="experience-timeline__toggle"
            aria-expanded={showAll}
            onClick={() => setShowAll(current => !current)}
          >
            <span>
              {showAll
                ? UI.about.experience.showLess
                : UI.about.experience.showAll(timelineData.length - INITIAL_VISIBLE_GROUPS)}
            </span>
            <span
              className="experience-timeline__toggle-icon"
              aria-hidden="true"
            >
              {showAll ? "↑" : "↓"}
            </span>
          </button>
        </div>
      )}
    </section>
  );
};
