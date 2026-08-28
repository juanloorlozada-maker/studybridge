const STORAGE_KEY = "studybridge_tasks";

let tasks = JSON.parse(
  localStorage.getItem(STORAGE_KEY)
) || [

  {
    id: 1,
    name: "Complete Business case study",
    subject: "Business",
    date: addDays(2),
    done: false
  },

  {
    id: 2,
    name: "Review Economics notes",
    subject: "Economics",
    date: addDays(4),
    done: false
  },

  {
    id: 3,
    name: "Read English assignment",
    subject: "English",
    date: addDays(6),
    done: false
  },

  {
    id: 4,
    name: "Submit Math practice",
    subject: "Mathematics",
    date: addDays(-1),
    done: true
  }

];


let currentFilter = "all";


/* DATE HELPERS */

function addDays(number) {

  const date = new Date();

  date.setDate(
    date.getDate() + number
  );

  return date.toISOString().slice(0, 10);
}


function formatDate(dateString) {

  const date = new Date(
    dateString + "T12:00:00"
  );

  return date.toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric"
    }
  );
}


/* STORAGE */

function saveTasks() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(tasks)
  );
}


/* ESCAPE HTML */

function escapeHTML(text) {

  return text.replace(
    /[&<>"']/g,

    character => {

      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      };

      return entities[character];

    }
  );
}


/* TASK HTML */

function createTaskHTML(task) {

  return `

    <div class="task ${task.done ? "done" : ""}">

      <button
        class="check"
        data-id="${task.id}"
      >
        ${task.done ? "✓" : ""}
      </button>


      <div class="task-info">

        <strong>
          ${escapeHTML(task.name)}
        </strong>

        <small>
          ${escapeHTML(task.subject)}
        </small>

      </div>


      <span class="due">
        ${formatDate(task.date)}
      </span>

    </div>

  `;
}


/* RENDER */

function render() {

  const openTasks =
    tasks.filter(task => !task.done).length;

  const completedTasks =
    tasks.filter(task => task.done).length;


  const soonTasks =
    tasks.filter(task => {

      if (task.done) return false;

      const due =
        new Date(task.date + "T23:59:59");

      const now = new Date();

      const difference =
        due - now;

      return (
        difference >= 0 &&
        difference < 4 * 86400000
      );

    }).length;


  const progress =
    tasks.length === 0
      ? 0
      : Math.round(
          completedTasks /
          tasks.length *
          100
        );


  document.getElementById(
    "open-count"
  ).textContent = openTasks;


  document.getElementById(
    "done-count"
  ).textContent = completedTasks;


  document.getElementById(
    "soon-count"
  ).textContent = soonTasks;


  document.getElementById(
    "progress"
  ).textContent = progress + "%";


  renderTaskList();

  renderUpcoming();

  attachTaskButtons();
}


/* TASK LIST */

function renderTaskList() {

  let filteredTasks = tasks.filter(task => {

    if (currentFilter === "open") {
      return !task.done;
    }

    if (currentFilter === "done") {
      return task.done;
    }

    return true;

  });


  const container =
    document.getElementById("task-list");


  if (filteredTasks.length === 0) {

    container.innerHTML = `
      <p style="color:#929aaa;font-size:13px;padding:20px 0">
        No tasks in this view.
      </p>
    `;

    return;
  }


  container.innerHTML =
    filteredTasks
      .map(createTaskHTML)
      .join("");
}


/* UPCOMING */

function renderUpcoming() {

  const upcoming =
    tasks
      .filter(task => !task.done)
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date)
      )
      .slice(0, 4);


  const container =
    document.getElementById("upcoming");


  if (upcoming.length === 0) {

    container.innerHTML = `
      <p style="color:#929aaa;font-size:13px;padding:15px 0">
        You are all caught up.
      </p>
    `;

    return;
  }


  container.innerHTML =
    upcoming
      .map(createTaskHTML)
      .join("");
}


/* COMPLETE TASK */

function attachTaskButtons() {

  document
    .querySelectorAll(".check")
    .forEach(button => {

      button.onclick = () => {

        const id =
          Number(button.dataset.id);


        const task =
          tasks.find(
            item => item.id === id
          );


        if (!task) return;


        task.done = !task.done;


        saveTasks();

        render();

      };

    });

}


/* NAVIGATION */

function showSection(sectionId) {

  document
    .querySelectorAll(".section")
    .forEach(section => {

      section.classList.toggle(
        "active",
        section.id === sectionId
      );

    });


  document
    .querySelectorAll(".nav-btn")
    .forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.section === sectionId
      );

    });


  const titles = {

    dashboard: "Good afternoon 👋",

    tasks: "My tasks",

    resources: "Study resources"

  };


  document.getElementById(
    "page-title"
  ).textContent =
    titles[sectionId];

}


/* NAV BUTTONS */

document
  .querySelectorAll(".nav-btn")
  .forEach(button => {

    button.onclick = () => {

      showSection(
        button.dataset.section
      );

    };

  });


/* VIEW ALL */

document
  .querySelectorAll("[data-go]")
  .forEach(button => {

    button.onclick = () => {

      showSection(
        button.dataset.go
      );

    };

  });


/* FILTERS */

document
  .querySelectorAll(".filter")
  .forEach(button => {

    button.onclick = () => {

      currentFilter =
        button.dataset.filter;


      document
        .querySelectorAll(".filter")
        .forEach(item =>
          item.classList.remove("active")
        );


      button.classList.add("active");


      render();

    };

  });


/* DIALOG */

const dialog =
  document.getElementById("task-dialog");


document.getElementById(
  "add-task"
).onclick = () => {

  dialog.showModal();

};


document.getElementById(
  "hero-add"
).onclick = () => {

  dialog.showModal();

};


document.getElementById(
  "close-dialog"
).onclick = () => {

  dialog.close();

};


document.getElementById(
  "cancel-dialog"
).onclick = () => {

  dialog.close();

};


/* ADD TASK */

document.getElementById(
  "task-form"
).onsubmit = event => {

  event.preventDefault();


  const name =
    document.getElementById(
      "task-name"
    ).value.trim();


  const subject =
    document.getElementById(
      "task-subject"
    ).value.trim();


  const date =
    document.getElementById(
      "task-date"
    ).value;


  tasks.push({

    id: Date.now(),

    name,

    subject,

    date,

    done: false

  });


  saveTasks();

  event.target.reset();

  dialog.close();

  render();

  showSection("tasks");

};


/* TODAY */

document.getElementById(
  "today"
).textContent =
  new Date().toLocaleDateString(
    undefined,
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    }
  );


/* INITIAL RENDER */

render();
