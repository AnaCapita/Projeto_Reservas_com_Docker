document.addEventListener("DOMContentLoaded", () => {

  const form = document.querySelector("form");

  /* ================= MODAL ================= */
  function criarModal(mensagem, sucesso = false) {
    const modal = document.createElement("div");
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.background = "rgba(0,0,0,0.6)";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.zIndex = "9999";

    modal.innerHTML = `
      <div style="background:#fff; padding:20px; border-radius:8px; max-width:400px; text-align:center">
        <h3 style="color:${sucesso ? 'green' : 'red'}">
          ${sucesso ? 'Sucesso' : 'Erro'}
        </h3>
        <p>${mensagem}</p>
        <button id="fecharModal">OK</button>
      </div>
    `;

    document.body.appendChild(modal);
    document.getElementById("fecharModal").onclick = () => modal.remove();
  }

  /* ============ ERRO ABAIXO DO CAMPO ============ */
  function mostrarErro(input, mensagem) {
    limparErro(input);
    const erro = document.createElement("small");
    erro.style.color = "red";
    erro.textContent = mensagem;
    input.parentNode.appendChild(erro);
  }

  function limparErro(input) {
    const erro = input.parentNode.querySelector("small");
    if (erro) erro.remove();
  }

  /* ================= SUBMIT LOGIN ================= */
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = form.querySelector("input[name='email']");
    const senha = form.querySelector("input[name='senha']");
    const lembrar = form.querySelector("input[name='lembrar']");

    let valido = true;

    [email, senha].forEach(limparErro);

    if (email.value.trim() === "") {
      mostrarErro(email, "Informe o email");
      valido = false;
    }

    if (senha.value.trim() === "") {
      mostrarErro(senha, "Informe a senha");
      valido = false;
    }

    if (!valido) return;

    /* ============ BUSCAR USUÁRIOS CADASTRADOS ============ */

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    const usuario = usuarios.find(
      u => u.email === email.value && u.senha === senha.value
    );

    if (!usuario) {
      criarModal("Email ou senha incorretos");
      return;
    }

    /* ============ LOGIN OK ============ */
    
    if (lembrar.checked) {
      localStorage.setItem("usuarioLogado", JSON.stringify(usuario));
    } else {
      sessionStorage.setItem("usuarioLogado", JSON.stringify(usuario));
    }

    criarModal("Login realizado com sucesso!", true);

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1500);
  });

});Z
