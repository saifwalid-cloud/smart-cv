import React from 'react';
import { CVData } from '../types';

interface CVPreviewProps {
  data: CVData;
  template: 'minimalist' | 'modern' | 'executive' | 'creative' | 'professional';
}

export const CVPreview: React.FC<CVPreviewProps> = ({ data, template }) => {
  if (template === 'professional') {
    return (
      <div className="bg-white p-12 max-w-4xl mx-auto shadow-sm border border-slate-200 text-slate-900 font-sans text-sm leading-relaxed">
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ color: '#212529' }}>{data.personalInfo.fullName}</h1>
          <div className="text-slate-500 flex flex-wrap gap-x-4 gap-y-1 text-base" style={{ color: '#646464' }}>
            {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
            {data.personalInfo.phone && <span className="before:content-['|'] before:mr-4">{data.personalInfo.phone}</span>}
            {data.personalInfo.location && <span className="before:content-['|'] before:mr-4">{data.personalInfo.location}</span>}
          </div>
        </header>

        {data.summary && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 mb-4 pb-1" style={{ color: '#003366', borderColor: '#003366' }}>Professional Summary</h2>
            <p className="text-lg leading-relaxed">{data.summary}</p>
          </section>
        )}

        {data.experience && data.experience.length > 0 && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 mb-6 pb-1" style={{ color: '#003366', borderColor: '#003366' }}>Experience</h2>
            <div className="space-y-6">
              {data.experience.map((exp, idx) => (
                <div key={idx} className="break-inside-avoid">
                  <div className="flex justify-between font-bold text-lg mb-2">
                    <span style={{ color: '#212529' }}>{exp.role} at {exp.company}</span>
                    <span className="text-slate-500 font-normal">{exp.startDate} - {exp.endDate}</span>
                  </div>
                  <ul className="list-disc list-outside ml-6 space-y-2 text-lg">
                    {exp.description.map((desc, dIdx) => (
                      <li key={dIdx} className="pl-2">{desc}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education && data.education.length > 0 && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 mb-6 pb-1" style={{ color: '#003366', borderColor: '#003366' }}>Education</h2>
            <div className="space-y-4">
              {data.education.map((edu, idx) => (
                <div key={idx} className="break-inside-avoid">
                  <div className="flex justify-between font-bold text-lg">
                    <span style={{ color: '#212529' }}>{edu.degree}</span>
                    <span className="text-slate-500 font-normal">{edu.startDate} - {edu.endDate}</span>
                  </div>
                  <div className="italic text-slate-700 text-lg">{edu.institution}</div>
                  {edu.details && <p className="mt-2 text-lg">{edu.details}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills && data.skills.length > 0 && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 mb-4 pb-1" style={{ color: '#003366', borderColor: '#003366' }}>Skills</h2>
            <p className="text-lg">{data.skills.join(' • ')}</p>
          </section>
        )}

        {data.projects && data.projects.length > 0 && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 mb-6 pb-1" style={{ color: '#003366', borderColor: '#003366' }}>Projects</h2>
            <div className="space-y-6">
              {data.projects.map((proj, idx) => (
                <div key={idx} className="break-inside-avoid">
                  <div className="font-bold text-lg" style={{ color: '#212529' }}>{proj.name} {proj.link && <span className="font-normal text-slate-500 text-sm ml-2">({proj.link})</span>}</div>
                  <ul className="list-disc list-outside ml-6 space-y-2 text-lg mt-2">
                    {proj.description.map((desc, dIdx) => (
                      <li key={dIdx} className="pl-2">{desc}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.certifications && data.certifications.length > 0 && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 mb-4 pb-1" style={{ color: '#003366', borderColor: '#003366' }}>Certifications</h2>
            <p className="text-lg">{data.certifications.join(' • ')}</p>
          </section>
        )}

        {data.languages && data.languages.length > 0 && (
          <section className="mb-8 break-inside-avoid">
            <h2 className="text-xl font-bold uppercase tracking-wide border-b-2 mb-4 pb-1" style={{ color: '#003366', borderColor: '#003366' }}>Languages</h2>
            <p className="text-lg">{data.languages.join(' • ')}</p>
          </section>
        )}
      </div>
    );
  }

  if (template === 'minimalist') {
    return (
      <div className="bg-white p-8 max-w-4xl mx-auto shadow-sm border border-slate-200 text-slate-900 font-sans text-sm leading-relaxed relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-blue-500"></div>
        <header className="text-center mb-6 border-b border-slate-300 pb-4 pt-2">
          <h1 className="text-3xl font-bold tracking-tight mb-2">{data.personalInfo.fullName}</h1>
          <div className="text-slate-600 flex flex-wrap justify-center gap-x-4 gap-y-1">
            {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
            {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
            {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
          </div>
        </header>

        {data.summary && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 mb-2 pb-1">Professional Summary</h2>
            <p>{data.summary}</p>
          </section>
        )}

        {data.experience && data.experience.length > 0 && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 mb-3 pb-1">Experience</h2>
            <div className="space-y-4">
              {data.experience.map((exp, idx) => (
                <div key={idx} className="break-inside-avoid">
                  <div className="flex justify-between font-bold mb-1">
                    <span>{exp.role} at {exp.company}</span>
                    <span className="text-slate-600 font-normal">{exp.startDate} - {exp.endDate}</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 pl-2">
                    {exp.description.map((desc, dIdx) => (
                      <li key={dIdx}>{desc}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.education && data.education.length > 0 && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 mb-3 pb-1">Education</h2>
            <div className="space-y-3">
              {data.education.map((edu, idx) => (
                <div key={idx} className="break-inside-avoid">
                  <div className="flex justify-between font-bold">
                    <span>{edu.degree}</span>
                    <span className="text-slate-600 font-normal">{edu.startDate} - {edu.endDate}</span>
                  </div>
                  <div className="italic">{edu.institution}</div>
                  {edu.details && <p className="mt-1">{edu.details}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills && data.skills.length > 0 && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 mb-2 pb-1">Skills</h2>
            <p>{data.skills.join(' • ')}</p>
          </section>
        )}

        {data.projects && data.projects.length > 0 && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 mb-3 pb-1">Projects</h2>
            <div className="space-y-3">
              {data.projects.map((proj, idx) => (
                <div key={idx} className="break-inside-avoid">
                  <div className="font-bold">{proj.name} {proj.link && <span className="font-normal text-slate-500 text-xs">({proj.link})</span>}</div>
                  <ul className="list-disc list-inside space-y-1 pl-2 mt-1">
                    {proj.description.map((desc, dIdx) => (
                      <li key={dIdx}>{desc}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.certifications && data.certifications.length > 0 && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 mb-2 pb-1">Certifications</h2>
            <p>{data.certifications.join(' • ')}</p>
          </section>
        )}

        {data.languages && data.languages.length > 0 && (
          <section className="mb-6 break-inside-avoid">
            <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 mb-2 pb-1">Languages</h2>
            <p>{data.languages.join(' • ')}</p>
          </section>
        )}
      </div>
    );
  }

  if (template === 'modern') {
    return (
      <div className="bg-white p-8 max-w-4xl mx-auto shadow-sm border border-slate-200 text-slate-800 font-sans text-sm leading-relaxed flex flex-col md:flex-row gap-8">
        <div className="md:w-1/3 space-y-6">
          <div>
            <h1 className="text-4xl font-black text-rose-950 mb-2 leading-tight">{data.personalInfo.fullName}</h1>
            <p className="text-lg font-medium text-rose-600">{data.personalInfo.jobTitle}</p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-3 border-b-2 border-rose-100 pb-1">Contact</h2>
            <div className="space-y-2 text-sm">
              {data.personalInfo.email && <div>{data.personalInfo.email}</div>}
              {data.personalInfo.phone && <div>{data.personalInfo.phone}</div>}
              {data.personalInfo.location && <div>{data.personalInfo.location}</div>}
            </div>
          </div>

          {data.skills && data.skills.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-3 border-b-2 border-rose-100 pb-1">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((skill, idx) => (
                  <span key={idx} className="bg-rose-50 text-rose-700 px-2 py-1 rounded-md text-xs font-medium">{skill}</span>
                ))}
              </div>
            </div>
          )}

          {data.languages && data.languages.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-3 border-b-2 border-rose-100 pb-1">Languages</h2>
              <ul className="space-y-1">
                {data.languages.map((lang, idx) => (
                  <li key={idx}>{lang}</li>
                ))}
              </ul>
            </div>
          )}

          {data.certifications && data.certifications.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-3 border-b-2 border-rose-100 pb-1">Certifications</h2>
              <ul className="space-y-1">
                {data.certifications.map((cert, idx) => (
                  <li key={idx}>{cert}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="md:w-2/3 space-y-6">
          {data.summary && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-3 border-b-2 border-rose-100 pb-1">Profile</h2>
              <p>{data.summary}</p>
            </section>
          )}

          {data.experience && data.experience.length > 0 && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-4 border-b-2 border-rose-100 pb-1">Experience</h2>
              <div className="space-y-5">
                {data.experience.map((exp, idx) => (
                  <div key={idx} className="relative pl-4 border-l-2 border-rose-100 break-inside-avoid">
                    <div className="absolute w-2.5 h-2.5 bg-rose-500 rounded-full -left-[6px] top-1.5 ring-4 ring-white"></div>
                    <div className="font-bold text-rose-950 text-base">{exp.role}</div>
                    <div className="text-rose-600 font-medium mb-2">{exp.company} <span className="text-slate-400 font-normal mx-2">|</span> <span className="text-slate-500 font-normal">{exp.startDate} - {exp.endDate}</span></div>
                    <ul className="list-disc list-inside space-y-1 text-slate-700">
                      {exp.description.map((desc, dIdx) => (
                        <li key={dIdx}>{desc}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.projects && data.projects.length > 0 && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-4 border-b-2 border-rose-100 pb-1">Projects</h2>
              <div className="space-y-5">
                {data.projects.map((proj, idx) => (
                  <div key={idx} className="relative pl-4 border-l-2 border-rose-100 break-inside-avoid">
                    <div className="absolute w-2.5 h-2.5 bg-rose-500 rounded-full -left-[6px] top-1.5 ring-4 ring-white"></div>
                    <div className="font-bold text-rose-950 text-base">{proj.name} {proj.link && <span className="font-normal text-slate-400 text-xs ml-2">({proj.link})</span>}</div>
                    <ul className="list-disc list-inside space-y-1 text-slate-700 mt-2">
                      {proj.description.map((desc, dIdx) => (
                        <li key={dIdx}>{desc}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.education && data.education.length > 0 && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-rose-950 mb-4 border-b-2 border-rose-100 pb-1">Education</h2>
              <div className="space-y-4">
                {data.education.map((edu, idx) => (
                  <div key={idx} className="break-inside-avoid">
                    <div className="font-bold text-rose-950">{edu.degree}</div>
                    <div className="text-rose-600">{edu.institution} <span className="text-slate-400 font-normal mx-2">|</span> <span className="text-slate-500 font-normal">{edu.startDate} - {edu.endDate}</span></div>
                    {edu.details && <p className="mt-1 text-slate-700">{edu.details}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  if (template === 'creative') {
    return (
      <div className="bg-white max-w-4xl mx-auto shadow-sm border border-slate-200 text-slate-800 font-sans text-sm leading-relaxed flex flex-col md:flex-row min-h-[800px]">
        {/* Left Sidebar */}
        <div className="md:w-1/3 bg-gradient-to-b from-indigo-900 via-purple-900 to-fuchsia-900 text-white p-8 space-y-8">
          <div>
            <h1 className="text-3xl font-black mb-1 leading-tight">{data.personalInfo.fullName}</h1>
            <p className="text-violet-200 font-medium text-lg">{data.personalInfo.jobTitle}</p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-violet-300 mb-3 border-b border-violet-700/50 pb-1">Contact</h2>
            <div className="space-y-2 text-sm text-violet-100">
              {data.personalInfo.email && <div>{data.personalInfo.email}</div>}
              {data.personalInfo.phone && <div>{data.personalInfo.phone}</div>}
              {data.personalInfo.location && <div>{data.personalInfo.location}</div>}
            </div>
          </div>

          {data.skills && data.skills.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-violet-300 mb-3 border-b border-violet-700/50 pb-1">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((skill, idx) => (
                  <span key={idx} className="bg-white/10 text-white px-2 py-1 rounded-md text-xs font-medium border border-white/20">{skill}</span>
                ))}
              </div>
            </div>
          )}

          {data.languages && data.languages.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-violet-300 mb-3 border-b border-violet-700/50 pb-1">Languages</h2>
              <ul className="space-y-1 text-violet-100">
                {data.languages.map((lang, idx) => (
                  <li key={idx}>{lang}</li>
                ))}
              </ul>
            </div>
          )}

          {data.certifications && data.certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-violet-300 mb-3 border-b border-violet-700/50 pb-1">Certifications</h2>
              <ul className="space-y-1 text-violet-100">
                {data.certifications.map((cert, idx) => (
                  <li key={idx}>{cert}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Content */}
        <div className="md:w-2/3 p-8 space-y-6 bg-white">
          {data.summary && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-fuchsia-600 mb-3 border-b-2 border-fuchsia-100 pb-1">Profile</h2>
              <p className="text-slate-700">{data.summary}</p>
            </section>
          )}

          {data.experience && data.experience.length > 0 && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-fuchsia-600 mb-4 border-b-2 border-fuchsia-100 pb-1">Experience</h2>
              <div className="space-y-5">
                {data.experience.map((exp, idx) => (
                  <div key={idx} className="relative pl-4 border-l-2 border-fuchsia-200 break-inside-avoid">
                    <div className="absolute w-2.5 h-2.5 bg-fuchsia-500 rounded-full -left-[6px] top-1.5 ring-4 ring-white"></div>
                    <div className="font-bold text-slate-900 text-base">{exp.role}</div>
                    <div className="text-fuchsia-600 font-medium mb-2">{exp.company} <span className="text-slate-300 font-normal mx-2">|</span> <span className="text-slate-500 font-normal">{exp.startDate} - {exp.endDate}</span></div>
                    <ul className="list-disc list-inside space-y-1 text-slate-700">
                      {exp.description.map((desc, dIdx) => (
                        <li key={dIdx}>{desc}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.projects && data.projects.length > 0 && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-fuchsia-600 mb-4 border-b-2 border-fuchsia-100 pb-1">Projects</h2>
              <div className="space-y-5">
                {data.projects.map((proj, idx) => (
                  <div key={idx} className="relative pl-4 border-l-2 border-fuchsia-200 break-inside-avoid">
                    <div className="absolute w-2.5 h-2.5 bg-fuchsia-500 rounded-full -left-[6px] top-1.5 ring-4 ring-white"></div>
                    <div className="font-bold text-slate-900 text-base">{proj.name} {proj.link && <span className="font-normal text-slate-400 text-xs ml-2">({proj.link})</span>}</div>
                    <ul className="list-disc list-inside space-y-1 text-slate-700 mt-2">
                      {proj.description.map((desc, dIdx) => (
                        <li key={dIdx}>{desc}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.education && data.education.length > 0 && (
            <section className="break-inside-avoid">
              <h2 className="text-sm font-bold uppercase tracking-widest text-fuchsia-600 mb-4 border-b-2 border-fuchsia-100 pb-1">Education</h2>
              <div className="space-y-4">
                {data.education.map((edu, idx) => (
                  <div key={idx} className="break-inside-avoid">
                    <div className="font-bold text-slate-900">{edu.degree}</div>
                    <div className="text-fuchsia-600">{edu.institution} <span className="text-slate-300 font-normal mx-2">|</span> <span className="text-slate-500 font-normal">{edu.startDate} - {edu.endDate}</span></div>
                    {edu.details && <p className="mt-1 text-slate-700">{edu.details}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  // Executive Template
  return (
    <div className="bg-white p-10 max-w-4xl mx-auto shadow-sm border border-slate-200 text-slate-900 font-serif text-sm leading-relaxed">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-normal tracking-wide mb-3 uppercase text-indigo-950">{data.personalInfo.fullName}</h1>
        <div className="text-indigo-800/80 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs tracking-widest uppercase">
          {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
        </div>
      </header>

      {data.summary && (
        <section className="mb-8 text-center px-8 break-inside-avoid">
          <p className="italic text-slate-700 text-base">{data.summary}</p>
        </section>
      )}

      {data.experience && data.experience.length > 0 && (
        <section className="mb-8 break-inside-avoid">
          <h2 className="text-center text-lg font-bold uppercase tracking-widest border-y border-indigo-900/30 text-indigo-950 py-2 mb-6">Professional Experience</h2>
          <div className="space-y-6">
            {data.experience.map((exp, idx) => (
              <div key={idx} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-bold text-base text-indigo-950">{exp.company}</span>
                  <span className="text-indigo-800/70 text-xs uppercase tracking-wider">{exp.startDate} - {exp.endDate}</span>
                </div>
                <div className="italic text-slate-700 mb-2">{exp.role}</div>
                <ul className="list-disc list-outside ml-4 space-y-1 text-slate-800">
                  {exp.description.map((desc, dIdx) => (
                    <li key={dIdx} className="pl-2">{desc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-8">
        {data.education && data.education.length > 0 && (
          <section className="break-inside-avoid">
            <h2 className="text-center text-base font-bold uppercase tracking-widest border-y border-indigo-900/30 text-indigo-950 py-1 mb-4">Education</h2>
            <div className="space-y-4">
              {data.education.map((edu, idx) => (
                <div key={idx} className="break-inside-avoid">
                  <div className="font-bold text-indigo-950">{edu.degree}</div>
                  <div className="italic text-slate-700">{edu.institution}</div>
                  <div className="text-indigo-800/70 text-xs uppercase tracking-wider mt-1">{edu.startDate} - {edu.endDate}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div>
          {data.skills && data.skills.length > 0 && (
            <section className="mb-6 break-inside-avoid">
              <h2 className="text-center text-base font-bold uppercase tracking-widest border-y border-indigo-900/30 text-indigo-950 py-1 mb-4">Core Competencies</h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1 list-disc list-inside">
                {data.skills.map((skill, idx) => (
                  <li key={idx} className="text-slate-800">{skill}</li>
                ))}
              </ul>
            </section>
          )}
          
          {data.certifications && data.certifications.length > 0 && (
            <section className="mb-6 break-inside-avoid">
              <h2 className="text-center text-base font-bold uppercase tracking-widest border-y border-indigo-900/30 text-indigo-950 py-1 mb-4">Certifications</h2>
              <ul className="space-y-1 list-disc list-inside">
                {data.certifications.map((cert, idx) => (
                  <li key={idx} className="text-slate-800">{cert}</li>
                ))}
              </ul>
            </section>
          )}

          {data.languages && data.languages.length > 0 && (
            <section className="break-inside-avoid">
              <h2 className="text-center text-base font-bold uppercase tracking-widest border-y border-indigo-900/30 text-indigo-950 py-1 mb-4">Languages</h2>
              <ul className="space-y-1 list-disc list-inside">
                {data.languages.map((lang, idx) => (
                  <li key={idx} className="text-slate-800">{lang}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {data.projects && data.projects.length > 0 && (
        <section className="mt-8 break-inside-avoid">
          <h2 className="text-center text-lg font-bold uppercase tracking-widest border-y border-indigo-900/30 text-indigo-950 py-2 mb-6">Key Projects</h2>
          <div className="space-y-6">
            {data.projects.map((proj, idx) => (
              <div key={idx} className="break-inside-avoid">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-bold text-base text-indigo-950">{proj.name}</span>
                  {proj.link && <span className="text-indigo-800/70 text-xs">{proj.link}</span>}
                </div>
                <ul className="list-disc list-outside ml-4 space-y-1 text-slate-800">
                  {proj.description.map((desc, dIdx) => (
                    <li key={dIdx} className="pl-2">{desc}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
