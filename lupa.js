// FOPDesign-PC — gerador da lupa "ALTO EM" (RDC 429/2020 e IN 75/2020)
// ---------------------------------------------------------------------------
// Regras aplicadas (IN 75/2020, Anexos XV, XVII e XVIII):
//  - Limites de alto teor: sólidos por 100 g: açúcar adicionado >= 15 g,
//    gordura saturada >= 6 g, sódio >= 600 mg. Líquidos por 100 ml: 7,5 g / 3 g / 300 mg.
//  - Percentual de ocupação do painel principal:
//      área 35 a 100 cm² : 1 nutriente 3,5% | 2 nutrientes 5,25% | 3 nutrientes 7%
//      área > 100 cm²    : 1 nutriente 2%   | 2 nutrientes 3%    | 3 nutrientes 4%
//      área < 35 cm²     : aplicação do FOP é opcional.
//  - Fonte: Arial Narrow, negrito, caixa alta. Tamanho:
//      35 a 100 cm²: máximo 9 pt (sem mínimo).
//      > 100 cm²: mínimo 9 pt, máximo 15 pt.
//      Quando a fonte calculada pelo percentual passa do limite, o percentual
//      é desconsiderado e a lupa é ajustada para o limite da fonte.
//  - Geometria (Anexo XVIII), em função de Y (altura da letra "A" de "ALTO EM")
//    e Z (largura da letra "I" de "SÓDIO"):
//      módulo (título e cada nutriente): altura 3Y, largura 8Y, cantos arredondados
//      borda externa: espessura 1Z | margem interna: 2Z | distância entre blocos: 2Z
//      lupa: altura 3Y, comprimento 1,3Y, inclinação 30°, círculo Ø 1,7Y,
//            espessura do círculo 1,4Z, cabo espessura 2,6Z
//  - Z é calibrado para Arial Narrow negrito: a letra "I" tem avanço de
//    ~0,23 em e a altura de caixa alta (cap height) é ~0,716 em, logo
//    Z ≈ 0,23 / 0,716 × Y ≈ 0,32 × Y. O valor exato varia um pouco com a
//    fonte instalada; a proporção usada está documentada no README.
//  - A lupa é desenhada em milímetros reais: width/height em "mm" e
//    viewBox em mm, para importar no CorelDRAW em tamanho real (1:1).
//  - O texto sai, por padrão, em curvas (<path> com os contornos da
//    Liberation Sans Narrow negrito, de métrica idêntica à Arial Narrow,
//    licença SIL OFL), para a lupa ficar idêntica em qualquer PC, sem
//    depender da fonte instalada — o ideal para gravar o clichê. No modo
//    "texto", sai como <text> editável em Arial Narrow (não convertido em
//    curvas), para poder corrigir no CorelDRAW. Se a fonte não estiver
//    instalada no PC, o Corel pode substituir a fonte — conferir antes de gravar o clichê.

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else root.FopDesignPC = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MM_POR_PT = 0.352777778; // 1 pt = 0,352777778 mm
  var CAP_HEIGHT = 0.716;      // altura de caixa alta da Arial ≈ 0,716 em
  var Z_POR_Y = 0.32;          // Z ≈ 0,32 × Y (ver comentário no topo)

  var NUTRIENTES = {
    acucar:  { id: 'acucar',  rotulo: 'AÇÚCAR ADICIONADO',  linhas: ['AÇÚCAR', 'ADICIONADO'], curto: 'acucar' },
    gordura: { id: 'gordura', rotulo: 'GORDURA SATURADA',  linhas: ['GORDURA', 'SATURADA'], curto: 'gordura' },
    sodio:   { id: 'sodio',   rotulo: 'SÓDIO',             linhas: ['SÓDIO'],              curto: 'sodio' }
  };

  // Percentual de ocupação por faixa de área do painel (cm²) e nº de nutrientes.
  function faixaEPercentual(areaCm2, n) {
    if (areaCm2 < 35)  return { faixa: 'menor que 35 cm²', percentual: [0.035, 0.0525, 0.07][n - 1], fonteMinPt: null, fonteMaxPt: 9,  opcional: true };
    if (areaCm2 <= 100) return { faixa: '35 a 100 cm²',   percentual: [0.035, 0.0525, 0.07][n - 1], fonteMinPt: null, fonteMaxPt: 9,  opcional: false };
    return { faixa: 'maior que 100 cm²', percentual: [0.02, 0.03, 0.04][n - 1], fonteMinPt: 9, fonteMaxPt: 15, opcional: false };
  }

  // Células ocupadas por layout. Ordem dos nutrientes: a selecionada pelo usuário.
  function celulas(nutrientes, layout) {
    var n = nutrientes.length;
    var titulo = { tipo: 'titulo', col: 0, row: 0 };
    var nuts = nutrientes.map(function (id, i) { return { tipo: 'nutriente', id: id, indice: i }; });
    if (layout === 'horizontal') {
      return { cols: n + 1, rows: 1, cells: [titulo].concat(nuts.map(function (c, i) { c.col = i + 1; c.row = 0; return c; })) };
    }
    if (layout === 'vertical') {
      return { cols: 1, rows: n + 1, cells: [titulo].concat(nuts.map(function (c, i) { c.col = 0; c.row = i + 1; return c; })) };
    }
    // compacto
    if (n === 1) return { cols: 1, rows: 2, cells: [titulo, Object.assign(nuts[0], { col: 0, row: 1 })] };
    if (n === 2) return { cols: 2, rows: 2, cells: [titulo, Object.assign(nuts[0], { col: 1, row: 0 }), Object.assign(nuts[1], { col: 1, row: 1 })], emL: true };
    return { cols: 2, rows: 2, cells: [titulo, Object.assign(nuts[0], { col: 1, row: 0 }), Object.assign(nuts[1], { col: 0, row: 1 }), Object.assign(nuts[2], { col: 1, row: 1 })] };
  }

  function razaoLayout(cols, rows) {
    var wU = cols * 8 + (cols - 1) * 2 * Z_POR_Y + 2 * (Z_POR_Y + 2 * Z_POR_Y);
    var hU = rows * 3 + (rows - 1) * 2 * Z_POR_Y + 2 * (Z_POR_Y + 2 * Z_POR_Y);
    return { wU: wU, hU: hU, razao: wU / hU };
  }

  function escolherAuto(nutrientes, larguraCm, alturaCm) {
    var razaoPainel = larguraCm / alturaCm;
    var melhor = null;
    ['horizontal', 'vertical', 'compacto'].forEach(function (layout) {
      var l = celulas(nutrientes, layout);
      var r = razaoLayout(l.cols, l.rows);
      var dist = Math.abs(Math.log(r.razao / razaoPainel));
      if (!melhor || dist < melhor.dist) melhor = { layout: layout, dist: dist };
    });
    return melhor.layout;
  }

  function fmt(n) { return String(Math.round(n * 1000) / 1000); }

  function escapar(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function calcular(opcoes) {
    var larguraCm = Number(opcoes.larguraCm);
    var alturaCm = Number(opcoes.alturaCm);
    var nutrientes = (opcoes.nutrientes || []).filter(function (id) { return NUTRIENTES[id]; });
    if (!(larguraCm > 0) || !(alturaCm > 0)) throw new Error('Informe largura e altura do painel principal maiores que zero.');
    if (!nutrientes.length) throw new Error('Escolha ao menos um nutriente com alto teor.');

    var layoutPedido = opcoes.layout || 'auto';
    var modoTexto = opcoes.modoTexto === 'texto' ? 'texto' : 'curvas';
    var layout = layoutPedido === 'auto' ? escolherAuto(nutrientes, larguraCm, alturaCm) : layoutPedido;
    var grade = celulas(nutrientes, layout);
    var r = razaoLayout(grade.cols, grade.rows);
    var areaPainelCm2 = larguraCm * alturaCm;
    var regra = faixaEPercentual(areaPainelCm2, nutrientes.length);
    var areaAlvoMm2 = areaPainelCm2 * 100 * regra.percentual; // cm² -> mm²

    // Y a partir da área-alvo: (wU·Y) × (hU·Y) = área-alvo
    var Y = Math.sqrt(areaAlvoMm2 / (r.wU * r.hU));
    var fontePt = (Y / CAP_HEIGHT) / MM_POR_PT;
    var ajuste = null;
    if (regra.fonteMaxPt !== null && fontePt > regra.fonteMaxPt) {
      fontePt = regra.fonteMaxPt;
      Y = fontePt * MM_POR_PT * CAP_HEIGHT;
      ajuste = 'Fonte limitada a ' + regra.fonteMaxPt + ' pt: o percentual de ocupação foi desconsiderado e a lupa foi reduzida para o tamanho máximo da fonte.';
    } else if (regra.fonteMinPt !== null && fontePt < regra.fonteMinPt) {
      fontePt = regra.fonteMinPt;
      Y = fontePt * MM_POR_PT * CAP_HEIGHT;
      ajuste = 'Fonte aumentada para o mínimo de ' + regra.fonteMinPt + ' pt: o percentual de ocupação foi desconsiderado e a lupa foi ampliada para o tamanho mínimo da fonte.';
    }

    var Z = Z_POR_Y * Y;
    var modW = 8 * Y, modH = 3 * Y, gap = 2 * Z, margem = 2 * Z, borda = Z;
    var larguraMm = grade.cols * modW + (grade.cols - 1) * gap + 2 * (margem + borda);
    var alturaMm = grade.rows * modH + (grade.rows - 1) * gap + 2 * (margem + borda);
    var areaLupaCm2 = (larguraMm * alturaMm) / 100;
    var ocupacaoReal = areaLupaCm2 / areaPainelCm2;

    var resultado = {
      larguraCm: larguraCm, alturaCm: alturaCm, areaPainelCm2: areaPainelCm2,
      nutrientes: nutrientes, layoutPedido: layoutPedido, layout: layout, modoTexto: modoTexto,
      cols: grade.cols, rows: grade.rows, emL: !!grade.emL,
      faixa: regra.faixa, percentual: regra.percentual, opcional: regra.opcional,
      fontePt: fontePt, fonteMinPt: regra.fonteMinPt, fonteMaxPt: regra.fonteMaxPt,
      ajuste: ajuste, Y: Y, Z: Z, modW: modW, modH: modH, gap: gap, margem: margem, borda: borda,
      larguraMm: larguraMm, alturaMm: alturaMm, areaLupaCm2: areaLupaCm2, ocupacaoReal: ocupacaoReal,
      nomeArquivo: 'lupa-alto-em-' + nutrientes.map(function (id) { return NUTRIENTES[id].curto; }).join('-') +
        '_' + fmt(larguraMm) + 'x' + fmt(alturaMm) + 'mm.svg'
    };
    resultado.svg = gerarSVG(resultado, grade);
    return resultado;
  }

  // Avanço médio por letra da Arial Narrow negrito (em), estimado a partir
  // da Liberation Sans Bold (métrica da Arial) × 0,82 (fator de condensação
  // da Arial Narrow). Serve só para decidir quando forçar textLength, para
  // o texto nunca estourar o módulo mesmo com outra fonte instalada.
  var LARGURA_LETRA = { ' ': 0.228, 'A': 0.592, 'Ç': 0.592, 'D': 0.592, 'E': 0.547, 'F': 0.501, 'G': 0.638, 'I': 0.228, 'L': 0.501, 'M': 0.683, 'N': 0.592, 'O': 0.638, 'R': 0.592, 'S': 0.547, 'T': 0.501, 'U': 0.592, 'Á': 0.592, 'Í': 0.228, 'Ó': 0.638 };
  function larguraEm(texto) {
    var soma = 0;
    for (var i = 0; i < texto.length; i++) soma += LARGURA_LETRA[texto[i]] || 0.55;
    return soma;
  }
  // Se o texto estimado passar da largura-alvo, força textLength para caber
  // no módulo (o CorelDRAW e os navegadores aplicam; com Arial Narrow o
  // ajuste é de poucos por cento e não se percebe).
  function attrTextLength(texto, fonteMm, alvoMm) {
    if (larguraEm(texto) * fonteMm > alvoMm) return ' textLength="' + fmt(alvoMm) + '" lengthAdjust="spacingAndGlyphs"';
    return '';
  }

  // Contornos das letras (Liberation Sans Narrow negrito, métrica idêntica à
  // Arial Narrow negrito, licença SIL OFL). Unidades de fonte (upm 2048, y para cima).
  // Permite gerar a lupa com o texto em curvas, sem depender da fonte instalada.
  var GLYPH_UPM = 2048;
  var GLYPHS = {
    "A": { d: "M928 0 826 360H386L284 0H42L463 1409H748L1168 0ZM658 987Q658 987 638 1058Q629 1093 622 1122L610 1171Q606 1190 606 1192Q605 1189 601.0 1170.0Q597 1151 590.0 1122.0Q583 1093 574 1058L554 987L440 582H772Z", adv: 1212 },
    "C": { d: "M651 212Q719 212 769.0 235.5Q819 259 855.5 297.0Q892 335 916.0 383.0Q940 431 956 480L1166 383Q1141 307 1100.0 234.0Q1059 161 997.5 105.0Q936 49 851.0 14.5Q766 -20 651 -20Q501 -20 391.5 34.5Q282 89 210.0 186.5Q138 284 103.5 418.0Q69 552 69 711Q69 876 103.5 1009.0Q138 1142 208.5 1235.5Q279 1329 387.0 1379.5Q495 1430 641 1430Q754 1430 839.0 1401.0Q924 1372 985.5 1319.5Q1047 1267 1087.5 1195.5Q1128 1124 1151 1038L938 967Q927 1012 903.0 1053.5Q879 1095 842.5 1127.0Q806 1159 757.0 1178.5Q708 1198 646 1198Q558 1198 495.0 1163.5Q432 1129 391.5 1065.0Q351 1001 331.5 911.5Q312 822 312 711Q312 601 331.5 509.5Q351 418 392.0 352.0Q433 286 497.0 249.0Q561 212 651 212Z", adv: 1212 },
    "D": { d: "M1142 715Q1142 539 1098.5 405.5Q1055 272 979.5 182.0Q904 92 801.0 46.0Q698 0 579 0H112V1409H530Q664 1409 776.5 1368.0Q889 1327 970.0 1242.0Q1051 1157 1096.5 1026.0Q1142 895 1142 715ZM898 715Q898 838 870.5 926.0Q843 1014 794.0 1070.5Q745 1127 676.5 1154.0Q608 1181 525 1181H354V228H559Q632 228 694.0 259.0Q756 290 801.5 351.5Q847 413 872.5 504.0Q898 595 898 715Z", adv: 1212 },
    "E": { d: "M112 0V1409H1021V1181H354V827H971V599H354V228H1054V0Z", adv: 1120 },
    "G": { d: "M661 211Q714 211 762.5 221.0Q811 231 852.0 247.5Q893 264 926.5 285.5Q960 307 981 330V525H699V743H1203V225Q1164 176 1108.0 131.5Q1052 87 982.0 53.5Q912 20 829.5 0.0Q747 -20 655 -20Q502 -20 391.0 34.5Q280 89 208.5 186.5Q137 284 103.0 418.0Q69 552 69 711Q69 876 105.0 1009.0Q141 1142 214.5 1235.5Q288 1329 399.0 1379.5Q510 1430 660 1430Q769 1430 854.0 1404.0Q939 1378 1003.0 1330.0Q1067 1282 1110.0 1214.5Q1153 1147 1178 1063L955 981Q940 1025 915.5 1064.5Q891 1104 854.5 1133.5Q818 1163 770.0 1180.5Q722 1198 660 1198Q570 1198 504.5 1163.5Q439 1129 396.5 1065.0Q354 1001 333.5 911.5Q313 822 313 711Q313 601 333.5 509.0Q354 417 397.5 351.0Q441 285 506.5 248.0Q572 211 661 211Z", adv: 1307 },
    "I": { d: "M112 0V1409H355V0Z", adv: 467 },
    "L": { d: "M112 0V1409H354V228H974V0Z", adv: 1026 },
    "M": { d: "M1072 0V854Q1072 905 1073.0 959.0Q1074 1013 1076 1058Q1076 1058 1080 1161Q1080 1161 1047 1011Q1047 1011 1033 949L1019 887L1006 831L994 786L786 0H613L405 786Q400 805 394 831L381 887L366 949L352 1011Q352 1011 317 1161Q319 1103 322 1047Q324 999 325.5 946.0Q327 893 327 854V0H112V1409H436L643 621Q651 590 660 545L679 458Q679 458 700 356Q700 356 722 456Q722 456 732 499L742 542Q747 563 752 582L761 616L964 1409H1287V0Z", adv: 1399 },
    "N": { d: "M815 0 312 1085Q316 1041 320 997Q323 959 325.0 915.0Q327 871 327 831V0H112V1409H388L899 315Q895 357 892 403Q889 442 886.5 491.0Q884 540 884 590V1409H1099V0Z", adv: 1212 },
    "O": { d: "M1236 711Q1236 546 1196.0 411.0Q1156 276 1080.5 180.0Q1005 84 896.5 32.0Q788 -20 651 -20Q506 -20 397.0 34.5Q288 89 215.0 186.5Q142 284 105.5 418.0Q69 552 69 711Q69 876 107.0 1009.0Q145 1142 219.5 1235.5Q294 1329 402.5 1379.5Q511 1430 652 1430Q793 1430 902.0 1379.0Q1011 1328 1085.0 1234.0Q1159 1140 1197.5 1007.5Q1236 875 1236 711ZM989 711Q989 822 967.5 911.5Q946 1001 903.5 1065.0Q861 1129 798.0 1163.5Q735 1198 652 1198Q567 1198 504.0 1163.5Q441 1129 398.0 1065.0Q355 1001 334.0 911.5Q313 822 313 711Q313 601 334.5 509.5Q356 418 398.5 352.0Q441 286 504.5 249.0Q568 212 651 212Q740 212 803.5 249.5Q867 287 908.5 353.5Q950 420 969.5 511.5Q989 603 989 711Z", adv: 1307 },
    "R": { d: "M906 0 638 535H354V0H112V1409H689Q797 1409 878.0 1379.5Q959 1350 1013.0 1295.5Q1067 1241 1093.5 1163.5Q1120 1086 1120 989Q1120 910 1101.0 844.5Q1082 779 1048.0 728.0Q1014 677 967.0 642.5Q920 608 865 592L1178 0ZM877 977Q877 1080 821.5 1130.0Q766 1180 664 1180H354V764H670Q724 764 763.0 779.5Q802 795 827.0 823.5Q852 852 864.5 891.0Q877 930 877 977Z", adv: 1212 },
    "S": { d: "M1054 406Q1054 310 1025.5 231.5Q997 153 936.5 97.0Q876 41 782.5 10.5Q689 -20 559 -20Q444 -20 356.5 5.0Q269 30 206.0 79.0Q143 128 104.5 200.5Q66 273 48 367L282 414Q292 367 311.0 328.0Q330 289 363.0 260.5Q396 232 445.5 216.5Q495 201 566 201Q689 201 754.0 246.5Q819 292 819 389Q819 447 793.0 484.0Q767 521 723.5 545.0Q680 569 623.5 585.0Q567 601 505 616Q505 616 406 645Q357 660 312.5 681.0Q268 702 229.5 731.0Q191 760 162.5 802.5Q134 845 118.0 902.0Q102 959 102 1036Q102 1141 136.5 1216.0Q171 1291 232.5 1338.5Q294 1386 378.0 1408.0Q462 1430 562 1430Q675 1430 756.0 1408.5Q837 1387 891.5 1343.0Q946 1299 977.5 1232.5Q1009 1166 1024 1077L790 1038Q772 1129 716.5 1175.0Q661 1221 558 1221Q494 1221 451.5 1207.5Q409 1194 384.0 1171.0Q359 1148 348.5 1117.5Q338 1087 338 1053Q338 1001 358.5 967.5Q379 934 416.0 911.5Q453 889 504.0 873.5Q555 858 617 842Q671 828 724.0 812.5Q777 797 825.5 776.0Q874 755 916.0 725.0Q958 695 988.5 651.5Q1019 608 1036.5 548.0Q1054 488 1054 406Z", adv: 1120 },
    "T": { d: "M634 1181V0H392V1181H19V1409H1008V1181Z", adv: 1026 },
    "U": { d: "M592 -20Q484 -20 394.0 11.5Q304 43 239.0 109.5Q174 176 137.5 280.0Q101 384 101 528V1409H343V551Q343 462 361.0 397.5Q379 333 412.5 291.5Q446 250 493.5 230.5Q541 211 599 211Q658 211 707.5 231.5Q757 252 792.5 295.0Q828 338 848.0 404.0Q868 470 868 561V1409H1110V543Q1110 398 1071.5 292.0Q1033 186 964.0 116.5Q895 47 800.0 13.5Q705 -20 592 -20Z", adv: 1212 },
    "Á": { d: "M928 0 826 360H386L284 0H42L463 1409H748L1168 0ZM658 987Q658 987 638 1058Q629 1093 622 1122L610 1171Q606 1190 606 1192Q605 1189 601.0 1170.0Q597 1151 590.0 1122.0Q583 1093 574 1058L554 987L440 582H772ZM557 1530V1561L764 1815H976V1772L697 1530Z", adv: 1212 },
    "Ç": { d: "M651 212Q719 212 769.0 235.5Q819 259 855.5 297.0Q892 335 916.0 383.0Q940 431 956 480L1166 383Q1141 307 1100.0 234.0Q1059 161 997.5 105.0Q936 49 851.0 14.5Q766 -20 651 -20Q501 -20 391.5 34.5Q282 89 210.0 186.5Q138 284 103.5 418.0Q69 552 69 711Q69 876 103.5 1009.0Q138 1142 208.5 1235.5Q279 1329 387.0 1379.5Q495 1430 641 1430Q754 1430 839.0 1401.0Q924 1372 985.5 1319.5Q1047 1267 1087.5 1195.5Q1128 1124 1151 1038L938 967Q927 1012 903.0 1053.5Q879 1095 842.5 1127.0Q806 1159 757.0 1178.5Q708 1198 646 1198Q558 1198 495.0 1163.5Q432 1129 391.5 1065.0Q351 1001 331.5 911.5Q312 822 312 711Q312 601 331.5 509.5Q351 418 392.0 352.0Q433 286 497.0 249.0Q561 212 651 212ZM899 -235Q899 -274 886.0 -309.0Q873 -344 844.0 -369.5Q815 -395 767.5 -410.0Q720 -425 650 -425Q613 -425 568 -419V-301Q588 -306 605.5 -307.0Q623 -308 637 -308Q698 -308 723.5 -289.5Q749 -271 749 -239Q749 -204 726.0 -187.0Q703 -170 649 -170Q649 -170 628 -170Q618 -170 606 -172L657 0H774L747 -82Q824 -87 861.5 -128.0Q899 -169 899 -235Z", adv: 1212 },
    "Í": { d: "M112 0V1409H355V0ZM88 1530V1561L295 1815H507V1772L228 1530Z", adv: 467 },
    "Ó": { d: "M1236 711Q1236 546 1196.0 411.0Q1156 276 1080.5 180.0Q1005 84 896.5 32.0Q788 -20 651 -20Q506 -20 397.0 34.5Q288 89 215.0 186.5Q142 284 105.5 418.0Q69 552 69 711Q69 876 107.0 1009.0Q145 1142 219.5 1235.5Q294 1329 402.5 1379.5Q511 1430 652 1430Q793 1430 902.0 1379.0Q1011 1328 1085.0 1234.0Q1159 1140 1197.5 1007.5Q1236 875 1236 711ZM989 711Q989 822 967.5 911.5Q946 1001 903.5 1065.0Q861 1129 798.0 1163.5Q735 1198 652 1198Q567 1198 504.0 1163.5Q441 1129 398.0 1065.0Q355 1001 334.0 911.5Q313 822 313 711Q313 601 334.5 509.5Q356 418 398.5 352.0Q441 286 504.5 249.0Q568 212 651 212Q740 212 803.5 249.5Q867 287 908.5 353.5Q950 420 969.5 511.5Q989 603 989 711ZM609 1530V1561L816 1815H1028V1772L749 1530Z", adv: 1307 },
    "Ú": { d: "M592 -20Q484 -20 394.0 11.5Q304 43 239.0 109.5Q174 176 137.5 280.0Q101 384 101 528V1409H343V551Q343 462 361.0 397.5Q379 333 412.5 291.5Q446 250 493.5 230.5Q541 211 599 211Q658 211 707.5 231.5Q757 252 792.5 295.0Q828 338 848.0 404.0Q868 470 868 561V1409H1110V543Q1110 398 1071.5 292.0Q1033 186 964.0 116.5Q895 47 800.0 13.5Q705 -20 592 -20ZM576 1530V1561L783 1815H995V1772L716 1530Z", adv: 1212 },
    " ": { d: "", adv: 467 },
  };

  // Desenha uma linha de texto como curvas (<path>), com a mesma posição
  // e tamanho do <text> correspondente. anchor: 'start' (x = início) ou
  // 'middle' (x = centro). y = centro vertical da altura de caixa alta.
  function textoEmCurvas(texto, x, y, fonteMm, anchor, fill) {
    var s = fonteMm / GLYPH_UPM;
    var total = 0;
    for (var i = 0; i < texto.length; i++) total += (GLYPHS[texto[i]] || { adv: 1126 }).adv;
    var gx = anchor === 'middle' ? x - (total * s) / 2 : x;
    var base = y + 0.344 * fonteMm; // linha de base: centro da caixa alta
    var out = [];
    for (var j = 0; j < texto.length; j++) {
      var g = GLYPHS[texto[j]];
      if (g && g.d) out.push('<path d="' + g.d + '" transform="translate(' + fmt(gx) + ' ' + fmt(base) + ') scale(' + fmt(s) + ' ' + fmt(-s) + ')" fill="' + fill + '" fill-rule="evenodd"/>');
      if (g) gx += g.adv * s;
    }
    return out.join('');
  }
  function gerarSVG(res, grade) {
    var Y = res.Y, Z = res.Z, W = res.larguraMm, H = res.alturaMm;
    var ox = res.borda + res.margem, oy = res.borda + res.margem;
    var fonteMm = Y / CAP_HEIGHT;
    var raioMod = 0.4 * Y;
    var partes = [];
    partes.push('<?xml version="1.0" encoding="UTF-8"?>');
    partes.push('<!-- FOPDesign-PC | Lupa "ALTO EM" — RDC 429/2020 e IN 75/2020 (Anexos XVII e XVIII) -->');
    partes.push('<!-- Painel principal: ' + fmt(res.larguraCm) + ' x ' + fmt(res.alturaCm) + ' cm (' + fmt(res.areaPainelCm2) + ' cm², ' + res.faixa + ') -->');
    partes.push('<!-- Nutrientes: ' + res.nutrientes.map(function (id) { return NUTRIENTES[id].rotulo; }).join(', ') + ' | Layout: ' + res.layout + ' -->');
    partes.push('<!-- Lupa: ' + fmt(W) + ' x ' + fmt(H) + ' mm | Fonte Arial Narrow negrito ' + fmt(res.fontePt) + ' pt | Texto: ' + (res.modoTexto === 'curvas' ? 'em curvas' : 'editável') + ' | Ocupação: ' + (res.ocupacaoReal * 100).toFixed(2).replace('.', ',') + '% -->');
    if (res.ajuste) partes.push('<!-- ' + res.ajuste + ' -->');
    partes.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + fmt(W) + 'mm" height="' + fmt(H) + 'mm" viewBox="0 0 ' + fmt(W) + ' ' + fmt(H) + '">');
    partes.push('<title>Lupa ALTO EM — ' + escapar(res.nutrientes.map(function (id) { return NUTRIENTES[id].rotulo; }).join(', ')) + '</title>');

    // Borda externa: retângulo ou contorno em "L" (compacto com 2 nutrientes).
    var inset = res.borda / 2;
    if (res.emL) {
      var gx = function (g) { return g === 0 ? inset : g === 2 ? W - inset : ox + g * res.modW + (g - 1) * res.gap; };
      var gy = function (g) { return g === 0 ? inset : g === 2 ? H - inset : oy + g * res.modH + (g - 1) * res.gap; };
      var d = 'M' + fmt(gx(0)) + ' ' + fmt(gy(0)) + ' L' + fmt(gx(2)) + ' ' + fmt(gy(0)) +
        ' L' + fmt(gx(2)) + ' ' + fmt(gy(2)) + ' L' + fmt(gx(1)) + ' ' + fmt(gy(2)) +
        ' L' + fmt(gx(1)) + ' ' + fmt(gy(1)) + ' L' + fmt(gx(0)) + ' ' + fmt(gy(1)) + ' Z';
      partes.push('<path d="' + d + '" fill="#FFFFFF" stroke="#000000" stroke-width="' + fmt(res.borda) + '" stroke-linejoin="round"/>');
    } else {
      partes.push('<rect x="' + fmt(inset) + '" y="' + fmt(inset) + '" width="' + fmt(W - res.borda) + '" height="' + fmt(H - res.borda) + '" rx="' + fmt(0.5 * Y) + '" fill="#FFFFFF" stroke="#000000" stroke-width="' + fmt(res.borda) + '"/>');
    }

    // Módulos
    grade.cells.forEach(function (cell) {
      var x = ox + cell.col * (res.modW + res.gap);
      var y = oy + cell.row * (res.modH + res.gap);
      var cx = x + res.modW / 2, cy = y + res.modH / 2;
      if (cell.tipo === 'titulo') {
        partes.push('<rect x="' + fmt(x) + '" y="' + fmt(y) + '" width="' + fmt(res.modW) + '" height="' + fmt(res.modH) + '" rx="' + fmt(raioMod) + '" fill="#FFFFFF" stroke="#000000" stroke-width="' + fmt(Z) + '"/>');
        // Lupa: círculo Ø 1,7Y, cabo a 30° da vertical, para baixo-esquerda.
        var ccx = x + Z + 0.85 * Y, ccy = cy - 0.15 * Y;
        var dx = -0.5, dy = 0.8660254; // 30° da vertical
        var p1x = ccx + dx * 0.65 * Y, p1y = ccy + dy * 0.65 * Y;
        var p2x = ccx + dx * 2.15 * Y, p2y = ccy + dy * 2.15 * Y;
        partes.push('<g>');
        partes.push('<line x1="' + fmt(p1x) + '" y1="' + fmt(p1y) + '" x2="' + fmt(p2x) + '" y2="' + fmt(p2y) + '" stroke="#000000" stroke-width="' + fmt(2.6 * Z) + '" stroke-linecap="round"/>');
        partes.push('<circle cx="' + fmt(ccx) + '" cy="' + fmt(ccy) + '" r="' + fmt(0.85 * Y) + '" fill="#FFFFFF" stroke="#000000" stroke-width="' + fmt(1.4 * Z) + '"/>');
        partes.push('</g>');
        var tx = x + Z + 1.7 * Y + 0.55 * Y;
        var alvoTitulo = res.modW - (Z + 1.7 * Y + 0.55 * Y) - 0.4 * Y;
        if (res.modoTexto === 'curvas') {
          partes.push(textoEmCurvas('ALTO EM', tx, cy, fonteMm, 'start', '#000000'));
        } else {
          partes.push('<text x="' + fmt(tx) + '" y="' + fmt(cy) + '" font-family="Arial Narrow, Liberation Sans Narrow, Arial, sans-serif" font-size="' + fmt(fonteMm) + '" font-weight="bold" fill="#000000" text-anchor="start" dominant-baseline="central"' + attrTextLength('ALTO EM', fonteMm, alvoTitulo) + '>ALTO EM</text>');
        }
      } else {
        var nut = NUTRIENTES[cell.id];
        partes.push('<rect x="' + fmt(x) + '" y="' + fmt(y) + '" width="' + fmt(res.modW) + '" height="' + fmt(res.modH) + '" rx="' + fmt(raioMod) + '" fill="#000000" stroke="#000000" stroke-width="' + fmt(Z) + '"/>');
        if (nut.linhas.length === 1) {
          if (res.modoTexto === 'curvas') partes.push(textoEmCurvas(nut.linhas[0], cx, cy, fonteMm, 'middle', '#FFFFFF'));
          else partes.push('<text x="' + fmt(cx) + '" y="' + fmt(cy) + '" font-family="Arial Narrow, Liberation Sans Narrow, Arial, sans-serif" font-size="' + fmt(fonteMm) + '" font-weight="bold" fill="#FFFFFF" text-anchor="middle" dominant-baseline="central"' + attrTextLength(nut.linhas[0], fonteMm, 7.2 * Y) + '>' + nut.linhas[0] + '</text>');
        } else {
          if (res.modoTexto === 'curvas') {
            partes.push(textoEmCurvas(nut.linhas[0], cx, cy - 0.68 * Y, fonteMm, 'middle', '#FFFFFF'));
            partes.push(textoEmCurvas(nut.linhas[1], cx, cy + 0.68 * Y, fonteMm, 'middle', '#FFFFFF'));
          } else {
            partes.push('<text x="' + fmt(cx) + '" y="' + fmt(cy - 0.68 * Y) + '" font-family="Arial Narrow, Liberation Sans Narrow, Arial, sans-serif" font-size="' + fmt(fonteMm) + '" font-weight="bold" fill="#FFFFFF" text-anchor="middle" dominant-baseline="central"' + attrTextLength(nut.linhas[0], fonteMm, 7.2 * Y) + '>' + nut.linhas[0] + '</text>');
            partes.push('<text x="' + fmt(cx) + '" y="' + fmt(cy + 0.68 * Y) + '" font-family="Arial Narrow, Liberation Sans Narrow, Arial, sans-serif" font-size="' + fmt(fonteMm) + '" font-weight="bold" fill="#FFFFFF" text-anchor="middle" dominant-baseline="central"' + attrTextLength(nut.linhas[1], fonteMm, 7.2 * Y) + '>' + nut.linhas[1] + '</text>');
          }
        }
      }
    });

    partes.push('</svg>');
    return partes.join('\n');
  }

  return { NUTRIENTES: NUTRIENTES, calcular: calcular, gerarSVG: gerarSVG, faixaEPercentual: faixaEPercentual };
});
