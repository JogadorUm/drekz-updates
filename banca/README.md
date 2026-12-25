# Banca Drekz

Cinco papeis que vigiam o app e prestam contas. Rodam sozinhos de 6 em 6 horas (GitHub Actions) ou na hora: `python3 banca/banca.py`.

| Papel | O que faz |
|---|---|
| Vigia de Logs | Le os logs de uso: erros de codigo, fontes que falham, travadas. |
| Vigia de Interface e Versao | Confere pacotes x versao publicada, config.xml da Samsung, cores antigas, sintaxe do nucleo, aparelhos desatualizados. |
| Supervisor | Confere o trabalho dos dois vigias (achado sem prova, alarme falso, vigia que nao conseguiu rodar) e manda o feedback ao Gerente. |
| Gerente | Abre, acompanha e fecha pendencias (`estado.json`), sobe a gravidade das que ficam paradas. |
| Comunicador | Escreve o relatorio em portugues simples: `relatorios/ULTIMO.md`. |

**Estrelas e presentes:** cada ciclo, cada papel ganha 0 a 2 estrelas por criterios medidos (rodou sem falha, achados com prova, pendencia grave resolvida). A cada 10 estrelas, 1 presente (simbolico). Quem tiver media baixa nas ultimas notas aparece como "candidato a substituicao".

**Limites:** nao usa IA nem chaves, so regras e medicoes. Para o Vigia de Logs ler os logs no GitHub, crie o segredo `LOGS_TOKEN` (token de leitura do repositorio `drekz-logs`) em Settings > Secrets do repositorio. Sem ele, o relatorio avisa que os logs nao foram lidos.
