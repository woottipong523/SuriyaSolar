import React, { useState } from 'react';
import {
  Award,
  Bot,
  Briefcase,
  Code2,
  Database,
  Expand,
  Globe,
  Mail,
  MapPin,
  Network,
  Phone,
  Smartphone,
  X,
  Youtube,
} from 'lucide-react';

type ProfileTab = 'overview' | 'experience' | 'certifications';

const CV_IMAGE_PATH = '/assets/aistudio/CV_IDT_758f74ee.png';

const PROJECT_HIGHLIGHTS = [
  {
    title: 'ระบบสารสนเทศเพื่อการบริหารจัดการ (Data Management System)',
    description: 'พัฒนาระบบบริหารจัดการข้อมูลและรายงานเชิงวิเคราะห์สำหรับผู้บริหาร',
    icon: Database,
  },
  {
    title: 'เว็บไซต์หน่วยงาน (Web Application)',
    description: 'ออกแบบและพัฒนาเว็บไซต์ด้วย ReactJS และ Material UI/UX Design',
    icon: Globe,
  },
  {
    title: 'ระบบ API & Integration',
    description: 'ออกแบบและพัฒนา RESTful API เพื่อเชื่อมโยงข้อมูลระหว่างหลายระบบ',
    icon: Network,
  },
  {
    title: 'AI Chatbot with LLM',
    description: 'พัฒนาและบูรณาการ AI Chatbot ด้วย Large Language Model เพื่อสนับสนุนการให้บริการ',
    icon: Bot,
  },
];

const EXPERIENCE_LIST = [
  {
    period: 'ปี 2564 – ปัจจุบัน',
    role: 'นักวิชาการคอมพิวเตอร์ ระดับชำนาญการ',
    department:
      'งานพัฒนาระบบสารสนเทศ นวัตกรรมและเทคโนโลยีดิจิทัล โครงการจัดตั้งสถาบันเทคโนโลยีดิจิทัล มหาวิทยาลัยราชภัฏพิบูลสงคราม',
    responsibilities: [
      'ออกแบบและพัฒนาระบบสารสนเทศและนวัตกรรมดิจิทัล',
      'พัฒนา Web Application, Mobile Application และ API',
      'บูรณาการเทคโนโลยี AI และ LLM เข้ากับระบบเพื่อเพิ่มประสิทธิภาพ',
      'ดูแลและพัฒนาโครงสร้างพื้นฐานระบบเครือข่ายและเซิร์ฟเวอร์',
    ],
  },
  {
    period: 'ปี 2556 – 2563',
    role: 'นักวิชาการคอมพิวเตอร์',
    department:
      'งานพัฒนาระบบสารสนเทศ โครงการจัดตั้งศูนย์เทคโนโลยีสารสนเทศ มหาวิทยาลัยราชภัฏพิบูลสงคราม',
    responsibilities: [
      'พัฒนาระบบสารสนเทศและเว็บไซต์ของหน่วยงาน',
      'ดูแลระบบฐานข้อมูลและเซิร์ฟเวอร์',
      'ให้คำปรึกษาและแก้ไขปัญหาด้านเทคโนโลยีสารสนเทศให้กับผู้ใช้งาน',
    ],
  },
];

const CERTIFICATION_GROUPS = [
  {
    group: 'Microsoft Certified Professional',
    items: [
      'Microsoft Certified Solutions Associate: Web Applications Charter Member',
      'Microsoft Certified Solutions Developer: App Builder Charter Member',
      'Microsoft Certified Solutions Developer: Web Applications',
      'Microsoft Certified Professional',
      'Microsoft Specialist: Programming in HTML5 with JavaScript and CSS3',
    ],
  },
  {
    group: 'Microsoft Office Specialist (MOS)',
    items: [
      'Microsoft Office Word 2010 & 2016',
      'Microsoft Office Excel 2010 & 2016',
      'Microsoft Office PowerPoint 2010 & 2016',
    ],
  },
  {
    group: 'Google, MikroTik & Digital Literacy',
    items: [
      'Google Certified Educator Level 1 & Level 2',
      'MikroTik Certified Network Associate (MTCNA)',
      'IC3 Digital Literacy Certification – Global Standard 5',
      'Training: AI & LLM — ผ่านการฝึกอบรมการสร้าง AI ด้วย LLM (Large Language Model)',
    ],
  },
];

const CORE_SKILLS = [
  'Web Development (HTML5, CSS3, JavaScript)',
  'Frontend: ReactJS, React Native, JSX',
  'Backend: NodeJS, PHP, MySQL',
  'RESTful API Development',
  'AI & LLM Integration',
  'Responsive Design & UI/UX',
  'Problem Solving & Debugging',
  'Teamwork & Continuous Learning',
];

const PROGRAMMING_LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'PHP',
  'HTML5',
  'CSS3',
  'SQL',
  'NodeJS',
];

export const DeveloperProfile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [showCvLightbox, setShowCvLightbox] = useState(false);

  return (
    <section id="developer" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
            06. ผู้พัฒนาเว็บไซต์
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            ข้อมูลผู้พัฒนาและผลงานด้านเทคโนโลยีดิจิทัล
          </h2>
          <p className="max-w-2xl text-base text-slate-600 dark:text-slate-300">
            ออกแบบและพัฒนาเพื่อช่วยให้เจ้าของบ้านประเมินความคุ้มค่าโซลาร์รูฟท็อปได้ชัดเจน รวดเร็ว และใช้งานได้สะดวกทุกอุปกรณ์
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCvLightbox(true)}
          className="inline-flex min-h-11 items-center gap-2 self-start whitespace-nowrap shrink-0 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-teal-500 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 lg:self-auto dark:border-slate-700 dark:bg-[#0d2024] dark:text-slate-100 dark:hover:border-teal-400 dark:hover:text-teal-300"
        >
          <Expand className="h-4 w-4" />
          ดูประวัติฉบับเต็ม (CV)
        </button>
      </div>

      {/* Main Profile Split */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left Identity & Contact Panel */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-[#0d2024]">
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <button
                type="button"
                onClick={() => setShowCvLightbox(true)}
                aria-label="เปิดดูภาพประวัติฉบับเต็มของนายวุฒิพงศ์ คงสิบ"
                className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-teal-200 bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-teal-800"
              >
                <img
                  src={CV_IMAGE_PATH}
                  alt="นายวุฒิพงศ์ คงสิบ ผู้พัฒนาเว็บไซต์"
                  referrerPolicy="no-referrer"
                  className="h-full w-full scale-[2.6] object-cover object-[18%_9%] transition-transform duration-200 group-hover:scale-[2.75]"
                />
              </button>
              <div className="min-w-0">
                <h3 className="text-xl font-bold leading-snug text-slate-900 dark:text-white">
                  นายวุฒิพงศ์ คงสิบ
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
                  นักวิชาการคอมพิวเตอร์ ระดับชำนาญการ
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  สถาบันเทคโนโลยีดิจิทัล · มหาวิทยาลัยราชภัฏพิบูลสงคราม
                </p>
              </div>
            </div>

            <blockquote className="border-y border-slate-100 py-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800/80 dark:text-slate-300">
              “มุ่งมั่นพัฒนาเทคโนโลยีดิจิทัลและระบบสารสนเทศให้มีประสิทธิภาพ เพื่อสนับสนุนการทำงานขององค์กรอย่างชาญฉลาด สร้างคุณค่า และต่อยอดนวัตกรรมอย่างยั่งยืน”
            </blockquote>

            {/* Contact Details */}
            <div className="space-y-3 text-sm">
              <a
                href="mailto:woottipong523@psru.ac.th"
                className="flex items-center gap-3 text-slate-700 transition-colors hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300"
              >
                <Mail className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <span className="truncate font-mono text-[13px]">woottipong523@psru.ac.th</span>
              </a>

              <a
                href="tel:0885556340"
                className="flex items-center gap-3 text-slate-700 transition-colors hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300"
              >
                <Smartphone className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span className="font-mono tabular-nums">088-5556340</span>
              </a>

              <a
                href="tel:055267200"
                className="flex items-center gap-3 text-slate-700 transition-colors hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300"
              >
                <Phone className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                <span className="font-mono tabular-nums">055-267200 ต่อ 9415</span>
              </a>

              <a
                href="https://www.youtube.com/@woottipongkongsib1747"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-slate-700 transition-colors hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-300"
              >
                <Youtube className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                <span className="truncate font-mono text-[13px]">@woottipongkongsib1747</span>
              </a>

              <div className="flex items-start gap-3 text-slate-600 dark:text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                <span className="leading-relaxed">
                  156 หมู่ 5 ต.พลายชุมพล อ.เมือง จ.พิษณุโลก 65000
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              ภาษาโปรแกรมที่ใช้พัฒนา
            </p>
            <p className="mt-1.5 font-mono text-xs leading-relaxed text-teal-800 dark:text-teal-300">
              {PROGRAMMING_LANGUAGES.join(' · ')}
            </p>
          </div>
        </div>

        {/* Right Interactive Tabbed Showcase */}
        <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 lg:col-span-8 dark:border-slate-800 dark:bg-[#0d2024]">
          {/* Segmented Tab Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950/60">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Code2 className="h-4 w-4" />
                ผลงานเด่น
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('experience')}
                className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'experience'
                    ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Briefcase className="h-4 w-4" />
                ประสบการณ์ทำงาน
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('certifications')}
                className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'certifications'
                    ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Award className="h-4 w-4" />
                ใบรับรองและทักษะ
              </button>
            </div>

            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              ประสบการณ์กว่า 12 ปี (พ.ศ. 2556 – ปัจจุบัน)
            </span>
          </div>

          {/* Tab Panel Content */}
          <div className="mt-5 flex-1">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {PROJECT_HIGHLIGHTS.map((project) => {
                    const Icon = project.icon;
                    return (
                      <div
                        key={project.title}
                        className="rounded-2xl bg-slate-50/90 p-5 dark:bg-slate-900/60"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h4 className="mt-3 text-base font-semibold leading-snug text-slate-900 dark:text-white">
                          {project.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {project.description}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 pt-5 dark:border-slate-800/80">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    ความเชี่ยวชาญหลัก (Core Skills)
                  </h4>
                  <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                    {CORE_SKILLS.map((skill) => (
                      <li key={skill} className="leading-relaxed">
                        · {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {EXPERIENCE_LIST.map((exp, idx) => (
                  <div key={exp.period} className={idx === 0 ? 'pb-6' : 'pt-6'}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                        {exp.role}
                      </h4>
                      <span className="font-mono text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                        {exp.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                      {exp.department}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {exp.responsibilities.map((item) => (
                        <li key={item} className="leading-relaxed">
                          · {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'certifications' && (
              <div className="space-y-6">
                {CERTIFICATION_GROUPS.map((group, idx) => (
                  <div
                    key={group.group}
                    className={idx > 0 ? 'border-t border-slate-100 pt-5 dark:border-slate-800/80' : ''}
                  >
                    <h4 className="text-base font-bold text-teal-700 dark:text-teal-400">
                      {group.group}
                    </h4>
                    <ul className="mt-2.5 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-300">
                      {group.items.map((cert) => (
                        <li key={cert} className="leading-relaxed">
                          · {cert}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full CV Image Lightbox Modal */}
      {showCvLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs sm:p-6 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="ประวัติผู้พัฒนาเว็บไซต์ฉบับเต็ม"
          onClick={() => setShowCvLightbox(false)}
        >
          <div
            className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0d2024]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  นายวุฒิพงศ์ คงสิบ — ประวัติฉบับเต็ม (CV)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  นักวิชาการคอมพิวเตอร์ ระดับชำนาญการ · มหาวิทยาลัยราชภัฏพิบูลสงคราม
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCvLightbox(false)}
                aria-label="ปิดหน้าต่างประวัติ"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 dark:bg-slate-950/70">
              <img
                src={CV_IMAGE_PATH}
                alt="ประวัติฉบับเต็ม (CV) ของนายวุฒิพงศ์ คงสิบ"
                referrerPolicy="no-referrer"
                className="mx-auto w-full max-w-[680px] rounded-xl shadow-md"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
