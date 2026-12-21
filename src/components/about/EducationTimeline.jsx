import { educationData } from "../../data/about/education.js";
import { UI } from "../../config/ui";

/**
 * @typedef {object} Education
 * @property {string} id
 * @property {string} name
 * @property {string} [englishName]
 * @property {string} department
 * @property {string} [englishDepartment]
 * @property {string} status
 * @property {string} period
 * @property {string} img
 */

/** @param {{ edu: Education }} props */
export const EducationCard = ({ edu }) => {
  return (
    <li className="about-row education-row">
      <div className="about-row__meta">
        <span className="about-date">{edu.period}</span>
        <span className="education-row__status">{edu.status}</span>
      </div>
      <div className="about-row__body education-row__school">
        <div className="education-row__logo">
          <img src={edu.img} alt={edu.name} loading="lazy" decoding="async" />
        </div>
        <div className="education-row__text">
          <span className="about-title">{edu.name}</span>
          <span className="about-sub" lang="en">
            {edu.englishName}
          </span>
          <span className="education-row__dept">{edu.department}</span>
          {edu.englishDepartment && (
            <span className="about-sub" lang="en">
              {edu.englishDepartment}
            </span>
          )}
        </div>
      </div>
    </li>
  );
};

export const EducationTimeline = () => {
  return (
    <section
      className="about-section not-prose"
      aria-labelledby="education-title"
    >
      <h2 id="education-title">{UI.about.sections.education}</h2>
      <ul className="about-rows">
        {educationData.map(edu => (
          <EducationCard key={edu.id} edu={edu} />
        ))}
      </ul>
    </section>
  );
};
