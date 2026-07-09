document.addEventListener("DOMContentLoaded", () => {

  const form = document.querySelector("form");

  /* ===== MOSTRAR / OCULTAR SENHA ===== */
const senhaInput = document.getElementById("senha");
const confirmarInput = document.getElementById("confirmar_senha");
const verSenhaBtn = document.getElementById("verSenha");
const verConfirmarBtn = document.getElementById("verConfirmar");

verSenhaBtn.addEventListener("click", () => {
  const tipo = senhaInput.type === "password" ? "text" : "password";
  senhaInput.type = tipo;
  verSenhaBtn.textContent = tipo === "text" ? "🙈" : "👁️";
});

verConfirmarBtn.addEventListener("click", () => {
  const tipo = confirmarInput.type === "password" ? "text" : "password";
  confirmarInput.type = tipo;
  verConfirmarBtn.textContent = tipo === "text" ? "🙈" : "👁️";
});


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
      <div style="
        background:#fff;
        padding:20px;
        border-radius:8px;
        max-width:400px;
        text-align:center">
        <h3 style="color:${sucesso ? 'green' : 'red'}">
          ${sucesso ? 'Sucesso' : 'Erro'}
        </h3>
        <p>${mensagem}</p>
        <button id="fecharModal">OK</button>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("fecharModal").onclick = () => {
      modal.remove();
    };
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

  /* ================= SUBMIT ================= */
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nome = document.getElementById("name");
    const email = document.getElementById("gmail");
    const tel = document.getElementById("tel");
    const senha = document.getElementById("senha");
    const confirmar = document.getElementById("confirmar_senha");
    const termos = document.querySelector("input[name='termos']");

    let valido = true;

    [nome, email, tel, senha, confirmar].forEach(limparErro);

    /* ===== VALIDAÇÃO CAMPOS VAZIOS ===== */
    if (nome.value.trim() === "") {
      mostrarErro(nome, "Este campo é obrigatório");
      valido = false;
    } else if (nome.value.trim().length < 3) {
      mostrarErro(nome, "Informe o nome completo (mínimo 6 caracteres)");
      valido = false;
    }

    if (email.value.trim() === "") {
      mostrarErro(email, "Informe um email no formato exemplo@gmail.com");
      valido = false;
    } else if (!email.value.endsWith("@gmail.com")) {
      mostrarErro(email, "Formato correto: exemplo@gmail.com");
      valido = false;
    }

    /* ===== TELEFONE: 9 NÚMEROS ===== */
    if (tel.value.trim() === "") {
      mostrarErro(tel, "Informe o número de telefone");
      valido = false;
    } else if (!/^\d{9}$/.test(tel.value)) {
      mostrarErro(tel, "O telefone deve conter exatamente 9 números");
      valido = false;
    }

    if (senha.value.trim() === "") {
      mostrarErro(senha, "Informe uma senha");
      valido = false;
    } else if (senha.value.length < 6) {
      mostrarErro(senha, "Senha mínima de 6 caracteres");
      valido = false;
    }

    if (confirmar.value.trim() === "") {
      mostrarErro(confirmar, "Confirme a senha");
      valido = false;
    } else if (senha.value !== confirmar.value) {
      mostrarErro(confirmar, "As senhas não coincidem");
      valido = false;
    }

    /* ===== TERMOS ===== */
    if (!termos.checked) {
      if (!valido) {
        criarModal("Preencha corretamente os outros campos.");
      } else {
        criarModal("Você deve aceitar os termos de uso.");
      }
      valido = false;
    }

    if (!valido) return;

    /* ============ VERIFICAR GMAIL EXISTENTE ============ */
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const existe = usuarios.some(u => u.email === email.value);

    if (existe) {
      criarModal("Este Gmail já está cadastrado");
      return;
    }

    /* ============ SALVAR USUÁRIO ============ */
    const novoUsuario = {
      nome: nome.value,
      email: email.value,
      telefone: tel.value,
      senha: senha.value
    };

    usuarios.push(novoUsuario);
    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    gerarTXT(usuarios);

    criarModal("Cadastro realizado com sucesso! Derija-se à página de login.", true);
    form.reset();
  });

  /* ============ GERAR ARQUIVO TXT ============ */
  function gerarTXT(usuarios) {
    let conteudo = "LISTA DE USUÁRIOS\n\n";

    usuarios.forEach((u, i) => {
      conteudo += `Usuário ${i + 1}\n`;
      conteudo += `Nome: ${u.nome}\n`;
      conteudo += `Email: ${u.email}\n`;
      conteudo += `Telefone: ${u.telefone}\n`;
      conteudo += "------------------------\n";
    });

    const blob = new Blob([conteudo], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "usuarios.txt";
    link.click();
  }

});
