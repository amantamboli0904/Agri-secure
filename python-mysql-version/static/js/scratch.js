document.addEventListener("DOMContentLoaded", () => {
  // Password visibility toggle buttons
  document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-pw");
      const input = document.getElementById(targetId);
      if (!input) return;
      const isPassword = input.getAttribute("type") === "password";
      input.setAttribute("type", isPassword ? "text" : "password");
      btn.textContent = isPassword ? "Hide" : "Show";
    });
  });

  // HTML5 Canvas Scratch Foil Widget
  const canvas = document.getElementById("scratch-foil-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const scratchInput = document.getElementById("scratch_code_input");
    const revealBtn = document.getElementById("reveal-demo-code-btn");
    const demoCode = canvas.getAttribute("data-demo-code") || "";

    function paintFoil() {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SCRATCH HERE TO REVEAL CODE", canvas.width / 2, canvas.height / 2 + 5);
    }

    paintFoil();

    let drawing = false;
    function scratchAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    canvas.addEventListener("mousedown", (e) => {
      drawing = true;
      scratchAt(e.clientX, e.clientY);
    });
    window.addEventListener("mouseup", () => {
      drawing = false;
    });
    canvas.addEventListener("mousemove", (e) => {
      if (drawing) scratchAt(e.clientX, e.clientY);
    });

    canvas.addEventListener("touchstart", (e) => {
      drawing = true;
      if (e.touches[0]) scratchAt(e.touches[0].clientX, e.touches[0].clientY);
    });
    canvas.addEventListener("touchmove", (e) => {
      e.preventDefault();
      if (drawing && e.touches[0]) scratchAt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    canvas.addEventListener("touchend", () => {
      drawing = false;
    });

    if (revealBtn) {
      revealBtn.addEventListener("click", () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (scratchInput && demoCode) {
          scratchInput.value = demoCode;
        }
      });
    }
  }

  // Sample packet auto-filler on Farmer Verify page
  const sampleSelect = document.getElementById("sample-packet-select");
  const outerQrInput = document.getElementById("outer_qr_payload_input");
  if (sampleSelect && outerQrInput) {
    sampleSelect.addEventListener("change", () => {
      if (sampleSelect.value) {
        outerQrInput.value = sampleSelect.value;
      }
    });
  }
});
