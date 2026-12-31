// Official UMaT Academic Structure (Main Campus Tarkwa + Essikado Campus)
// 5 Faculties + 2 Specialized Schools

export const UMAT_FACULTIES: Record<string, string[]> = {
  "Faculty of Mining and Minerals Technology (FMMT)": [
    "BSc Mining Engineering",
    "BSc Minerals Engineering",
  ],
  "Faculty of Engineering (FoE)": [
    "BSc Mechanical Engineering",
    "BSc Electrical and Electronic Engineering",
    "BSc Renewable Energy Engineering",
    "BSc Telecommunication Engineering",
    "Technical Diploma (Engineering)",
  ],
  "Faculty of Geosciences and Environmental Studies (FGES)": [
    "BSc Geomatic Engineering",
    "BSc Geological Engineering",
    "BSc Environmental and Safety Engineering",
    "BSc Spatial Planning",
    "BSc Land Administration",
    "Diploma in General Drilling",
  ],
  "Faculty of Computing and Mathematical Sciences (FCMS)": [
    "BSc Computer Science",
    "BSc Cyber Security",
    "BSc Robotics and AI",
    "BSc Mathematics",
    "BSc Information Systems",
    "BSc Statistical Data Science",
  ],
  "Faculty of Integrated Management Science (FIMS)": [
    "BSc Logistics and Transport",
    "BSc Economics",
    "BSc Finance and Data Science",
  ],
  "School of Petroleum Studies (SPeS)": [
    "BSc Petroleum Engineering",
    "BSc Natural Gas Engineering",
    "BSc Petroleum Geosciences",
    "BSc Refining and Petrochemical Engineering",
    "BSc Chemical Engineering",
  ],
  "School of Railways and Infrastructure Development (Essikado)": [
    "BSc Computer Science",
    "BSc Electrical and Electronic Engineering",
  ],
};

export const UMAT_DEPARTMENTS: Record<string, string[]> = {
  "Faculty of Mining and Minerals Technology (FMMT)": [
    "Mining Engineering",
    "Minerals Engineering",
  ],
  "Faculty of Engineering (FoE)": [
    "Mechanical Engineering",
    "Electrical and Electronic Engineering",
    "Renewable Energy Engineering",
  ],
  "Faculty of Geosciences and Environmental Studies (FGES)": [
    "Geological Engineering",
    "Geomatic Engineering",
    "Environmental and Safety Engineering",
  ],
  "Faculty of Computing and Mathematical Sciences (FCMS)": [
    "Computer Science and Mathematics",
    "Cyber Security and Information Systems",
  ],
  "Faculty of Integrated Management Science (FIMS)": [
    "Technical Communication",
    "Management Studies",
  ],
  "School of Petroleum Studies (SPeS)": ["Petroleum Studies"],
  "School of Railways and Infrastructure Development (Essikado)": [
    "Railways & Infrastructure Engineering",
  ],
};

export const FACULTY_NAMES = Object.keys(UMAT_FACULTIES);
export const ALL_PROGRAMS = Array.from(
  new Set(Object.values(UMAT_FACULTIES).flat())
);
export const ACADEMIC_LEVELS = ["100", "200", "300", "400"] as const;
export const GENDERS = ["Male", "Female", "Prefer not to say"] as const;

export const QUIZ_COURSES = [
  "Academic Writing",
  "Applied Electricity",
  "Basic French I",
  "Basic French II",
  "Basic Mechanics",
  "Cloud Computing",
  "Communication Skills",
  "Computer Architecture and Organisation",
  "Computer Programming",
  "Computing Technology",
  "Cyber Security Techniques and Tools",
  "Development Policy and Programming",
  "Differential Equations",
  "Digital Forensics",
  "Discrete Mathematics",
  "Economics of Development",
  "Electrical Engineering Drawing",
  "Elements of Mining",
  "Engineering Physics",
  "Engineering Technology",
  "Environmental and Natural Resource Management",
  "French",
  "Fundamentals of Cybersecurity",
  "General Psychology",
  "Graph Theory and Networks in Spatial Analysis",
  "ICT",
  "Incident Handling and Response",
  "Inorganic Chemistry",
  "Introduction to Computing",
  "Land Economics",
  "Linear Algebra",
  "Linear Algebra and Trigonometry",
  "Local Government System in Ghana",
  "Mobile Application Development",
  "Multi Media Systems and Design",
  "Physical and Structural Geology",
  "Population Geography",
  "Principles of Environmental Engineering",
  "Principles of Photogrammetry and Remote Sensing",
  "Principles of Valuation",
  "Probability and Statistics",
  "Programming",
  "Software Defined Security",
  "Spatial Innovation and Development Strategies",
  "Spatial Organisation and Regional Planning",
  "Spatial Planning Systems",
  "Special-Purpose Spatial Plans",
  "Technical Drawing",
] as const;
