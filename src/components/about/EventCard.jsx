import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { UI } from "../../config/ui";

function formatDate(value) {
  if (!value) return "";

  const [year, month, day] = value.split("-");
  if (!year || !month) return value;

  return day
    ? UI.about.experience.monthDay(Number(month), Number(day))
    : UI.about.experience.yearMonth(year, Number(month));
}

function formatRange(range) {
  if (!range?.start) return "";

  const start = formatDate(range.start);
  if (!range.end || range.start === range.end) return start;

  return `${start}${UI.about.experience.rangeSeparator}${formatDate(range.end)}`;
}

function formatPeriod(period) {
  if (period?.ranges?.length) {
    return period.ranges.map(formatRange).filter(Boolean).join(UI.about.experience.listSeparator);
  }

  if (!period?.start) return null;

  return formatRange(period);
}

function EventCard({ event }) {
  const cardRef = useRef(null);
  const [pending, setPending] = useState(false);
  const formattedPeriod = formatPeriod(event.period);
  const periodStart = event.period?.start ?? event.period?.ranges?.[0]?.start;

  useEffect(() => {
    const currentRef = cardRef.current;
    if (!currentRef) return undefined;

    if (!("IntersectionObserver" in window)) return;

    const rect = currentRef.getBoundingClientRect();
    if (rect.top < window.innerHeight) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPending(false);
        observer.unobserve(entry.target);
      },
      { threshold: 0.08 }
    );

    observer.observe(currentRef);
    setPending(true);

    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={cardRef}
      className={`event-card${pending ? " is-pending" : ""}`}
    >
      <h3>{event.title}</h3>
      {(formattedPeriod || event.result) && (
        <p className="event-card__meta">
          {formattedPeriod && (
            <time className="event-card__period" dateTime={periodStart}>
              {formattedPeriod}
            </time>
          )}
          {event.result && (
            <span className="event-card__result">{event.result}</span>
          )}
        </p>
      )}
      {event.note && <p className="event-card__note">{event.note}</p>}
    </article>
  );
}

EventCard.propTypes = {
  event: PropTypes.shape({
    title: PropTypes.string.isRequired,
    period: PropTypes.shape({
      start: PropTypes.string,
      end: PropTypes.string,
      precision: PropTypes.oneOf(["day", "month"]),
      ranges: PropTypes.arrayOf(
        PropTypes.shape({
          start: PropTypes.string.isRequired,
          end: PropTypes.string,
        })
      ),
    }),
    result: PropTypes.string,
    note: PropTypes.string,
  }).isRequired,
};

export default EventCard;
