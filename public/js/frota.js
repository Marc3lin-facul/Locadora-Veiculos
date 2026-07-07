document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("gridFrota");
  const pesquisa = document.getElementById("pesquisaFrota");
  const botoesOrdenacao = document.querySelectorAll("[data-sort]");
  const mensagemVazia = document.getElementById("mensagemFrotaVazia");
  const modal = document.getElementById("modalDetalhes");

  const elementosModal = {
    titulo: document.getElementById("modalTitulo"),
    categoria: document.getElementById("modalCategoria"),
    preco: document.getElementById("modalPreco"),
    motor: document.getElementById("modalMotor"),
    consumo: document.getElementById("modalConsumo"),
    portas: document.getElementById("modalPortas"),
    transmissao: document.getElementById("modalTransmissao"),
  };

  let cards = Array.from(document.querySelectorAll(".card-veiculo"));
  let ordenacaoAtual = "nome";

  function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function ordenarCards() {
    cards.sort((a, b) => {
      if (ordenacaoAtual === "preco") {
        return Number(a.dataset.preco) - Number(b.dataset.preco);
      }

      return a.dataset[ordenacaoAtual].localeCompare(b.dataset[ordenacaoAtual], "pt-BR");
    });

    cards.forEach((card) => grid.appendChild(card));
  }

  function filtrarCards() {
    const termo = normalizar(pesquisa.value.trim());
    let quantidadeVisivel = 0;

    cards.forEach((card) => {
      const textoCard = normalizar(`${card.dataset.nome} ${card.dataset.categoria}`);
      const deveMostrar = textoCard.includes(termo);
      card.classList.toggle("oculto", !deveMostrar);
      if (deveMostrar) quantidadeVisivel += 1;
    });

    mensagemVazia.classList.toggle("oculto", quantidadeVisivel > 0);
  }

  function atualizarOrdenacao(botaoSelecionado) {
    ordenacaoAtual = botaoSelecionado.dataset.sort;
    botoesOrdenacao.forEach((botao) => botao.classList.remove("ativo"));
    botaoSelecionado.classList.add("ativo");
    ordenarCards();
    filtrarCards();
  }

  function abrirModal(card) {
    elementosModal.titulo.textContent = card.dataset.nome;
    elementosModal.categoria.textContent = card.dataset.categoria;
    elementosModal.preco.textContent = `R$ ${Number(card.dataset.preco).toFixed(2).replace(".", ",")} por dia`;
    elementosModal.motor.textContent = card.dataset.motor;
    elementosModal.consumo.textContent = card.dataset.consumo;
    elementosModal.portas.textContent = card.dataset.portas;
    elementosModal.transmissao.textContent = card.dataset.transmissao;

    modal.classList.add("aberto");
    modal.setAttribute("aria-hidden", "false");
  }

  function fecharModal() {
    modal.classList.remove("aberto");
    modal.setAttribute("aria-hidden", "true");
  }

  pesquisa.addEventListener("input", filtrarCards);

  botoesOrdenacao.forEach((botao) => {
    botao.addEventListener("click", () => atualizarOrdenacao(botao));
  });

  cards.forEach((card) => {
    card.querySelector(".btn-detalhes").addEventListener("click", () => abrirModal(card));
  });

  modal.querySelector(".modal-close").addEventListener("click", fecharModal);
  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) fecharModal();
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") fecharModal();
  });

  ordenarCards();
});
