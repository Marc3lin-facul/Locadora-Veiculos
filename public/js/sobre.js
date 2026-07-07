document.addEventListener("DOMContentLoaded", () => {
  const formContato = document.getElementById("formContato");

  formContato.addEventListener("submit", (evento) => {
    evento.preventDefault();
    formContato.reset();
    window.AppUI?.showToast("Mensagem enviada com sucesso! Esta é uma simulação do projeto.", "sucesso");
  });
});
