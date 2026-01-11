// ------------------------------
// Initialize TeachFlow data if it doesn't exist
// ------------------------------
if (!localStorage.getItem("teachflow")) {
  const teachflowData = {
    lesson: "",
    differentiatedLessons: {
      starter: "",
      onLevel: "",
      advanced: ""
    },
    groups: {
      A: [],
      B: [],
      C: []
    },
    isDemo: false // <-- demo flag
  };

  localStorage.setItem("teachflow", JSON.stringify(teachflowData));
}

// ------------------------------
// Pre-fill lesson form only if Try Demo was clicked
// ------------------------------
const teachflowData = JSON.parse(localStorage.getItem("teachflow")) || { groups: { A: [], B: [], C: [] }, isDemo: false };

if (teachflowData.lesson && teachflowData.isDemo && document.getElementById("lessonForm")) {
  document.getElementById("lessonTitle").value = teachflowData.lesson.title || "";
  document.getElementById("subject").value = teachflowData.lesson.subject || "Math";
  document.getElementById("grade").value = teachflowData.lesson.grade || "6";
  document.getElementById("lessonContent").value = teachflowData.lesson.content || "";
}

// ------------------------------
// Save lesson to localStorage when form is submitted
// ------------------------------
const lessonForm = document.getElementById("lessonForm");

if (lessonForm) {
  lessonForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const lessonTitle = document.getElementById("lessonTitle").value;
    const subject = document.getElementById("subject").value;
    const grade = document.getElementById("grade").value;
    const lessonContent = document.getElementById("lessonContent").value;

    // Update TeachFlow data in localStorage
    const teachflowData = JSON.parse(localStorage.getItem("teachflow"));
    teachflowData.lesson = {
      title: lessonTitle,
      subject: subject,
      grade: grade,
      content: lessonContent
    };

    // Clear demo flag so future visits don't auto-fill
    teachflowData.isDemo = false;

    localStorage.setItem("teachflow", JSON.stringify(teachflowData));

    // Redirect to output page
    window.location.href = "output.html";
  });
}

// ------------------------------
// Differentiation Logic (output.html)
// ------------------------------
function generateDifferentiatedLessons(content, subject = "") {
  const isMath = subject.toLowerCase() === "math";
  const isReading = subject.toLowerCase() === "english" || subject.toLowerCase() === "reading";
  const isScience = subject.toLowerCase() === "science";

  let starterTip = "Use visuals and guided practice.";
  let onLevelTip = "Model examples and allow independent practice.";
  let advancedTip = "Add extension or challenge activities.";

  if (isMath) {
    starterTip = "Use visuals or worked examples.";
    onLevelTip = "Model problems, then assign independent practice.";
    advancedTip = "Add multi-step or word problems.";
  } else if (isReading) {
    starterTip = "Pre-teach vocabulary and read together.";
    onLevelTip = "Students read independently and answer questions.";
    advancedTip = "Analyze theme, author’s craft, or deeper meaning.";
  } else if (isScience) {
    starterTip = "Pre-teach vocabulary and use diagrams.";
    onLevelTip = "Explain concepts, then apply them.";
    advancedTip = "Apply concepts to experiments or real-world cases.";
  }

  return {
    starter: 
`Starter Focus:
• Simplify instructions
• ${starterTip}
• Check understanding frequently`,

    onLevel: 
`On-Level Focus:
• Teach the lesson as written
• ${onLevelTip}
• Monitor student progress`,

    advanced: 
`Advanced Focus:
• Extend learning beyond the core task
• ${advancedTip}
• Encourage explanation and reasoning`
  };
}


// Populate cards
if (teachflowData.lesson && document.getElementById("starterContent")) {
  const diffLessons = generateDifferentiatedLessons(
    teachflowData.lesson.content,
    teachflowData.lesson.subject
  );

  document.getElementById("starterContent").textContent = diffLessons.starter;
  document.getElementById("onLevelContent").textContent = diffLessons.onLevel;
  document.getElementById("advancedContent").textContent = diffLessons.advanced;

  // Save differentiated lessons to localStorage
  teachflowData.differentiatedLessons = diffLessons;
  localStorage.setItem("teachflow", JSON.stringify(teachflowData));
}

// ------------------------------
// Assign to group
// ------------------------------
function assignGroup(group) {
  const data = JSON.parse(localStorage.getItem("teachflow"));
  const lesson = data.differentiatedLessons[group === 'A' ? 'starter' : group === 'B' ? 'onLevel' : 'advanced'];

  data.groups[group].push(lesson);
  localStorage.setItem("teachflow", JSON.stringify(data));

  alert(`Lesson assigned to Group ${group}`);
}

// ------------------------------
// ------------------------------
// Populate Classroom Dashboard with only the most recent lesson per group
// ------------------------------
if (document.getElementById("groupAList")) {
  function populateGroup(groupId, lessons) {
    const container = document.getElementById(groupId);
    container.innerHTML = ""; // Clear existing content

    if (lessons.length === 0) return; // nothing to show

    // Show only the last assigned lesson
    const lesson = lessons[lessons.length - 1];

    const div = document.createElement("div");
    div.className = "lesson-item";
    div.textContent = lesson;
    container.appendChild(div);
  }

  // Helper to populate all groups
  function populateAllGroups() {
    const data = JSON.parse(localStorage.getItem("teachflow"));
    populateGroup("groupAList", data.groups.A);
    populateGroup("groupBList", data.groups.B);
    populateGroup("groupCList", data.groups.C);
  }

  // Initial population
  populateAllGroups();
}


// ------------------------------
// Try Demo Lesson (6th Grade Math) for landing page
// ------------------------------
const demoLessonForInput = {
  title: "Fractions: Adding and Subtracting",
  subject: "Math",
  grade: "6",
  content: `Objective: Students will learn how to add and subtract fractions with unlike denominators.

Introduction: Fractions represent parts of a whole. To add or subtract fractions, the denominators must be the same.

Steps:
1. Find the least common denominator (LCD) of the fractions.
2. Rewrite each fraction with the LCD as the new denominator.
3. Add or subtract the numerators. Keep the denominator the same.
4. Simplify the resulting fraction if possible.

Example:
Add 2/3 + 3/4
- LCD of 3 and 4 is 12
- Convert fractions: 2/3 = 8/12, 3/4 = 9/12
- Add: 8/12 + 9/12 = 17/12 → 1 5/12

Activity: Solve these:
1. 1/2 + 3/8
2. 5/6 – 1/4
3. 2/5 + 3/10`
};

// ------------------------------
// Try Demo Button Handler
// ------------------------------
const demoBtn = document.getElementById("demoButton");
if (demoBtn) {
  demoBtn.addEventListener("click", function(e) {
    e.preventDefault();

    let teachflowData = JSON.parse(localStorage.getItem("teachflow")) || { groups: { A: [], B: [], C: [] } };

    // Save demo lesson AND mark it as demo
    teachflowData.lesson = demoLessonForInput;
    teachflowData.isDemo = true; // <-- mark as demo
    localStorage.setItem("teachflow", JSON.stringify(teachflowData));

    // Redirect to lesson page
    window.location.href = "lesson.html";
  });
}

// ------------------------------
// Clear pre-fill when clicking New Lesson
// ------------------------------
const newLessonBtn = document.getElementById("newLessonBtn");
if (newLessonBtn) {
  newLessonBtn.addEventListener("click", function() {
    const teachflowData = JSON.parse(localStorage.getItem("teachflow")) || { groups: { A: [], B: [], C: [] } };
    teachflowData.isDemo = false; // <-- ensures no pre-fill
    localStorage.setItem("teachflow", JSON.stringify(teachflowData));
  });
}

// ------------------------------
// Clear pre-fill when clicking Get Started
// ------------------------------
const getStartedBtn = document.getElementById("getStartedBtn");
if (getStartedBtn) {
  getStartedBtn.addEventListener("click", function() {
    const teachflowData = JSON.parse(localStorage.getItem("teachflow")) || { groups: { A: [], B: [], C: [] } };
    teachflowData.isDemo = false; // <-- ensures no pre-fill
    localStorage.setItem("teachflow", JSON.stringify(teachflowData));
  });
}

function resetTeachFlow() {
  localStorage.removeItem("teachflow");
  location.reload();
}
