document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("formReserva");
  const carroSelect = document.getElementById("carro");
  const inputRetirada = document.getElementById("dataLevantamento");
  const inputDevolucao = document.getElementById("dataDevolucao");
  const txtDias = document.getElementById("totalDias");
  const txtTotal = document.getElementById("valorTotal");

  function formatarMoeda(valor) {
    return `R$ ${valor.toFixed(2).replace(".", ",")}`;
  }

  function calcularOrcamento() {
    const opcaoSelecionada = carroSelect.options[carroSelect.selectedIndex];
    const precoDiaria = parseFloat(opcaoSelecionada?.getAttribute("data-preco")) || 0;
    const dataRetirada = new Date(inputRetirada.value);
    const dataDevolucao = new Date(inputDevolucao.value);

    if (inputRetirada.value && inputDevolucao.value && dataDevolucao >= dataRetirada) {
      const diferencaTempo = Math.abs(dataDevolucao - dataRetirada);
      const diferencaDias = Math.ceil(diferencaTempo / (1000 * 60 * 60 * 24)) || 1;
      const total = diferencaDias * precoDiaria;

      txtDias.textContent = diferencaDias;
      txtTotal.textContent = formatarMoeda(total);
      return { dias: diferencaDias, total };
    }

    txtDias.textContent = "0";
    txtTotal.textContent = formatarMoeda(0);
    return { dias: 0, total: 0 };
  }

  function obterReservas() {
    return JSON.parse(localStorage.getItem("reservas")) || [];
  }

  function salvarReservas(reservas) {
    localStorage.setItem("reservas", JSON.stringify(reservas));
  }

  function carregarEdicao() {
    const idParaEditar = sessionStorage.getItem("idEdicao");
    if (!idParaEditar) return;

    const reservaExistente = obterReservas().find((reserva) => reserva.id === idParaEditar);
    if (!reservaExistente) {
      sessionStorage.removeItem("idEdicao");
      window.AppUI?.showToast("Reserva não encontrada para edição.", "erro");
      return;
    }

    document.getElementById("nome").value = reservaExistente.nome;
    carroSelect.value = reservaExistente.carro;
    inputRetirada.value = reservaExistente.dataLevantamento;
    inputDevolucao.value = reservaExistente.dataDevolucao;
    calcularOrcamento();
  }

  carroSelect.addEventListener("change", calcularOrcamento);
  inputRetirada.addEventListener("change", calcularOrcamento);
  inputDevolucao.addEventListener("change", calcularOrcamento);

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const resultado = calcularOrcamento();

    if (!carroSelect.value) {
      window.AppUI?.showToast("Selecione um veículo antes de salvar.", "erro");
      return;
    }

    if (resultado.dias === 0) {
      window.AppUI?.showToast("Selecione datas válidas para retirada e devolução.", "erro");
      return;
    }

    const reservaPreenchida = {
      id: Date.now().toString(),
      nome: document.getElementById("nome").value.trim(),
      carro: carroSelect.value,
      dataLevantamento: inputRetirada.value,
      dataDevolucao: inputDevolucao.value,
      dias: resultado.dias,
      total: resultado.total,
    };

    let reservas = obterReservas();
    const idParaEditar = sessionStorage.getItem("idEdicao");
    const editando = Boolean(idParaEditar);

    if (editando) {
      reservas = reservas.map((reserva) =>
        reserva.id === idParaEditar ? { ...reservaPreenchida, id: idParaEditar } : reserva
      );
      sessionStorage.removeItem("idEdicao");
    } else {
      reservas.push(reservaPreenchida);
    }

    salvarReservas(reservas);
    sessionStorage.setItem(
      "toastPendente",
      JSON.stringify({
        tipo: "sucesso",
        mensagem: editando ? "Reserva atualizada com sucesso!" : "Reserva registrada com sucesso!",
      })
    );

    window.AppUI?.showLoading();
    setTimeout(() => {
      window.location.href = "/gestao";
    }, 260);
  });

  carregarEdicao();
});
