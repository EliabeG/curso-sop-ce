# Meu Cronograma SOP-CE para Android

Plano de 10/11 a 15/12/2026: 36 dias de 10 horas (4 de manhã, 2 à tarde e 4 à noite). O cronograma e as marcações funcionam sem internet. Os links abrem o curso publicado no navegador e exigem conexão; não é uma cópia offline das aulas. Os horários de início e os intervalos não foram presumidos.

O plano inclui 29 dos 31 módulos da página inicial, inclusive guia, discursiva, simulado e revisão, além dos dois formulários. Ceará e Inglês técnico foram excluídos a pedido; as 16 horas correspondentes foram redistribuídas entre Português, Administração Pública, Licitações, Ética, legislação da SOP e Raciocínio Lógico. Distribui todas as seções principais dos módulos em 180 períodos de duas horas. O simulado ocupa quatro horas consecutivas, com correção posterior. Os bancos adicionais de E1 (80 reais e 80 autorais) e E2 (40 reais e 80 autorais) são divididos em faixas de 20 questões; as fichas dos formulários são divididas em duas metades por disciplina.

Distribuição: 208 h para específicas e formulários, 116 h para conhecimentos gerais, 24 h para discursiva e 12 h para guia, simulado e revisão. Essa divisão é uma proposta de primeira passagem, baseada em títulos e grupos de questões, não uma estimativa validada. Há períodos densos e o prazo não garante que seja possível concluir todo o material com compreensão; replaneje ao identificar atrasos. Fontes externas e PDFs vinculados são referências e não têm períodos próprios de leitura integral.

Os estudos de caso foram posicionados depois dos módulos de apoio; os links de cada faixa dos bancos e formulários começam no item correspondente. As marcações dos planos anteriores não são migradas automaticamente porque as tarefas foram alteradas. Elas permanecem guardadas nas chaves antigas do navegador; o plano revisado tem progresso próprio.

## Gerar o APK

1. Abra esta pasta no Android Studio com o Android SDK 35 instalado e JDK 17.
2. Configure Gradle 8.9 e aguarde a sincronização; aceite o download dos componentes necessários.
3. Use **Build > Build Bundle(s) / APK(s) > Build APK(s)**. O arquivo de depuração ficará em `app/build/outputs/apk/debug/app-debug.apk`.
4. Transfira-o ao Android e instale-o permitindo, se necessário, a instalação pelo aplicativo usado para abrir o arquivo.

O projeto utiliza o plugin Android Gradle 8.7.3. Não há Gradle wrapper incluído. Nenhum APK foi gerado ou testado neste ambiente.

## Conferir e atualizar a lista de seções

Execute `node cronograma-android/verificar-plano.cjs` a partir da raiz do curso para conferir os 29 módulos selecionados, suas seções principais, a exclusão das duas disciplinas, faixas e identificadores dos bancos e formulários, destinos locais e âncoras, pré-requisitos dos casos discursivos, turnos e duração. Para atualizar a lista de seções após alterações no curso, execute `node cronograma-android/generate-data.cjs` e depois repita a verificação. Qualquer mudança na ordem exige uma nova versão da chave de progresso: as marcações são salvas por posição, e não devem ser transferidas sem reconciliação. O gerador somente lê os módulos; não modifica o curso nem registros de auditoria.


