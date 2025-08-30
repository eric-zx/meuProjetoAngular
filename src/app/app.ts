import { Component } from '@angular/core';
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
  imports: [CommonModule, FormsModule, BaseChartDirective],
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

  filtroCpf = '';
  filtroMatricula = '';
  filtroValorMin: number | null = null;
  filtroValorMax: number | null = null;
  filtroQtdMin: number | null = null;
  filtroQtdMax: number | null = null;

  chartType: ChartType = 'bar';
  mostrarGrafico = true;

  private coresContraste = ['#ff6f61', '#6a5acd', '#00c853', '#ffeb3b', '#ff4081'];

  get vendasFiltradas(): Venda[] {
    return this.vendas.filter(v =>
      (!this.filtroCpf || v.cpfComprador.includes(this.filtroCpf)) &&
      (!this.filtroMatricula || v.matriculaVendedor.includes(this.filtroMatricula)) &&
      (this.filtroValorMin === null || v.valor >= this.filtroValorMin) &&
      (this.filtroValorMax === null || v.valor <= this.filtroValorMax) &&
      (this.filtroQtdMin === null || v.quantidade >= this.filtroQtdMin) &&
      (this.filtroQtdMax === null || v.quantidade <= this.filtroQtdMax)
    );
  }

  get lucroTotal(): number {
    return this.vendasFiltradas.reduce((acc, v) => acc + v.valor * v.quantidade, 0);
  }

  limparFiltros() {
    this.filtroCpf = '';
    this.filtroMatricula = '';
    this.filtroValorMin = null;
    this.filtroValorMax = null;
    this.filtroQtdMin = null;
    this.filtroQtdMax = null;
  }

  alternarGrafico(tipo: ChartType) {
    this.mostrarGrafico = false;
    setTimeout(() => {
      this.chartType = tipo;
      this.mostrarGrafico = true;
    }, 0);
  }

  get chartData(): ChartData<ChartType> {
    switch (this.chartType) {
      case 'line':
        return this.getLineChartData() as ChartData<'line'>;
      case 'pie':
        return this.getPieChartData() as ChartData<'pie'>;
      default:
        return this.getBarChartData() as ChartData<'bar'>;
    }
  }

  getLineChartData(): ChartData<'line'> {
    const labels = this.vendasFiltradas.map(v => v.data);
    const data = this.vendasFiltradas.map(v => v.valor * v.quantidade);
    return {
      labels,
      datasets: [{
        label: 'Lucro por Data (R$)',
        data,
        borderColor: '#ff6f61',
        backgroundColor: 'rgba(255, 111, 97, 0.3)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#ff6f61'
      }]
    };
  }

  getPieChartData(): ChartData<'pie'> {
    const totals: Record<string, number> = {};
    this.vendasFiltradas.forEach(v => {
      totals[v.matriculaVendedor] = (totals[v.matriculaVendedor] || 0) + v.valor * v.quantidade;
    });
    return {
      labels: Object.keys(totals),
      datasets: [{
        label: 'Lucro por Vendedor',
        data: Object.values(totals),
        backgroundColor: this.coresContraste,
        borderColor: '#1a1a1a',
        borderWidth: 2
      }]
    };
  }

  getBarChartData(): ChartData<'bar'> {
    const totals: Record<string, number> = {};
    this.vendasFiltradas.forEach(v => {
      totals[v.matriculaVendedor] = (totals[v.matriculaVendedor] || 0) + v.valor * v.quantidade;
    });
    return {
      labels: Object.keys(totals),
      datasets: [{
        label: 'Lucro por Vendedor (R$)',
        data: Object.values(totals),
        backgroundColor: this.coresContraste,
        borderColor: '#1a1a1a',
        borderWidth: 2,
        borderRadius: 6
      }]
    };
  }

  chartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false //  Remove o retângulo colorido da legenda
      },
      tooltip: {
        backgroundColor: '#333',
        titleColor: '#ffffff',
        bodyColor: '#ffffff'
      }
    },
    scales: {
      x: {
        ticks: { color: '#ffffff' },
        grid: { color: '#555' }
      },
      y: {
        ticks: { color: '#ffffff' },
        grid: { color: '#555' }
      }
    }
  };
}

