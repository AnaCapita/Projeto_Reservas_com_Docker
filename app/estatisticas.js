// estatisticas.js 

document.addEventListener("DOMContentLoaded", () => {
    const usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado")) ||
                          JSON.parse(sessionStorage.getItem("usuarioLogado"));

    if (!usuarioLogado) {
        window.location.replace("index.html");
        return;
    }

    document.getElementById("nomeUsuario").textContent =
        usuarioLogado.nome || "Utilizador";

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const usuario = usuarios.find(u => u.email === usuarioLogado.email);

    const reservas = usuario?.reservas || [];

    
    if (reservas.length === 0) {
        document.getElementById("mensagem-sem-dados").hidden = false;
        return;
    }

    function formatarSala(sala) {
        if (!sala) return "Desconhecida";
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

    // Gráfico Salas (barras horizontais)
    try {
        const contagemSalas = {};
        reservas.forEach(r => {
            if (r?.sala) {
                contagemSalas[r.sala] =
                    (contagemSalas[r.sala] || 0) + 1;
            }
        });

        const sorted = Object.entries(contagemSalas)
            .sort((a, b) => b[1] - a[1]);

        const labels = sorted.map(([sala]) => formatarSala(sala));
        const data   = sorted.map(([, qtd]) => qtd);

        new Chart(document.getElementById("chart-salas"), {
            type: "bar",
            data: {
                labels: labels,
                datasets: [{
                    label: "Reservas",
                    data: data,
                    backgroundColor: "rgba(93, 173, 226, 0.7)",
                    borderColor: "#21618c",
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { beginAtZero: true }
                }
            }
        });
    } catch (err) {
        console.error("Erro gráfico salas:", err);
    }

    // Gráfico Tipos (donut)
    try {
        const contagemTipos = {};
        reservas.forEach(r => {
            const tipo = r?.tipo || "outro";
            contagemTipos[tipo] =
                (contagemTipos[tipo] || 0) + 1;
        });

        const labelsTipos = Object.keys(contagemTipos).map(t =>
            t.charAt(0).toUpperCase() + t.slice(1)
        );

        const dataTipos = Object.values(contagemTipos);

        new Chart(document.getElementById("chart-tipos"), {
            type: "doughnut",
            data: {
                labels: labelsTipos,
                datasets: [{
                    data: dataTipos,
                    backgroundColor: [
                        "#36A2EB",
                        "#FF6384",
                        "#FFCE56",
                        "#4BC0C0",
                        "#9966FF"
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            font: { size: 14 },
                            padding: 20,
                            boxWidth: 20
                        }
                    }
                },
                cutout: "65%"
            }
        });
    } catch (err) {
        console.error("Erro gráfico tipos:", err);
    }
});
