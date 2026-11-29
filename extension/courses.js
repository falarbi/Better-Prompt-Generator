// KNUST undergraduate programmes, from the 2026/2027 admissions announcement on knust.edu.gh.
const KNUST_PROGRAMMES = {
  "Agriculture and Natural Resources": [
    "BSc. Agriculture",
    "BSc. Natural Resources Management",
    "BSc. Landscape Design and Management",
    "BSc. Agricultural Biotechnology",
    "BSc. Agribusiness Management",
    "BSc. Forest Resources Technology",
    "BSc. Packaging Technology",
    "BSc. Aquaculture & Water Resources Management"
  ],
  "Humanities and Social Sciences": [
    "BA. Akan Language and Culture",
    "BA. Economics",
    "BA. English",
    "BA. French and Francophone Studies",
    "BA. Geography and Rural Development",
    "BA. History",
    "BA. Linguistics",
    "BA. Media and Communication Studies",
    "BA. Political Studies",
    "Bachelor of Public Administration",
    "BA. Religion and Human Development",
    "BA. Sociology",
    "BA. Social Work",
    "BSc. Business Administration (Human Resource Management/Management)",
    "BSc. Business Administration (Marketing/International Business)",
    "BSc. Business Administration (Accounting/Banking and Finance)",
    "BSc. Business Administration (Logistics and Supply Chain Management/Business Information Technology)",
    "BSc. Hospitality and Tourism Management",
    "LLB (Law)"
  ],
  "Engineering": [
    "BSc. Agricultural Engineering",
    "BSc. Chemical Engineering",
    "BSc. Civil Engineering",
    "BSc. Geomatic Engineering",
    "BSc. Materials Engineering",
    "BSc. Mechanical Engineering",
    "BSc. Electrical & Electronic Engineering",
    "BSc. Computer Engineering",
    "BSc. Aerospace Engineering",
    "BSc. Petroleum Engineering",
    "BSc. Telecommunication Engineering",
    "BSc. Geological Engineering",
    "BSc. Biomedical Engineering",
    "BSc. Petrochemical Engineering",
    "BSc. Metallurgical Engineering",
    "BSc. Automobile Engineering",
    "BSc. Industrial Engineering",
    "BSc. Marine Engineering"
  ],
  "Art and Built Environment": [
    "BSc. Architecture",
    "BSc. Construction Technology & Management",
    "BSc. Quantity Surveying & Construction Economics",
    "BSc. Development Planning",
    "BSc. Human Settlement Planning",
    "BSc. Land Economy",
    "BSc. Real Estate",
    "BFA. Fine Art and Curatorial Practice",
    "BA. Communication Design (Graphic Design)",
    "BSc. Fashion Design",
    "BSc. Textile Design and Technology",
    "BFA. Ceramics",
    "BSc. Ceramic Technology",
    "BSc. Metal Product Design and Technology",
    "BA. Integrated Rural Art and Industry",
    "BA. Publishing Studies",
    "B.Ed. Junior High School Education",
    "B.Ed. Chemistry",
    "B.Ed. Biology",
    "B.Ed. Mathematics",
    "B.Ed. Physics",
    "B.Ed. STEM (Aviation and Aerospace)",
    "B.Ed. STEM (Manufacturing)",
    "B.Ed. STEM (Robotics)",
    "B.Ed. STEM (Biomedical Science)",
    "B.Ed. Art and Design Technology",
    "B.Ed. ICT"
  ],
  "Science": [
    "BSc. Biochemistry",
    "BSc. Food Science and Technology",
    "BSc. Human Nutrition",
    "BSc. Dietetics",
    "BSc. Biological Sciences",
    "BSc. Environmental Science",
    "BSc. Chemistry",
    "BSc. Science Laboratory Technology",
    "BSc. Computer Science",
    "BSc. Information Technology",
    "BSc. Mathematics",
    "BSc. Statistics",
    "BSc. Physics",
    "BSc. Actuarial Science",
    "Doctor of Optometry (OD)",
    "BSc. Meteorology and Climate Science"
  ],
  "Health Sciences": [
    "Doctor of Pharmacy (Pharm D)",
    "BSc. Herbal Medicine",
    "BSc. Human Biology (Medicine)",
    "BSc. Medical Laboratory Science",
    "BSc. Physiotherapy and Sports Science",
    "BSc. Medical Imaging",
    "BSc. Nursing",
    "BSc. Midwifery",
    "Bachelor of Dental Surgery",
    "Doctor of Veterinary Medicine (DVM)",
    "BSc. Disability & Rehabilitation Studies"
  ],
  "Obuasi Campus (additional)": [
    "BSc. Medical Laboratory Technology"
  ]
};

// Fills the dropdown and lets the button switch between the list and typing.
function setupCoursePicker(select, input, button) {
  select.add(new Option("Select your programme (optional)", ""));
  for (const [college, programmes] of Object.entries(KNUST_PROGRAMMES)) {
    const group = document.createElement("optgroup");
    group.label = college;
    group.append(...programmes.map(p => new Option(p, p)));
    select.append(group);
  }
  input.placeholder = "Type your course or subject";
  input.setAttribute("aria-label", "Your own course or subject");
  select.setAttribute("aria-label", "KNUST programme");
  const show = typing => {
    input.hidden = !typing;
    select.hidden = typing;
    input.style.display = typing ? "block" : "none";
    select.style.display = typing ? "none" : "block";
    button.textContent = typing ? "Back to list" : "Type my own";
  };
  button.addEventListener("click", () => { show(input.hidden); (input.hidden ? select : input).focus(); });
  show(false);
  return () => (input.hidden ? select.value : input.value.trim());
}
