// Login logic. There is NO real authentication yet — this simply records
// a username in sessionStorage and forwards to the dashboard. Replace this
// with a real auth flow (token request, etc.) when you add a backend login.

(function () {
  const usernameEl = document.getElementById("username");
  const passwordEl = document.getElementById("password");
  const loginBtn = document.getElementById("loginBtn");
  const toast = document.getElementById("toast");

  function showToast(message, isError) {
    toast.textContent = message;
    toast.className = isError ? "show error" : "show";
    setTimeout(() => (toast.className = ""), 2200);
  }

  function login() {
    const username = usernameEl.value.trim();
    if (!username) {
      showToast("Please enter a username", true);
      usernameEl.focus();
      return;
    }
    sessionStorage.setItem("username", username);
    window.location.href = "dashboard.html";
  }

  loginBtn.addEventListener("click", login);

  // Allow pressing Enter to sign in.
  [usernameEl, passwordEl].forEach((el) =>
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter") login();
    })
  );
})();
