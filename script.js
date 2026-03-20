const themeToggle = document.getElementById("theme-toggle");
const root = document.documentElement;
const yearNode = document.getElementById("year");

function applyTheme(theme) {
  if (theme === "dark") {
    root.setAttribute("data-theme", "dark");
    themeToggle.textContent = "☀️";
    localStorage.setItem("theme", "dark");
    return;
  }

  root.removeAttribute("data-theme");
  themeToggle.textContent = "🌙";
  localStorage.setItem("theme", "light");
}

const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  applyTheme(savedTheme);
}

themeToggle.addEventListener("click", () => {
  const isDark = root.getAttribute("data-theme") === "dark";
  applyTheme(isDark ? "light" : "dark");
});

yearNode.textContent = new Date().getFullYear();
