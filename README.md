# FOPDesign-PC 🔍

Gerador da lupa **“ALTO EM”** em SVG, pronto para importar no CorelDRAW — no mesmo espírito do FOP Design (add-on do Adobe Illustrator), mas como aplicativo para PC, offline e gratuito.

Digite a **largura e a altura da área impressa** (painel principal, em cm), clique nos nutrientes com alto teor — **Açúcar Adicionado, Gordura Saturada e Sódio** — e baixe o SVG da lupa no tamanho certo.

## Como usar no PC

1. Baixe este repositório (`Code → Download ZIP`) e extraia.
2. Dê dois cliques em **`Abrir-FOPDesign-PC.bat`** (ou abra `index.html` no navegador).
3. Digite largura e altura do painel principal, marque os nutrientes e escolha o modelo (ou deixe no **Automático**).
4. Clique em **Baixar SVG para o CorelDRAW**.
5. No CorelDRAW: **Arquivo → Importar**, mantenha a unidade em **mm** e confira o tamanho na barra de propriedades.

Não precisa instalar nada e nenhum dado sai do PC: o aplicativo roda todo no navegador, offline.

## Regras aplicadas (RDC 429/2020 e IN 75/2020)

### Limites de alto teor — Anexo XV

| Alto conteúdo de | Sólidos e semissólidos | Líquidos |
| --- | --- | --- |
| Açúcar adicionado | 15 g ou mais por 100 g | 7,5 g ou mais por 100 ml |
| Gordura saturada | 6 g ou mais por 100 g | 3 g ou mais por 100 ml |
| Sódio | 600 mg ou mais por 100 g | 300 mg ou mais por 100 ml |

### Tamanho da lupa — Anexo XVIII

| Área do painel principal | 1 nutriente | 2 nutrientes | 3 nutrientes | Fonte |
| --- | --- | --- | --- | --- |
| 35 a 100 cm² | 3,5% | 5,25% | 7% | máx. 9 pt (sem mínimo) |
| Maior que 100 cm² | 2% | 3% | 4% | 9 a 15 pt |
| Menor que 35 cm² | — | — | — | FOP opcional |

Quando a fonte calculada pelo percentual passa do limite, o percentual é desconsiderado e a lupa é ajustada para o limite da fonte — é o que diz a tabela do FOP Design e o Anexo XVIII. O aplicativo mostra esse aviso na tela.

### Desenho — Anexos XVII e XVIII

- Modelos oficiais: **Horizontal** (1 linha), **Vertical** (1 coluna) e **Compacto** (2 colunas). O modo **Automático** escolhe o modelo cuja proporção fica mais próxima da do painel.
- Módulo do título e de cada nutriente: **8Y × 3Y**, cantos arredondados, sendo **Y** a altura da letra “A” de “ALTO EM”.
- Borda externa: **1Z** · margem interna: **2Z** · distância entre blocos: **2Z**, sendo **Z** a largura da letra “I” de “SÓDIO”.
- Lupa: círculo de **Ø 1,7Y**, espessura **1,4Z**, cabo de **1,3Y** a **30°**, espessura **2,6Z**.
- Fonte: **Arial Narrow, negrito, caixa alta**. Título preto sobre branco; nutrientes branco sobre preto.
- **Z ≈ 0,32 × Y**, calibrado para Arial Narrow negrito (letra “I” com avanço de ~0,23 em e altura de caixa alta de ~0,716 em). O valor exato varia um pouco com a fonte instalada; a proporção está documentada em `lupa.js`.

## O que sai no SVG

- `width` e `height` em **milímetros reais** e `viewBox` em mm — o CorelDRAW importa em tamanho real (1:1).
- Por padrão, o texto sai **em curvas** (letras desenhadas com os contornos da Liberation Sans Narrow negrito, de métrica idêntica à Arial Narrow, licença SIL OFL): a lupa fica idêntica em qualquer PC, sem depender da fonte instalada. É o modo recomendado para gravar o clichê.
- No modo **editável**, o texto sai como `<text>` em Arial Narrow negrito, para corrigir a palavra no CorelDRAW se precisar. Se a fonte não estiver instalada no PC, o Corel pode substituí-la: confira a fonte antes de gravar o clichê.
- Só preto e branco, sem imagens embutidas nem elementos fora da lupa.
- O nome do arquivo já traz o tamanho, por exemplo: `lupa-alto-em-acucar-gordura-sodio_52.1x23.0mm.svg`.
- Os parâmetros usados (painel, faixa, ocupação, fonte) ficam registrados como comentário dentro do SVG.

## Uso pela linha de comando (opcional)

Com o Node.js instalado:

```bash
node gerar-lupa.js --largura 20 --altura 15 --nutrientes acucar,gordura,sodio --saida lupa.svg
node gerar-lupa.js --largura 10 --altura 10 --nutrientes sodio --layout vertical --saida lupa-sodio.svg
```

## Exemplos

A pasta `exemplos/` traz SVGs gerados pelo aplicativo para conferência:

- `exemplo-20x15-tres-nutrientes.svg` — painel 20 × 15 cm, 3 nutrientes, compacto.
- `exemplo-10x10-um-nutriente.svg` — painel 10 × 10 cm, só sódio, horizontal.

## Atenção

- Valide o enquadramento (se o produto realmente tem alto teor, e se há alguma exceção da IN 75/2020) com o responsável técnico antes de gravar o clichê.
- A lupa vai na metade superior do painel principal, em superfície contínua, na mesma orientação dos textos do painel.

Base: RDC nº 429/2020 e IN nº 75/2020 (ANVISA). Este projeto é uma implementação independente, sem vínculo com o FOP Design original.
