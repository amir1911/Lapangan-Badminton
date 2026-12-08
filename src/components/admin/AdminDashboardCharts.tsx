'use client';

import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

interface AdminDashboardChartsProps {
  bulanLabels: string[];
  pendapatanBulanan: number[];
  hariLabels: string[];
  bookingMingguan: number[];
  lapanganLabels: string[];
  lapanganValues: number[];
}

export function AdminDashboardCharts({
  bulanLabels,
  pendapatanBulanan,
  hariLabels,
  bookingMingguan,
  lapanganLabels,
  lapanganValues,
}: AdminDashboardChartsProps) {
  return (
    <>
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <div className="card card-custom p-4 chart-box">
            <h6 className="fw-bold mb-3">Pendapatan Bulanan</h6>
            <div className="chart-wrapper">
              <Line
                data={{
                  labels: bulanLabels,
                  datasets: [
                    {
                      data: pendapatanBulanan,
                      borderColor: '#12bd7a',
                      backgroundColor: 'rgba(18,189,122,.12)',
                      fill: true,
                      tension: 0.4,
                    },
                  ],
                }}
                options={{
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card card-custom p-4 chart-box">
            <h6 className="fw-bold mb-3">Booking Mingguan</h6>
            <div className="chart-wrapper">
              <Bar
                data={{
                  labels: hariLabels,
                  datasets: [
                    {
                      data: bookingMingguan,
                      backgroundColor: '#12bd7a',
                      borderRadius: 10,
                    },
                  ],
                }}
                options={{
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 col-lg-6">
        <div className="card card-custom p-4" style={{ height: 300 }}>
          <h6 className="fw-bold mb-3">Penggunaan Lapangan</h6>
          <div style={{ height: 200 }}>
            <Doughnut
              data={{
                labels: lapanganLabels,
                datasets: [
                  {
                    data: lapanganValues,
                    backgroundColor: ['#12bd7a', '#3b82f6', '#7950f2', '#f59f00', '#ef4444'],
                  },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
