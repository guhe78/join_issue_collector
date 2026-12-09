document.getElementById("request-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("http://192.168.178.54:5678/webhook-test/join_issue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      form.style.display = "none";
      document.getElementById("erfolgsmeldung").style.display = "block";

      setTimeout(() => {
        window.location.href = "/";
      }, 3000);
    } else {
      alert("Fehler beim Senden der Daten.");
    }
  } catch (error) {
    alert("Verbindungsfehler zu n8n.");
  }
});
