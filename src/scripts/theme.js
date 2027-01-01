const root = document.documentElement;

const themeButton = document.querySelector('#theme');
const labelTheme = () => {
  themeButton.textContent = root.dataset.theme === 'dark' ? 'Day dive' : 'Night dive';
};
themeButton.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', root.dataset.theme);
  labelTheme();
  dispatchEvent(new Event('themechange'));
};
labelTheme();
