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

// Typeable dropdown: the arrow shows every option, typing filters them, any other text is kept.
function setupCourseSearch(input, list) {
  const all = Object.values(KNUST_PROGRAMMES).flat();
  let active = -1;

  input.placeholder = "Type to search, or enter your own";
  input.autocomplete = "off";
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-label", "Course or subject");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", list.id);
  list.setAttribute("role", "listbox");

  // Put an arrow inside the box and the list right under it.
  const combo = document.createElement("div");
  combo.className = "combo";
  const arrow = document.createElement("button");
  arrow.type = "button";
  arrow.className = "arrow";
  arrow.textContent = "▾";
  arrow.tabIndex = -1;
  arrow.setAttribute("aria-label", "Show all programmes");
  input.replaceWith(combo);
  combo.append(input, arrow, list);

  const close = () => {
    list.hidden = true;
    active = -1;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  };
  const choose = text => { input.value = text; close(); };

  const open = filter => {
    const words = filter ? input.value.toLowerCase().split(/\s+/).filter(Boolean) : [];
    const matches = all.filter(p => words.every(w => p.toLowerCase().includes(w)));
    list.replaceChildren(...matches.map((p, i) => {
      const item = document.createElement("li");
      item.id = `${list.id}-${i}`;
      item.textContent = p;
      item.setAttribute("role", "option");
      item.addEventListener("mousedown", e => e.preventDefault()); // keep focus in the box
      item.addEventListener("click", e => { e.preventDefault(); choose(p); });
      return item;
    }));
    active = -1;
    input.removeAttribute("aria-activedescendant");
    list.hidden = !matches.length;
    input.setAttribute("aria-expanded", String(!list.hidden));
  };

  input.addEventListener("input", () => open(true));
  input.addEventListener("focus", () => open(false));
  input.addEventListener("click", () => open(false));
  arrow.addEventListener("mousedown", e => e.preventDefault());
  arrow.addEventListener("click", e => {
    e.preventDefault();
    if (!list.hidden) return close();
    input.focus();
    open(false);
  });
  input.addEventListener("blur", close);
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (list.hidden) open(false);
      const n = list.children.length;
      if (!n) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      active = active < 0 ? (step > 0 ? 0 : n - 1) : (active + step + n) % n;
      [...list.children].forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
      input.setAttribute("aria-activedescendant", list.children[active].id);
      list.children[active].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && !list.hidden && active >= 0) {
      e.preventDefault();
      choose(list.children[active].textContent);
    } else if (e.key === "Escape" && !list.hidden) {
      e.preventDefault();
      e.stopPropagation(); // close only the list, not the panel
      close();
    }
  });
  close();
  return () => input.value.trim();
}
