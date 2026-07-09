// perfil.js  
document.addEventListener("DOMContentLoaded", () => {

  const usuarioLogado =
    JSON.parse(localStorage.getItem("usuarioLogado")) ||
    JSON.parse(sessionStorage.getItem("usuarioLogado"));

  const nomeUsuarioHeader = document.getElementById("nomeUsuario");
  const form = document.getElementById("form-perfil");

  if (!usuarioLogado) {
    document.querySelector("main").innerHTML = `
      <section style="text-align:center; padding:2rem;">
        <h2>⚠️ Você não está logado</h2>
        <p>
          Por favor <a href="login.html">faça login</a> ou
          <a href="registar.html">registre-se</a>.
        </p>
      </section>
    `;
    return;
  }

  // Header
  nomeUsuarioHeader.textContent = usuarioLogado.nome;

  // Inputs
  const nome = document.getElementById("nome-perfil");
  const email = document.getElementById("email-perfil");
  const tel = document.getElementById("tel-perfil");
  const senha = document.getElementById("senha-perfil");
  const confirmar = document.getElementById("confirmar-perfil");

  /* ================== PREENCHER DADOS AO ABRIR ================== */
  nome.value = usuarioLogado.nome || "";
  email.value = usuarioLogado.email || "";
  tel.value = usuarioLogado.telefone || "";

  /* ================== ERROS ================== */
  function mostrarErro(input, mensagem) {
    limparErro(input);
    const erro = document.createElement("small");
    erro.style.color = "red";
    erro.style.display = "block";
    erro.textContent = mensagem;
    input.insertAdjacentElement("afterend", erro);
  }

  function limparErro(input) {
    const erro = input.parentNode.querySelector("small");
    if (erro) erro.remove();
  }

  /* ================== SUBMIT ================== */
  form.addEventListener("submit", e => {
    e.preventDefault();

    [nome, email, tel, senha, confirmar].forEach(limparErro);

    let valido = true;

    if (nome.value.length < 3) {
      mostrarErro(nome, "Nome mínimo de 3 caracteres");
      valido = false;
    }

    if (!email.value.includes("@")) {
      mostrarErro(email, "Email inválido");
      valido = false;
    }

    if (!/^\d{9}$/.test(tel.value)) {
      mostrarErro(tel, "Telefone deve ter 9 dígitos");
      valido = false;
    }

    if (senha.value || confirmar.value) {
      if (senha.value.length < 6) {
        mostrarErro(senha, "Senha mínima de 6 caracteres");
        valido = false;
      }
      if (senha.value !== confirmar.value) {
        mostrarErro(confirmar, "Senhas não coincidem");
        valido = false;
      }
    }

    if (!valido) return;

    // Atualizar lista de usuários
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const index = usuarios.findIndex(u => u.email === usuarioLogado.email);

    if (index !== -1) {
      usuarios[index].nome = nome.value;
      usuarios[index].email = email.value;
      usuarios[index].telefone = tel.value;
      if (senha.value) usuarios[index].senha = senha.value;
      localStorage.setItem("usuarios", JSON.stringify(usuarios));
    }

    // Atualizar sessão
    usuarioLogado.nome = nome.value;
    usuarioLogado.email = email.value;
    usuarioLogado.telefone = tel.value;
    if (senha.value) usuarioLogado.senha = senha.value;

    localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));

    alert("✅ Dados atualizados com sucesso!");
  });

});
