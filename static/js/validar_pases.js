(() => {
  const video = document.getElementById("qrVideo");
  const placeholder = document.getElementById("cameraPlaceholder");
  const startButton = document.getElementById("startCamera");
  const stopButton = document.getElementById("stopCamera");
  const form = document.getElementById("manualPassForm");
  const input = document.getElementById("passCode");
  const csrf = document.getElementById("csrfToken");
  const resultBox = document.getElementById("validationResult");
  const scanNext = document.getElementById("scanNext");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  let stream = null;
  let scanning = false;
  let locked = false;

  function showResult(kind, title, message, folio) {
    resultBox.className = `alert mt-3 mb-0 ${kind}`;
    resultBox.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = title;
    const text = document.createElement("div");
    text.textContent = message;
    resultBox.append(strong, text);
    if (folio) {
      const code = document.createElement("code");
      code.className = "d-block mt-2";
      code.textContent = folio;
      resultBox.append(code);
    }
  }

  async function validarCodigo(codigo) {
    if (!codigo || locked) return;
    locked = true;
    scanNext.disabled = false;
    try {
      const response = await fetch("/api/admin/pases/validar", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrf.value
        },
        body: JSON.stringify({ codigo })
      });
      const data = await response.json();
      if (response.ok && data.ok) {
        showResult("alert-success", "ACEPTADO", data.mensaje, data.folio);
      } else if (response.status === 400 || response.status >= 500) {
        showResult("alert-warning", "REVISAR", data.mensaje || "Comprueba la conexión y vuelve a intentarlo.", data.folio);
      } else {
        showResult("alert-danger", "RECHAZADO", data.mensaje || "El pase no es válido.", data.folio);
      }
    } catch (error) {
      showResult("alert-warning", "REVISAR", "No se pudo contactar con la API. Comprueba internet y vuelve a intentar.");
    }
  }

  function detenerCamara() {
    scanning = false;
    if (stream) stream.getTracks().forEach((track) => track.stop());
    stream = null;
    video.pause();
    video.srcObject = null;
    video.classList.remove("is-visible");
    placeholder.hidden = false;
    startButton.disabled = false;
    stopButton.disabled = true;
  }

  function leerFotograma() {
    if (!scanning || locked) return;
    if (video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = context.getImageData(0, 0, canvas.width, canvas.height);
      if (window.jsQR) {
        const found = window.jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "attemptBoth" });
        if (found && found.data) {
          detenerCamara();
          validarCodigo(found.data);
          return;
        }
      }
    }
    if (scanning) window.setTimeout(() => requestAnimationFrame(leerFotograma), 180);
  }

  async function iniciarCamara() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showResult("alert-warning", "REVISAR", "La cámara no está disponible. Escribe el folio manualmente.");
      return;
    }
    if (!window.isSecureContext) {
      showResult("alert-warning", "REVISAR", "La cámara requiere HTTPS. Abre la tienda desde su enlace de Render.");
      return;
    }
    if (!window.jsQR) {
      showResult("alert-warning", "REVISAR", "No se cargó el lector QR. Puedes validar escribiendo el folio.");
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      video.srcObject = stream;
      await video.play();
      video.classList.add("is-visible");
      placeholder.hidden = true;
      scanning = true;
      startButton.disabled = true;
      stopButton.disabled = false;
      requestAnimationFrame(leerFotograma);
    } catch (error) {
      detenerCamara();
      showResult("alert-warning", "REVISAR", "No se pudo abrir la cámara. Permite el acceso o escribe el folio manualmente.");
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    validarCodigo(input.value.trim());
  });
  startButton.addEventListener("click", iniciarCamara);
  stopButton.addEventListener("click", detenerCamara);
  scanNext.addEventListener("click", () => {
    locked = false;
    scanNext.disabled = true;
    input.value = "";
    showResult("alert-secondary", "LISTO", "Escribe o escanea el siguiente pase.");
  });
  window.addEventListener("pagehide", detenerCamara);
})();
