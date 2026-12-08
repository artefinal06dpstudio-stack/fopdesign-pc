// Uso: node gerar-lupa.js --largura 20 --altura 15 --nutrientes acucar,gordura,sodio [--layout auto|horizontal|vertical|compacto] [--texto curvas|texto] [--saida lupa.svg]
// Sem --saida, o SVG vai para a saída padrão. Texto em curvas é o padrão.
const fs = require('fs');
const { calcular } = require('./lupa.js');

function arg(nome, padrao) {
  const i = process.argv.indexOf('--' + nome);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : padrao;
}

const largura = parseFloat(arg('largura'));
const altura = parseFloat(arg('altura'));
const nutrientes = (arg('nutrientes', '') || '').split(',').map(s => s.trim()).filter(Boolean);
const layout = arg('layout', 'auto');
const modoTexto = arg('texto', 'curvas');
const saida = arg('saida');

if (!(largura > 0) || !(altura > 0) || !nutrientes.length) {
  console.error('Uso: node gerar-lupa.js --largura 20 --altura 15 --nutrientes acucar,gordura,sodio [--layout auto] [--texto curvas] [--saida lupa.svg]');
  process.exit(1);
}

const r = calcular({ larguraCm: largura, alturaCm: altura, nutrientes, layout, modoTexto });
console.error(`Painel: ${largura} x ${altura} cm (${r.areaPainelCm2.toFixed(2)} cm², ${r.faixa})`);
console.error(`Lupa: ${r.larguraMm.toFixed(1)} x ${r.alturaMm.toFixed(1)} mm | ${r.areaLupaCm2.toFixed(2)} cm² | ocupação ${(r.ocupacaoReal * 100).toFixed(2)}% | fonte ${r.fontePt.toFixed(1)} pt | modelo ${r.layout}`);
if (r.ajuste) console.error('Aviso: ' + r.ajuste);
if (r.opcional) console.error('Aviso: área do painel menor que 35 cm² — FOP opcional.');
if (saida) { fs.writeFileSync(saida, r.svg, 'utf8'); console.error('Salvo em ' + saida); }
else process.stdout.write(r.svg + '\n');
