// The theme the reader chose, before the page is drawn. Without a choice, the system decides, in the style sheet.
try {
  var theme = localStorage.getItem("theme");
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
} catch (error) {
  // No storage: the system decides.
}
