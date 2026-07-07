(function () {
  const storageKey = "locadoraTema";

  function aplicarTemaSalvo() {
    const temaSalvo = localStorage.getItem(storageKey);
    if (temaSalvo === "dark") {
      document.body.classList.add("dark-mode");
    }
    atualizarBotaoTema();
  }

  function atualizarBotaoTema() {
    const botao = document.querySelector(".dark-mode-toggle");
    if (!botao) return;

    const modoEscuro = document.body.classList.contains("dark-mode");
    botao.innerHTML = modoEscuro
      ? '<i class="fa-solid fa-sun"></i><span>Light</span>'
      : '<i class="fa-solid fa-moon"></i><span>Dark</span>';
  }

  function alternarTema() {
    document.body.classList.toggle("dark-mode");
    const modoEscuro = document.body.classList.contains("dark-mode");
    localStorage.setItem(storageKey, modoEscuro ? "dark" : "light");
    atualizarBotaoTema();
  }

  function showLoading() {
    document.getElementById("pageLoader")?.classList.add("ativo");
  }

  function hideLoading() {
    document.getElementById("pageLoader")?.classList.remove("ativo");
  }

  function showToast(mensagem, tipo = "info", duracao = 3200) {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${tipo}`;
    toast.innerHTML = `
      <i class="fa-solid ${tipo === "sucesso" ? "fa-circle-check" : tipo === "erro" ? "fa-circle-xmark" : "fa-circle-info"}"></i>
      <span>${mensagem}</span>
      <button type="button" aria-label="Fechar notificação"><i class="fa-solid fa-xmark"></i></button>
    `;

    toast.querySelector("button").addEventListener("click", () => toast.remove());
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, duracao);
  }

  function showToastPendente() {
    const toastPendente = sessionStorage.getItem("toastPendente");
    if (!toastPendente) return;

    try {
      const { mensagem, tipo } = JSON.parse(toastPendente);
      showToast(mensagem, tipo || "info");
    } catch (erro) {
      showToast(toastPendente, "info");
    } finally {
      sessionStorage.removeItem("toastPendente");
    }
  }

  function confirmar(mensagem) {
    const overlay = document.getElementById("confirmOverlay");
    const texto = document.getElementById("confirmMessage");
    const btnOk = document.getElementById("confirmOk");
    const btnCancel = document.getElementById("confirmCancel");

    if (!overlay || !texto || !btnOk || !btnCancel) {
      return Promise.resolve(false);
    }

    texto.textContent = mensagem;
    overlay.classList.add("aberto");
    overlay.setAttribute("aria-hidden", "false");

    return new Promise((resolve) => {
      function encerrar(resposta) {
        overlay.classList.remove("aberto");
        overlay.setAttribute("aria-hidden", "true");
        btnOk.removeEventListener("click", confirmarAcao);
        btnCancel.removeEventListener("click", cancelarAcao);
        overlay.removeEventListener("click", clicarFora);
        document.removeEventListener("keydown", teclaEsc);
        resolve(resposta);
      }

      function confirmarAcao() {
        encerrar(true);
      }

      function cancelarAcao() {
        encerrar(false);
      }

      function clicarFora(evento) {
        if (evento.target === overlay) encerrar(false);
      }

      function teclaEsc(evento) {
        if (evento.key === "Escape") encerrar(false);
      }

      btnOk.addEventListener("click", confirmarAcao);
      btnCancel.addEventListener("click", cancelarAcao);
      overlay.addEventListener("click", clicarFora);
      document.addEventListener("keydown", teclaEsc);
    });
  }

  function configurarMenuMobile() {
    const botaoMenu = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".main-nav");
    if (!botaoMenu || !nav) return;

    botaoMenu.addEventListener("click", () => {
      nav.classList.toggle("aberto");
      const aberto = nav.classList.contains("aberto");
      botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
      botaoMenu.innerHTML = aberto
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
    });
  }

  function configurarLoadingLinks() {
    document.querySelectorAll('a[href^="/"]').forEach((link) => {
      link.addEventListener("click", (evento) => {
        const destino = link.getAttribute("href");
        if (!destino || destino === window.location.pathname) return;
        if (link.target === "_blank") return;
        evento.preventDefault();
        showLoading();
        setTimeout(() => {
          window.location.href = destino;
        }, 180);
      });
    });
  }

  function animarContadores() {
    const contadores = document.querySelectorAll("[data-counter]");
    if (!contadores.length) return;

    contadores.forEach((contador) => {
      const alvo = Number(contador.dataset.counter || 0);
      const duracao = 950;
      const inicio = performance.now();

      function atualizar(tempoAtual) {
        const progresso = Math.min((tempoAtual - inicio) / duracao, 1);
        contador.textContent = Math.floor(alvo * progresso);
        if (progresso < 1) requestAnimationFrame(atualizar);
      }

      requestAnimationFrame(atualizar);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    aplicarTemaSalvo();
    configurarMenuMobile();
    configurarLoadingLinks();
    animarContadores();
    showToastPendente();

    document.querySelector(".dark-mode-toggle")?.addEventListener("click", alternarTema);
    hideLoading();
  });

  window.AppUI = {
    showToast,
    confirmar,
    showLoading,
    hideLoading,
  };
})();
