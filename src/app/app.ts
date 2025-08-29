import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions, ChartType } from 'chart.js';

interface Venda {
  data: string;
  valor: number;
  quantidade: number;
  cpfComprador: string;
  matriculaVendedor: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected nome = 'Eric Nobre';

  vendas: Venda[] = [
    { data: '2025-08-01', valor: 120.50, quantidade: 2, cpfComprador: '123.456.789-00', matriculaVendedor: 'V001' },
    { data: '2025-08-02', valor: 340.00, quantidade: 5, cpfComprador: '987.654.321-11', matriculaVendedor: 'V002' },
    { data: '2025-08-05', valor: 78.99, quantidade: 1, cpfComprador: '456.789.123-22', matriculaVendedor: 'V001' },
    { data: '2025-08-10', valor: 560.00, quantidade: 8, cpfComprador: '321.654.987-33', matriculaVendedor: 'V003' },
    { data: '2025-08-15', valor: 220.75, quantidade: 3, cpfComprador: '159.753.486-44', matriculaVendedor: 'V002' },
  ];

  // filtros
  filtroCpf: string = '';
  filtroMatricula: string = '';
  filtroValorMin: number | null = null;
  filtroValorMax: number | null = null;
  filtroQtdMin: number | null = null;
  filtroQtdMax: number | null = null;

  get vendasFiltradas(): Venda[] {
    return this.vendas.filter(v => {
      return (
        (!this.filtroCpf || v.cpfComprador.includes(this.filtroCpf)) &&
        (!this.filtroMatricula || v.matriculaVendedor.includes(this.filtroMatricula)) &&
        (this.filtroValorMin === null || v.valor >= this.filtroValorMin) &&
        (this.filtroValorMax === null || v.valor <= this.filtroValorMax) &&
        (this.filtroQtdMin === null || v.quantidade >= this.filtroQtdMin) &&
        (this.filtroQtdMax === null || v.quantidade <= this.filtroQtdMax)
      );
    });
  }

  get lucroTotal(): number {
    return this.vendasFiltradas.reduce((acc, v) => acc + (v.valor * v.quantidade), 0);
  }

  limparFiltros() {
    this.filtroCpf = '';
    this.filtroMatricula = '';
    this.filtroValorMin = null;
    this.filtroValorMax = null;
    this.filtroQtdMin = null;
    this.filtroQtdMax = null;
  }

  //  Tipo de gráfico (alternável)
  chartType: ChartType = 'bar';

  //  Dados do gráfico (baseado nas vendas filtradas)
  get chartData(): ChartData<'bar'> {
    if (this.vendasFiltradas.length === 0) {
      return { labels: [], datasets: [] };
    }

    const totals: Record<string, number> = {};
    this.vendasFiltradas.forEach(v => {
      totals[v.matriculaVendedor] = (totals[v.matriculaVendedor] || 0) + (v.valor * v.quantidade);
    });

    return {
      labels: Object.keys(totals),
      datasets: [
        {
          label: 'Lucro por Vendedor (R$)',
          data: Object.values(totals),
          backgroundColor: ['#61dafb', '#00eaff', '#00ffb3', '#ffaa00'],
          borderRadius: 8
        }
      ]
    };
  }

  chartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: '#e0e0e0',
          font: { size: 14 }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#e0e0e0' },
        grid: { color: '#444' }
      },
      y: {
        ticks: { color: '#e0e0e0' },
        grid: { color: '#444' }
      }
    }
  };

  //  Alternar gráfico
  alternarGrafico(tipo: ChartType) {
    this.chartType = tipo;
  }
}
