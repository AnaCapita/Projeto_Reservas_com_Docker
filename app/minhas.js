// minhas.js - Página Minhas Reservas 

document.addEventListener("DOMContentLoaded", () => {

  /* ================= MODAL ================= */
  function criarModal(mensagem, sucesso = false, confirmar = false, onConfirm = null) {
    const modal = document.createElement("div");
    modal.style.position = "fixed";
    modal.style.inset = "0";
    modal.style.background = "rgba(0,0,0,0.6)";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.zIndex = "9999";

    modal.innerHTML = `
      <div style="background:#fff;padding:20px;border-radius:8px;max-width:420px;text-align:center">
        <h3 style="color:${confirmar ? "#333" : sucesso ? "green" : "red"}">
          ${confirmar ? "Confirmação" : sucesso ? "Sucesso" : "Erro"}
        </h3>

        <p>${mensagem}</p>

        <div style="margin-top:15px;display:flex;justify-content:center;gap:10px">
          ${
            confirmar
              ? `
                <button id="btnConfirmar">Confirmar</button>
                <button id="btnCancelar">Cancelar</button>
              `
              : `<button id="fecharModal">OK</button>`
          }
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    if (confirmar) {
      document.getElementById("btnConfirmar").onclick = () => {
        modal.remove();
        if (onConfirm) onConfirm();
      };

      document.getElementById("btnCancelar").onclick = () => modal.remove();
    } else {
      document.getElementById("fecharModal").onclick = () => modal.remove();
    }
  }

  /* ================= USUÁRIO LOGADO ================= */
  function getUsuarioLogado() {
    return JSON.parse(localStorage.getItem("usuarioLogado")) ||
           JSON.parse(sessionStorage.getItem("usuarioLogado"));
  }

  const usuarioLogado = getUsuarioLogado();

  if (!usuarioLogado) {
    criarModal("Você precisa estar logado para acessar suas reservas. Acesse o Menu Perfil.");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 2000);
    return;
  }

  /* ================= NOME NO CABEÇALHO ================= */
  const nomeUsuario = document.getElementById("nomeUsuario");
  if (nomeUsuario) nomeUsuario.textContent = usuarioLogado.nome;

  /* ================= STORAGE ================= */
  const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
  const usuarioIndex = usuarios.findIndex(u => u.email === usuarioLogado.email);

  if (usuarioIndex === -1) {
    criarModal("Usuário não encontrado.");
    return;
  }

  const reservas = usuarios[usuarioIndex].reservas || [];
  const lista = document.getElementById("lista-reservas");

  if (!lista) return;

  if (reservas.length === 0) {
    lista.innerHTML = "<li>📭 Nenhuma reserva encontrada</li>";
    return;
  }

  lista.innerHTML = "";

  /* ================= RENDER RESERVAS ================= */
  reservas.forEach((reserva, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <article class="reserva">
        <h3>${reserva.titulo}</h3>

        <p>
          📅 Data: ${formatarData(reserva.data)} <br>
          🕒 Horário: ${reserva.inicio} - ${reserva.fim} <br>
          🏢 Sala: ${formatarSala(reserva.sala)} <br>
          👥 Participantes: ${reserva.participantes} <br>
          🎯 Tipo: ${reserva.tipo} <br>
          🧰 Recursos: ${(reserva.recursos || []).join(", ") || "Nenhum"}
        </p>

        <div class="acoes-reserva">
          <button class="btn-editar" data-index="${index}">✏️ Editar</button>
          <button class="btn-cancelar" data-index="${index}">🗑️ Cancelar</button>
        </div>
      </article>
    `;

    lista.appendChild(li);
  });

  /* ================= CANCELAR RESERVA ================= */
  document.querySelectorAll(".btn-cancelar").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;

      criarModal(
        "Tem certeza que deseja cancelar esta reserva?",
        false,
        true,
        () => {
          reservas.splice(index, 1);
          usuarios[usuarioIndex].reservas = reservas;
          localStorage.setItem("usuarios", JSON.stringify(usuarios));

          criarModal("Reserva cancelada com sucesso!", true);
          setTimeout(() => location.reload(), 1500);
        }
      );
    });
  });

  /* ================= EDITAR RESERVA ================= */
  document.querySelectorAll(".btn-editar").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = btn.dataset.index;

      sessionStorage.setItem("reservaEditar", JSON.stringify({
        index,
        email: usuarioLogado.email
      }));

      window.location.href = "principal.html";
    });
  });

  /* ================= UTILITÁRIOS ================= */
  function formatarData(dataISO) {
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function formatarSala(sala) {
    const nomes = {
      "sala-a1": "Sala A1",
      "sala-a2": "Sala A2",
      "sala-b1": "Sala B1",
      "sala-b2": "Sala B2",
      "auditorio": "Auditório",
      "sala-reuniao": "Sala de Reunião"
    };
    return nomes[sala] || sala;
  }

});

