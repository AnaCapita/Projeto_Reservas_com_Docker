// principal.js - Plataforma de Reservas

document.addEventListener("DOMContentLoaded", () => {

  /* ================= CONFIGURAÇÕES ================= */
  const LIMITE_SALAS = {
    "sala-a1": 20,
    "sala-a2": 15,
    "sala-b1": 30,
    "sala-b2": 25,
    "auditorio": 100,
    "sala-reuniao": 8
  };

  const HORARIO_MIN = "08:00";
  const HORARIO_MAX = "22:00";

  const HOJE = new Date().toISOString().split("T")[0];

  /* ================= USUÁRIO LOGADO ================= */

  function getUsuarioLogado() {
    return JSON.parse(localStorage.getItem("usuarioLogado")) ||
           JSON.parse(sessionStorage.getItem("usuarioLogado"));
  }

  const usuarioLogado = getUsuarioLogado();

  if (!usuarioLogado) {
    criarModal("Você precisa estar logado para acessar efectuar reservas. Acesse o Menu Perfil.");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 3000);
    return;
  }

  document.getElementById("nomeUsuario").textContent = usuarioLogado.nome;

  /* ================= MODAL ================= */

  function criarModal(mensagem, sucesso = false) {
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
        <h3 style="color:${sucesso ? "green" : "red"}">
          ${sucesso ? "Sucesso" : "Erro"}
        </h3>
        <p>${mensagem}</p>
        <button id="fecharModal">OK</button>
      </div>
    `;

    document.body.appendChild(modal);
    document.getElementById("fecharModal").onclick = () => modal.remove();
  }

  /* ================= STORAGE ================= */
  
  const getUsuarios = () => JSON.parse(localStorage.getItem("usuarios")) || [];

  const salvarUsuarios = usuarios =>

    localStorage.setItem("usuarios", JSON.stringify(usuarios));

  const getTodasReservas = () =>

    getUsuarios().flatMap(u => u.reservas || []);

  /* ================= CALENDÁRIO ================= */
  
  const calendar = new FullCalendar.Calendar(
    document.getElementById("calendar"),
    {
      initialView: "dayGridMonth",
      locale: "pt-br",

      validRange: {
        start: HOJE
      },

      headerToolbar: {
        left: "prev",
        center: "title",
        right: "next"
      },

      selectable: true,
      nowIndicator: true,

      dateClick(info) {
        if (info.dateStr < HOJE) {
          criarModal("Não é permitido reservar datas passadas.");
          return;
        }

        document.getElementById("data-reserva").value = info.dateStr;
        atualizarSalasDisponiveis(info.dateStr);
        document.getElementById("reservar")
          .scrollIntoView({ behavior: "smooth" });
      },

      eventClick(info) {
        
        criarModal(
          `Reserva: ${info.event.title}<br>
           Sala: ${info.event.extendedProps.sala}<br>
           Recursos: ${info.event.extendedProps.recursos.join(", ")}`,
          true
        );
      }
    }
  );

  calendar.render();

  /* ================= BOTÕES DE VISUALIZAÇÃO ================= */
  const btnMes = document.getElementById("view-month");
  const btnSemana = document.getElementById("view-week");
  const btnDia = document.getElementById("view-day");


  btnMes.onclick = () => {
    calendar.changeView("dayGridMonth");
    ativarBotao(btnMes);
  };

  btnSemana.onclick = () => {
    calendar.changeView("timeGridWeek");
    ativarBotao(btnSemana);
  };

  btnDia.onclick = () => {
    calendar.changeView("timeGridDay");
    ativarBotao(btnDia);
  };

  /* ================= CARREGAR RESERVAS ================= */

  getTodasReservas().forEach(r => {
    calendar.addEvent({
      title: r.titulo,
      start: `${r.data}T${r.inicio}`,
      end: `${r.data}T${r.fim}`,
      extendedProps: {
        sala: r.sala,
        recursos: r.recursos
      }
    });
  });

  /* ================= MARCAR DIAS RESERVADOS ================= */

  function marcarDiasReservados() {
    const dias = {};

    getTodasReservas().forEach(r => dias[r.data] = true);

    document.querySelectorAll(".fc-daygrid-day").forEach(el => {

      const data = el.getAttribute("data-date");

      el.classList.toggle("fc-day-reservado", !!dias[data]);
    });
  }

  marcarDiasReservados();

  /* ================= BLOQUEIO DE SALAS ================= */

  const selectSala = document.getElementById("sala");
  const inputParticipantes = document.getElementById("participantes");

  function atualizarSalasDisponiveis(data) {
    
    [...selectSala.options].forEach(o => {
      if (!o.value) return;
      o.disabled = false;
      o.textContent = o.textContent.replace(" (Reservada)", "");
    });

    getTodasReservas()
      .filter(r => r.data === data)
      .forEach(r => {
        const opt = [...selectSala.options].find(o => o.value === r.sala);
        if (opt) {
          opt.disabled = true;
          opt.textContent += " (Reservada)";
        }
      });
  }

  document.getElementById("data-reserva")
    .addEventListener("change", e => {
      if (e.target.value < HOJE) {
        criarModal("Não é permitido reservar datas passadas.");
        e.target.value = "";
        return;
      }
      atualizarSalasDisponiveis(e.target.value);
    });

  /* ================= LIMITE DE PARTICIPANTES ================= */

  selectSala.addEventListener("change", () => {
    const limite = LIMITE_SALAS[selectSala.value];
    if (limite) {
      inputParticipantes.max = limite;
      if (inputParticipantes.value > limite) {
        inputParticipantes.value = limite;
      }
    }
  });

  /* ================= FORMULÁRIO ================= */
  document.getElementById("form-reserva").addEventListener("submit", e => {
    e.preventDefault();

    const titulo = document.getElementById("titulo-reserva").value.trim();
    const data = document.getElementById("data-reserva").value;
    const inicio = document.getElementById("hora-inicio").value;
    const fim = document.getElementById("hora-fim").value;
    const sala = selectSala.value;
    const tipo = document.getElementById("tipo-evento").value;
    const participantes = Number(inputParticipantes.value);

    const recursos = [
      document.getElementById("projetor").checked && "Projetor",
      document.getElementById("som").checked && "Som",
      document.getElementById("wifi").checked && "Wi-Fi",
      document.getElementById("quadro-branco").checked && "Quadro Branco",
      document.getElementById("servico-cafe").checked && "Serviço de Café",
      document.getElementById("outro-recurso").value.trim()
    ].filter(Boolean);

    if (!titulo || titulo.length < 5)
      return criarModal("Título mínimo de 5 caracteres.");

    if (!data)
      return criarModal("Selecione uma data.");

    if (data < HOJE)
      return criarModal("Não é permitido reservar datas passadas.");

    if (!inicio || !fim)
      return criarModal("Informe horário inicial e final.");

    if (inicio < HORARIO_MIN || fim > HORARIO_MAX)
      return criarModal("Horário permitido: 08:00 às 22:00.");

    if (fim <= inicio)
      return criarModal("Hora final deve ser maior que a inicial.");

    if (!sala)
      return criarModal("Selecione uma sala.");

    if (!participantes || participantes < 1)
      return criarModal("Informe o número de participantes.");

    if (participantes > LIMITE_SALAS[sala])
      return criarModal("Número de participantes excede o limite da sala.");

    const conflito = getTodasReservas().some(r =>
      r.data === data &&
      r.sala === sala &&
      !(fim <= r.inicio || inicio >= r.fim)
    );

    if (conflito)
      return criarModal("Sala já reservada nesse horário.");

    const reserva = {
      titulo,
      data,
      inicio,
      fim,
      sala,
      tipo,
      participantes,
      recursos,
      usuario: usuarioLogado.email
    };

    const usuarios = getUsuarios();
    const user = usuarios.find(u => u.email === usuarioLogado.email);
    user.reservas = user.reservas || [];
    user.reservas.push(reserva);
    salvarUsuarios(usuarios);

    calendar.addEvent({
      title: titulo,
      start: `${data}T${inicio}`,
      end: `${data}T${fim}`,
      extendedProps: { sala, recursos }
    });

    marcarDiasReservados();
    atualizarSalasDisponiveis(data);
    criarModal("Reserva feita com sucesso!", true);
    e.target.reset();
  });

});
