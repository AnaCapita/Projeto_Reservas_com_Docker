// global.js - Funções compartilhadas como logout

function logout() {
  // Remove o usuário logado do localStorage e sessionStorage
  localStorage.removeItem("usuarioLogado");
  sessionStorage.removeItem("usuarioLogado");
  // Redireciona para a página inicial (ou login.html se preferir)
  window.location.href = "index.html";
  // Validação: Log no console para depuração (remova depois de testar)
  console.log("Logout realizado com sucesso!");
}