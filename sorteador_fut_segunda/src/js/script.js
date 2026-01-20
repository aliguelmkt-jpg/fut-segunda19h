document.addEventListener('DOMContentLoaded', function() {
    const listaJogadoresDiv = document.getElementById('lista-jogadores');
    const listaSelecionadosDiv = document.getElementById('lista-selecionados');
    const sortearTimesBtn = document.getElementById('sortear-times');
    const downloadEscalacaoPngBtn = document.getElementById('download-escalacao-png');
    const reiniciarBtn = document.getElementById('reiniciar');
    const previewEscalacaoSection = document.getElementById('preview-escalacao');
    const canvasEscalacao = document.getElementById('canvas-escalacao');

    let allPlayers = [];
    let selectedPlayers = [];
    let timeEscuro = [];
    let timeClaro = [];

    // Dados do CSV incorporados diretamente para evitar problemas de CORS
    const csvData = `NOME,HANK DE 1 A 5,POSIÇÃO,ESTILO DE JOGO,SKILL 01,SKILL 02,INEPTIDÃO
Alisson,4,MEIO-CAMPO,TÁTICO,PASSE,VISÃO DE JOGO,VELOCIDADE
Antônio,2,ZAGUEIRO,FÍSICO,VELOCIDADE,FORÇA,HABILIDADE
Arthur,4,ATACANTE,TÁTICO,FINALIZAÇÃO,VELOCIDADE,MARCAÇÃO
Bernardo,4,ATACANTE,FÍSICO,FINALIZAÇÃO,VISÃO DE JOGO,MARCAÇÃO
Breno,2,ZAGUEIRO,FÍSICO,IMPULSO,CABECEIO,FINALIZAÇÃO
Coge,4,ATACANTE,HABILIDOSO,VELOCIDADE,FINALIZAÇÃO,PASSE
Convidado,3,EXTRA,SUPORTE,PASSE,MARCAÇÃO,FINALIZAÇÃO
Felipe,4,ZAGUEIRO,FÍSICO,FINALIZAÇÃO,MARCAÇÃO,PASSE
G. Diehl,3,ZAGUEIRO,FÍSICO,FORÇA,FINALIZAÇÃO,VELOCIDADE
Geremias,4,ZAGUEIRO,TÁTICO,PASSE,FINALIZAÇÃO,VELOCIDADE
Guilherme,3,ATACANTE,FÍSICO,FINALIZAÇÃO,FORÇA,VELOCIDADE
Guli,3,MEIO-CAMPO,TÁTICO,VELOCIDADE,MARCAÇÃO,FORÇA
Henrique,4,MEIO-CAMPO,TÁTICO,MARCAÇÃO,VISÃO DE JOGO,PASSE
Hian,5,ATACANTE,HABILIDOSO,DRIBLE,FINALIZAÇÃO,MARCAÇÃO
Hugo,5,ATACANTE,HABILIDOSO,DRIBLE,FINALIZAÇÃO,VELOCIDADE
Jean,4,GOLEIRO,HABILIDOSO,ELASTICIDADE,IMPULSO,REPOSIÇÃO
Léo,4,MEIO-CAMPO,TÁTICO,PASSE,FINALIZAÇÃO,VELOCIDADE
Lucas,2,ATACANTE,FÍSICO,FINALIZAÇÃO,MARCAÇÃO,VELOCIDADE
Luiz Krein,3,ZAGUEIRO,FÍSICO,MARCAÇÃO,FINALIZAÇÃO,PASSE
Marlon,2,MEIO-CAMPO,FÍSICO,MARCAÇÃO,PASSE,FORÇA
Maykon,4,MEIO-CAMPO,FÍSICO,DRIBLE,MARCAÇÃO,VELOCIDADE
Pedro K,3,MEIO-CAMPO,TÁTICO,VELOCIDADE,FINALIZAÇÃO,MARCAÇÃO
Pedro N,1,MEIO-CAMPO,FÍSICO,FORÇA,MARCAÇÃO,DOMÍNIO
Peixoto,5,ATACANTE,HABILIDOSO,DRIBLE,VELOCIDADE,MARCAÇÃO
Pet,5,ATACANTE,FÍSICO,FINALIZAÇÃO,DRIBLE,MARCAÇÃO
Rafael,4,MEIO-CAMPO,TÁTICO,PASSE,VISÃO DE JOGO,VELOCIDADE
Dr. Chris,3,ATACANTE,FÍSICO,FORÇA,FINALIZAÇÃO,VELOCIDADE
Thomas,3,GOLEIRO,FÍSICO,FORÇA,REFLEXO,ALCANCE`;

    function loadCSV() {
        // Substituir "Rob" por "Dr. Chris" nos dados antes de analisar
        const correctedCsvData = csvData.replace(/Rob/g, 'Dr. Chris');
        parseCSV(correctedCsvData);
    }

    function parseCSV(csvText) {
        const lines = csvText.split('\n').filter(line => line.trim() !== '');
        if (lines.length === 0) {
            alert('O arquivo CSV está vazio.');
            return;
        }

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        
        const nameIndex = headers.findIndex(h => h === 'nome' || h === 'jogador');
        const rankIndex = headers.findIndex(h => h.includes('hank') || h === 'rank' || h === 'ranque' || h === 'nota' || h === 'nivel');
        const positionIndex = headers.findIndex(h => h.includes('posição') || h.includes('posicao'));
        const ineptidaoIndex = headers.findIndex(h => h.includes('ineptidão') || h.includes('ineptidao'));
        const skill01Index = headers.findIndex(h => h.includes("skill 01"));
        const skill02Index = headers.findIndex(h => h.includes("skill 02"));

        console.log('Headers:', headers);
        console.log('Indices:', { nameIndex, rankIndex, positionIndex, ineptidaoIndex, skill01Index, skill02Index });

        if (nameIndex === -1 || rankIndex === -1 || positionIndex === -1) {
            alert("Não foi possível interpretar o CSV. Verifique se há colunas de Nome, Rank e Posição.");
            return;
        }

        allPlayers = lines.slice(1).map((line, index) => {
            const values = line.split(",").map(v => v.trim());
            console.log(`Linha ${index + 1}:`, values);
            
            const player = {
                nome: values[nameIndex] || '',
                rank: parseFloat(values[rankIndex]) || 0,
                posicao: values[positionIndex] || '',
                ineptidao: parseFloat(values[ineptidaoIndex]) || 0,
                skill01: parseFloat(values[skill01Index]) || 0,
                skill02: parseFloat(values[skill02Index]) || 0
            };
            
            console.log('Player criado:', player);
            return player;
        }).filter(player => player.nome !== '');
        
        console.log('Total de jogadores carregados:', allPlayers.length);
        console.log('Jogadores:', allPlayers);
        displayPlayers();
    }

    function displayPlayers() {
        listaJogadoresDiv.innerHTML = '';
        allPlayers.forEach(player => {
            const playerBox = document.createElement("div");
            playerBox.classList.add("player-box");
            playerBox.textContent = player.nome;
            playerBox.dataset.name = player.nome;
            playerBox.addEventListener('click', () => togglePlayerSelection(player));
            listaJogadoresDiv.appendChild(playerBox);
        });
    }

    function togglePlayerSelection(player) {
        const playerBox = listaJogadoresDiv.querySelector(`[data-name="${player.nome}"]`);
        const isSelected = selectedPlayers.some(p => p.nome === player.nome);

        if (isSelected) {
            selectedPlayers = selectedPlayers.filter(p => p.nome !== player.nome);
            playerBox.classList.remove('selected');
        } else {
            if (selectedPlayers.length < 16) {
                selectedPlayers.push(player);
                playerBox.classList.add('selected');
            } else {
                alert('Máximo de 16 jogadores selecionados.');
                return;
            }
        }
        updateSelectedPlayersDisplay();
        updateSortButtonState();
        updatePlayerBoxStates();
    }

    function updateSelectedPlayersDisplay() {
        listaSelecionadosDiv.innerHTML = '';
        selectedPlayers.forEach((player, index) => {
            const playerItem = document.createElement('div');
            playerItem.textContent = `${String(index + 1).padStart(2, '0')}. ${player.nome}`;
            listaSelecionadosDiv.appendChild(playerItem);
        });
    }

// 1. ATUALIZAR ESTA FUNÇÃO PARA LIBERAR O BOTÃO ENTRE 10 E 16
    function updateSortButtonState() {
        if (selectedPlayers.length >= 10 && selectedPlayers.length <= 16) {
            sortearTimesBtn.disabled = false;
        } else {
            sortearTimesBtn.disabled = true;
        }
    }

    function updatePlayerBoxStates() {
        const allPlayerBoxes = listaJogadoresDiv.querySelectorAll('.player-box');
        if (selectedPlayers.length === 16) {
            allPlayerBoxes.forEach(box => {
                if (!box.classList.contains('selected')) {
                    box.classList.add('disabled');
                }
            });
        } else {
            allPlayerBoxes.forEach(box => {
                box.classList.remove('disabled');
            });
        }
    }

    function calculatePlayerScore(player) {
        return player.rank + 
               0.25 * player.skill01 + 
               0.25 * player.skill02 - 
               0.20 * player.ineptidao;
    }

    function isGoalkeeper(player) {
        return player.posicao.toLowerCase().includes('gol');
    }

// 2. ATUALIZAR ESTA FUNÇÃO PARA DISTRIBUIR COM BASE NO TOTAL SELECIONADO
    function sortearTimes() {
        // Validação ajustada para o range 10-16
        if (selectedPlayers.length < 10 || selectedPlayers.length > 16) {
            alert('Selecione entre 10 e 16 atletas para prosseguir.');
            return;
        }

        // Define dinamicamente o tamanho do time (Ex: 10 total = 5 cada. 11 total = 6 máx).
        const maxPorTime = Math.ceil(selectedPlayers.length / 2);

        // Separar goleiros dos demais jogadores
        const goleiros = selectedPlayers.filter(isGoalkeeper);
        const jogadoresLinha = selectedPlayers.filter(p => !isGoalkeeper(p));

        // Calcular scores
        selectedPlayers.forEach(player => {
            player.score = calculatePlayerScore(player);
        });

        // Inicializar times
        timeEscuro = [];
        timeClaro = [];

        // Distribuir goleiros
        if (goleiros.length >= 2) {
            timeEscuro.push(goleiros[0]);
            timeClaro.push(goleiros[1]);
            for (let i = 2; i < goleiros.length; i++) {
                jogadoresLinha.push(goleiros[i]);
            }
        } else if (goleiros.length === 1) {
            if (Math.random() < 0.5) {
                timeEscuro.push(goleiros[0]);
            } else {
                timeClaro.push(goleiros[0]);
            }
        }

        // Regra Hugo e Hian
        const hugo = jogadoresLinha.find(p => p.nome === 'Hugo');
        const hian = jogadoresLinha.find(p => p.nome === 'Hian');

        let jogadoresLinhaRestantes = jogadoresLinha.filter(p => p.nome !== 'Hugo' && p.nome !== 'Hian');

        if (hugo && hian) {
            if (Math.random() < 0.5) {
                timeEscuro.push(hugo);
                timeClaro.push(hian);
            } else {
                timeEscuro.push(hian);
                timeClaro.push(hugo);
            }
        } else if (hugo) {
            if (Math.random() < 0.5) {
                timeEscuro.push(hugo);
            } else {
                timeClaro.push(hugo);
            }
        } else if (hian) {
            if (Math.random() < 0.5) {
                timeEscuro.push(hian);
            } else {
                timeClaro.push(hian);
            }
        }

        // Embaralhar jogadores de linha restantes
        jogadoresLinhaRestantes.sort(() => Math.random() - 0.5);

        // Distribuir jogadores de linha usando maxPorTime ao invés de 8 fixo
        while (timeEscuro.length < maxPorTime && jogadoresLinhaRestantes.length > 0) {
            timeEscuro.push(jogadoresLinhaRestantes.pop());
        }
        while (timeClaro.length < maxPorTime && jogadoresLinhaRestantes.length > 0) {
            timeClaro.push(jogadoresLinhaRestantes.pop());
        }

        // Se ainda houver jogadores (caso de número ímpar ou distribuição desigual inicial)
        while (jogadoresLinhaRestantes.length > 0) {
            if (timeEscuro.length < maxPorTime) {
                timeEscuro.push(jogadoresLinhaRestantes.pop());
            } else if (timeClaro.length < maxPorTime) {
                timeClaro.push(jogadoresLinhaRestantes.pop());
            } else { 
                // Distribuição alternada final
                if (timeEscuro.length <= timeClaro.length) {
                    timeEscuro.push(jogadoresLinhaRestantes.pop());
                } else {
                    timeClaro.push(jogadoresLinhaRestantes.pop());
                }
            }
        }

        // Algoritmo de balanceamento
        balancearTimes();

        // Organizar times (goleiro primeiro se houver)
        organizarTimes();

        // Exibir escalação
        displayEscalacao();
    }

    function balancearTimes() {
        const maxIteracoes = 100;
        let iteracao = 0;

        while (iteracao < maxIteracoes) {
            const somaEscuro = timeEscuro.reduce((sum, p) => sum + p.score, 0);
            const somaClaro = timeClaro.reduce((sum, p) => sum + p.score, 0);
            const diferenca = Math.abs(somaEscuro - somaClaro);

            if (diferenca <= 1.0) break;

            // Tentar trocar jogadores para equilibrar
            let melhorTroca = null;
            let menorDiferenca = diferenca;

            for (let i = 0; i < timeEscuro.length; i++) {
                for (let j = 0; j < timeClaro.length; j++) {
                    const jogadorEscuro = timeEscuro[i];
                    const jogadorClaro = timeClaro[j];

                    // Não trocar goleiros se isso quebrar a regra de 1 por time
                    if (isGoalkeeper(jogadorEscuro) || isGoalkeeper(jogadorClaro)) {
                        const goleiroEscuro = timeEscuro.filter(isGoalkeeper).length;
                        const goleiroClaro = timeClaro.filter(isGoalkeeper).length;
                        
                        if (isGoalkeeper(jogadorEscuro) && goleiroEscuro === 1) continue;
                        if (isGoalkeeper(jogadorClaro) && goleiroClaro === 1) continue;
                    }

                    // Impedir que Hugo e Hian sejam trocados para o mesmo time
                    const nomesProibidos = ["Hugo", "Hian"];
                    if (nomesProibidos.includes(jogadorEscuro.nome) && nomesProibidos.includes(jogadorClaro.nome)) {
                        continue; // Não permite troca entre Hugo e Hian
                    }
                    
                    // Verificar se a troca colocaria Hugo e Hian no mesmo time
                    if (nomesProibidos.includes(jogadorEscuro.nome)) {
                        const outroTime = timeClaro.filter(p => p.nome !== jogadorClaro.nome);
                        if (outroTime.some(p => nomesProibidos.includes(p.nome) && p.nome !== jogadorEscuro.nome)) {
                            continue;
                        }
                    }
                    if (nomesProibidos.includes(jogadorClaro.nome)) {
                        const outroTime = timeEscuro.filter(p => p.nome !== jogadorEscuro.nome);
                        if (outroTime.some(p => nomesProibidos.includes(p.nome) && p.nome !== jogadorClaro.nome)) {
                            continue;
                        }
                    }

                    // Simular troca
                    const novaSomaEscuro = somaEscuro - jogadorEscuro.score + jogadorClaro.score;
                    const novaSomaClaro = somaClaro - jogadorClaro.score + jogadorEscuro.score;
                    const novaDiferenca = Math.abs(novaSomaEscuro - novaSomaClaro);

                    if (novaDiferenca < menorDiferenca) {
                        melhorTroca = { i, j };
                        menorDiferenca = novaDiferenca;
                    }
                }
            }

            if (melhorTroca) {
                // Executar a melhor troca
                const temp = timeEscuro[melhorTroca.i];
                timeEscuro[melhorTroca.i] = timeClaro[melhorTroca.j];
                timeClaro[melhorTroca.j] = temp;
            } else {
                break; // Não há mais trocas benéficas
            }

            iteracao++;
        }
    }

    function organizarTimes() {
        // Colocar goleiros no início se houver
        timeEscuro.sort((a, b) => {
            if (isGoalkeeper(a) && !isGoalkeeper(b)) return -1;
            if (!isGoalkeeper(a) && isGoalkeeper(b)) return 1;
            return 0;
        });

        timeClaro.sort((a, b) => {
            if (isGoalkeeper(a) && !isGoalkeeper(b)) return -1;
            if (!isGoalkeeper(a) && isGoalkeeper(b)) return 1;
            return 0;
        });
    }

    function displayEscalacao() {
        // Atualizar preview visual com os nomes dos jogadores
        updatePreviewEscalacao();
        
        // Mostrar a seção de preview
        previewEscalacaoSection.style.display = 'block';
        downloadEscalacaoPngBtn.disabled = false;
        
        // Scroll para o preview
        previewEscalacaoSection.scrollIntoView({ behavior: 'smooth' });
    }

    function updatePreviewEscalacao() {
        // Atualizar time CLARO
        const claroPlaceholders = canvasEscalacao.querySelectorAll('.column-claro .name-placeholder');
        claroPlaceholders.forEach((placeholder, index) => {
            if (index < timeClaro.length) {
                placeholder.textContent = timeClaro[index].nome;
            } else {
                placeholder.textContent = '-';
            }
        });

        // Atualizar time ESCURO
        const escuroPlaceholders = canvasEscalacao.querySelectorAll('.column-escuro .name-placeholder');
        escuroPlaceholders.forEach((placeholder, index) => {
            if (index < timeEscuro.length) {
                placeholder.textContent = timeEscuro[index].nome;
            } else {
                placeholder.textContent = '-';
            }
        });
    }

    function downloadEscalacaoPNG() {
        // Usar html2canvas para capturar o elemento como imagem
        html2canvas(canvasEscalacao, {
            backgroundColor: '#e0e0e0',
            scale: 2, // Aumentar a resolução
            useCORS: true,
            allowTaint: true
        }).then(canvas => {
            // Converter para blob e fazer download
            canvas.toBlob(blob => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = 'escalacao_times.png';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }, 'image/png');
        }).catch(error => {
            console.error('Erro ao gerar PNG:', error);
            alert('Erro ao gerar a imagem. Tente novamente.');
        });
    }

    function reiniciar() {
        // Limpar seleções
        selectedPlayers = [];
        timeEscuro = [];
        timeClaro = [];
        
        // Limpar displays
        listaSelecionadosDiv.innerHTML = '';
        
        // Resetar estado dos player boxes
        const allPlayerBoxes = listaJogadoresDiv.querySelectorAll('.player-box');
        allPlayerBoxes.forEach(box => {
            box.classList.remove('selected', 'disabled');
        });
        
        // Ocultar preview de escalação
        previewEscalacaoSection.style.display = 'none';
        
        // Desabilitar botões
        sortearTimesBtn.disabled = true;
        downloadEscalacaoPngBtn.disabled = true;
        
        // Scroll para o topo
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Event listeners
    sortearTimesBtn.addEventListener('click', sortearTimes);
    downloadEscalacaoPngBtn.addEventListener('click', downloadEscalacaoPNG);
    reiniciarBtn.addEventListener('click', reiniciar);

    // Carregar dados iniciais
    loadCSV();
});
