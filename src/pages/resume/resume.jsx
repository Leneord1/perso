import React from "react";
import PropTypes from "prop-types";
import "../../global.css";

import { awards, education, experience, resumeProjects, summary, technicalSkills } from "../../data/resume.js";

function ResumeSubheading({ primary, secondary, tertiary, quaternary }) {
    return (
        <div className="resume-subheading">
            <div className="resume-subheading__row">
                <span className="resume-subheading__primary">{primary}</span>
                <span className="resume-subheading__secondary">{secondary || "\u00a0"}</span>
            </div>
            <div className="resume-subheading__row resume-subheading__row--muted">
                <span>{tertiary}</span>
                <span>{quaternary || "\u00a0"}</span>
            </div>
        </div>
    );
}

ResumeSubheading.propTypes = {
    primary: PropTypes.string.isRequired,
    secondary: PropTypes.string,
    tertiary: PropTypes.string.isRequired,
    quaternary: PropTypes.string,
};

function ResumeProjectHeading({ title, stack, dateRange }) {
    return (
        <div className="resume-project-heading">
            <span className="resume-project-heading__left">
                <strong>{title}</strong>
                <span className="resume-project-heading__sep"> | </span>
                <em>{stack}</em>
            </span>
            <span className="resume-project-heading__right">{dateRange}</span>
        </div>
    );
}

ResumeProjectHeading.propTypes = {
    title: PropTypes.string.isRequired,
    stack: PropTypes.string.isRequired,
    dateRange: PropTypes.string.isRequired,
};

function ResumeItemList({ children }) {
    return <ul className="resume-item-list">{children}</ul>;
}

ResumeItemList.propTypes = {
    children: PropTypes.node.isRequired,
};

function ResumeItem({ children }) {
    return <li className="resume-item">{children}</li>;
}

ResumeItem.propTypes = {
    children: PropTypes.node.isRequired,
};

function ResumeSection({ id, title, children }) {
    return (
        <section className="resume-section" aria-labelledby={id}>
            <h2 className="resume-section__title" id={id}>
                {title}
            </h2>
            {children}
        </section>
    );
}

ResumeSection.propTypes = {
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    children: PropTypes.node.isRequired,
};

const RESUME_DOWNLOAD_NAME = "Sankalp_Resume";

/** Name the saved PDF then open the print dialog. */
function printResume() {
    const previousTitle = document.title;
    document.title = RESUME_DOWNLOAD_NAME;
    const restore = () => {
        document.title = previousTitle;
        globalThis.removeEventListener("afterprint", restore);
    };
    globalThis.addEventListener("afterprint", restore);
    globalThis.print();
}

function Resume() {
    return (
        <main className="page resume-page">
            <header className="resume-heading">
                <h1 className="resume-heading__name">Sankalp Amaravadi</h1>
                <p className="resume-heading__contact">
                    <a href="tel:+13092555290" className="resume-heading__link">
                        (309) 255-5290
                    </a>
                    <span className="resume-heading__pipe" aria-hidden>
                        {" "}
                        |{" "}
                    </span>
                    <a href="mailto:sankalp.amaravadi33@gmail.com" className="resume-heading__link">
                        sankalp.amaravadi33@gmail.com
                    </a>
                    <span className="resume-heading__pipe" aria-hidden>
                        {" "}
                        |{" "}
                    </span>
                    <a
                        href="https://www.linkedin.com/in/sankalp-amaravadi-147202291"
                        className="resume-heading__link"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        LinkedIn profile
                    </a>
                    <span className="resume-heading__pipe" aria-hidden>
                        {" "}
                        |{" "}
                    </span>
                    <a
                        href="https://github.com/leneord1"
                        className="resume-heading__link"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        GitHub Repository
                    </a>
                    <span className="resume-heading__pipe" aria-hidden>
                        {" "}
                        |{" "}
                    </span>
                    <a
                        href="https://perso-alpha-one.vercel.app/"
                        className="resume-heading__link"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Personal Website
                    </a>
                </p>
                <button
                    type="button"
                    className="button-outline resume-heading__print resume-print-hide"
                    onClick={printResume}
                >
                    Print or save as PDF
                </button>
            </header>

            <ResumeSection id="resume-summary" title="Professional Summary">
                <p className="resume-summary">{summary}</p>
            </ResumeSection>

            <ResumeSection id="resume-education" title="Education">
                <div className="resume-subheading-list">
                    {education.map(({ school, location, degree, dates }) => (
                        <ResumeSubheading
                            key={school}
                            primary={school}
                            secondary={location}
                            tertiary={degree}
                            quaternary={dates}
                        />
                    ))}
                </div>
            </ResumeSection>

            <ResumeSection id="resume-skills" title="Technical Skills">
                <ul className="resume-skill-block">
                    {Object.entries(technicalSkills).map(([category, skills]) => (
                        <li className="resume-skill-block__item" key={category}>
                            <strong>{category}</strong>{": "}{skills}
                        </li>
                    ))}
                </ul>
            </ResumeSection>

            <ResumeSection id="resume-experience" title="Experience">
                <div className="resume-subheading-list">
                    {experience.map(({ title, employer, location, dates, bullets }) => (
                        <article className="resume-entry" key={title + employer}>
                            <ResumeSubheading
                                primary={title}
                                secondary={dates}
                                tertiary={employer}
                                quaternary={location}
                            />
                            <ResumeItemList>
                                {bullets.map((bullet) => <ResumeItem key={bullet}>{bullet}</ResumeItem>)}
                            </ResumeItemList>
                        </article>
                    ))}
                </div>
            </ResumeSection>

            <ResumeSection id="resume-projects" title="Projects">
                <div className="resume-subheading-list">
                    {resumeProjects.map(({ name, stack, dates, bullets }) => (
                        <article className="resume-entry" key={name}>
                            <ResumeProjectHeading title={name} stack={stack} dateRange={dates} />
                            <ResumeItemList>
                                {bullets.map((bullet) => <ResumeItem key={bullet}>{bullet}</ResumeItem>)}
                            </ResumeItemList>
                        </article>
                    ))}
                </div>
            </ResumeSection>

            <ResumeSection id="resume-awards" title="Awards and Extracurricular Activities">
                <ResumeItemList>
                    {awards.map((award) => <ResumeItem key={award}>{award}</ResumeItem>)}
                </ResumeItemList>
            </ResumeSection>
        </main>
    );
}

export default Resume;
