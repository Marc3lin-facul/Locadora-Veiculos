document.addEventListener("DOMContentLoaded", () => {
  const corpoTabela = document.getElementById("corpoTabela");
  const campoFiltro = document.getElementById("campoFiltro");

  function obterReservas() {
    return JSON.parse(localStorage.getItem("reservas")) || [];
  }

  function salvarReservas(reservas) {
    localStorage.setItem("reservas", JSON.stringify(reservas));
  }

  function formatarMoeda(valor) {
    return `R$ ${Number(valor).toFixed(2).replace(".", ",")}`;
  }

  function normalizar(texto) {
    return String(texto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function criarLinhaVazia() {
    corpoTabela.innerHTML = `
      <tr class="linha-vazia">
        <td colspan="7">Nenhum registro encontrado.</td>
      </tr>
    `;
  }

  function renderizarTabela(termoDeBusca = "") {
    corpoTabela.innerHTML = "";
    const reservas = obterReservas();
    const termo = normalizar(termoDeBusca);

    const reservasFiltradas = reservas.filter((reserva) => {
      return normalizar(`${reserva.nome} ${reserva.carro}`).includes(termo);
    });

    if (reservasFiltradas.length === 0) {
      criarLinhaVazia();
      return;
    }

    reservasFiltradas.forEach((reserva) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${reserva.nome}</td>
        <td>${reserva.carro}</td>
        <td>${reserva.dataLevantamento}</td>
        <td>${reserva.dataDevolucao}</td>
        <td>${reserva.dias}</td>
        <td>${formatarMoeda(reserva.total)}</td>
        <td>
          <button class="btn-editar" type="button" data-id="${reserva.id}">
            <i class="fa-solid fa-pen"></i> Editar
          </button>
          <button class="btn-remover" type="button" data-id="${reserva.id}">
            <i class="fa-solid fa-trash"></i> Remover
          </button>
        </td>
      `;
      corpoTabela.appendChild(tr);
    });

    configurarBotoesAcao();
  }

  function configurarBotoesAcao() {
    document.querySelectorAll(".btn-remover").forEach((botao) => {
      botao.addEventListener("click", async (evento) => {
        const id = evento.currentTarget.getAttribute("data-id");
        const confirmado = await window.AppUI.confirmar(
          "Deseja remover esta reserva? Essa ação atualizará o JSON salvo no LocalStorage."
        );

        if (!confirmado) return;

        const reservasAtualizadas = obterReservas().filter((reserva) => reserva.id !== id);
        salvarReservas(reservasAtualizadas);
        renderizarTabela(campoFiltro.value);
        window.AppUI.showToast("Reserva removida com sucesso!", "sucesso");
      });
    });

    document.querySelectorAll(".btn-editar").forEach((botao) => {
      botao.addEventListener("click", (evento) => {
        const id = evento.currentTarget.getAttribute("data-id");
        sessionStorage.setItem("idEdicao", id);
        window.AppUI.showLoading();
        setTimeout(() => {
          window.location.href = "/reserva";
        }, 220);
      });
    });
  }

  campoFiltro.addEventListener("input", (evento) => {
    renderizarTabela(evento.target.value);
  });

  renderizarTabela();
});
