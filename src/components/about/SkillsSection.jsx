import { Icon, addCollection } from "@iconify/react/offline";
import simpleIconsData from "@iconify-json/simple-icons/icons.json";
import deviconData from "@iconify-json/devicon/icons.json";
import { ICON_MAP, skills } from "../../data/about/skills.js";
import { UI } from "../../config/ui";

addCollection(simpleIconsData);
addCollection(deviconData);

export const SkillsSection = () => {
	return (
		<section
			className="about-section not-prose"
			aria-labelledby="skills-title"
		>
			<h2 id="skills-title">{UI.about.sections.skills}</h2>

			<dl className="about-rows">
				{skills.map((group) => (
					<div className="about-row" key={group.title}>
						<dt className="about-row__meta">{group.title}</dt>
						<dd className="about-row__body">
							<ul className="skills-list">
								{group.items.map((skill) => {
									const icon = ICON_MAP[skill];
									return (
										<li className="skills-item" key={skill}>
											{icon && (
												<Icon
													icon={icon.id}
													width={15}
													height={15}
													aria-hidden="true"
													style={{ color: icon.color ?? "currentColor" }}
												/>
											)}
											{skill}
										</li>
									);
								})}
							</ul>
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
};
